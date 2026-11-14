import { before, after, test } from "node:test"
import assert from "node:assert/strict"
import { randomBytes } from "node:crypto"
process.env.JWT_SECRET = randomBytes(48).toString("hex")
process.env.NODE_ENV = "test"
const { buildApp } = await import("../src/app.js")
const { prisma } = await import("../src/config/prisma.js")
const app = await buildApp()
let cookie = ""
let adminCookie = ""
let courseId = ""
let lessonId = ""
let questionId = ""
let certificateId = ""
const email = `teste-${Date.now()}@example.com`
const call = (
  method: "GET" | "POST" | "PATCH" | "DELETE",
  url: string,
  payload?: object,
  auth = cookie,
) => app.inject({ method, url: `/api${url}`, payload, headers: auth ? { cookie: auth } : {} })
before(async () => {
  await app.ready()
})
after(async () => {
  await prisma.user.deleteMany({ where: { email } })
  if (courseId) await prisma.course.deleteMany({ where: { id: courseId } })
  await app.close()
  await prisma.$disconnect()
})
test("cadastro ignora papel enviado e mantém senha fora da resposta", async () => {
  const response = await call(
    "POST",
    "/auth/register",
    { full_name: "Pessoa de Teste", email, password: "SenhaTeste123!", role: "ADMIN" },
    "",
  )
  assert.equal(response.statusCode, 201)
  assert.equal(response.json().user.role, "STUDENT")
  assert.equal(response.json().user.password_hash, undefined)
  cookie = response.cookies.map((c) => `${c.name}=${c.value}`).join("; ")
  assert.match(response.headers["set-cookie"] as string, /HttpOnly/)
})
test("recusa conta duplicada, senha errada, origem estranha e acesso sem sessão", async () => {
  assert.equal(
    (
      await call("POST", "/auth/register", {
        full_name: "Pessoa de Teste",
        email,
        password: "SenhaTeste123!",
      })
    ).statusCode,
    409,
  )
  assert.equal(
    (await call("POST", "/auth/login", { email, password: "incorreta" }, "")).statusCode,
    401,
  )
  assert.equal((await call("GET", "/me", undefined, "")).statusCode, 401)
  const forbidden = await app.inject({
    method: "POST",
    url: "/api/auth/logout",
    headers: { origin: "https://outro.example", cookie },
  })
  assert.equal(forbidden.statusCode, 403)
})
test("aluno não acessa gestão; administrador cria curso, aula e questão", async () => {
  assert.equal((await call("GET", "/admin/courses")).statusCode, 403)
  const login = await call(
    "POST",
    "/auth/login",
    { email: "admin@vereda.local", password: "Vereda@2026" },
    "",
  )
  assert.equal(login.statusCode, 200)
  adminCookie = login.cookies.map((c) => `${c.name}=${c.value}`).join("; ")
  const course = await call(
    "POST",
    "/admin/courses",
    {
      title: "Curso de teste",
      description: "Curso usado para validar o fluxo de aprendizagem completo.",
      category: "Tecnologia",
      instructor: "Equipe Vereda",
      duration_minutes: 30,
      level: "Iniciante",
      image: "/images/technology.jpg",
    },
    adminCookie,
  )
  assert.equal(course.statusCode, 201)
  courseId = course.json().id
  const premature = await call(
    "PATCH",
    `/admin/courses/${courseId}`,
    { published: true },
    adminCookie,
  )
  assert.equal(premature.statusCode, 400)
  const lesson = await call(
    "POST",
    `/admin/courses/${courseId}/lessons`,
    {
      title: "Primeira aula",
      module_title: "Introdução",
      position: 1,
      duration_minutes: 30,
      content: "Conteúdo suficiente para a primeira aula e para os testes do fluxo.",
    },
    adminCookie,
  )
  assert.equal(lesson.statusCode, 201)
  lessonId = lesson.json().id
  const question = await call(
    "POST",
    `/admin/courses/${courseId}/questions`,
    {
      prompt: "Qual alternativa está correta?",
      options: ["Primeira", "Segunda"],
      correct_index: 1,
      explanation: "A segunda alternativa resolve a questão proposta.",
    },
    adminCookie,
  )
  assert.equal(question.statusCode, 201)
  questionId = question.json().id
  assert.equal(
    (await call("PATCH", `/admin/courses/${courseId}`, { published: true }, adminCookie))
      .statusCode,
    200,
  )
})
test("matrícula é idempotente, catálogo filtra e não entrega gabarito", async () => {
  assert.equal((await call("GET", `/courses/${courseId}/learn`)).statusCode, 403)
  assert.equal((await call("POST", `/courses/${courseId}/enroll`)).statusCode, 201)
  assert.equal((await call("POST", `/courses/${courseId}/enroll`)).statusCode, 201)
  const mine = (await call("GET", "/enrollments")).json()
  assert.equal(mine.length, 1)
  const search = (await call("GET", "/courses?q=Curso%20de%20teste&category=Tecnologia")).json()
  assert.equal(search.length, 1)
  const learning = (await call("GET", `/courses/${courseId}/learn`)).json()
  assert.equal(learning.questions[0].correct_index, undefined)
  assert.equal(learning.questions[0].explanation, undefined)
  assert.equal((await call("GET", `/courses/${courseId}`)).json().questions, undefined)
})
test("avaliação exige aulas concluídas e valida respostas", async () => {
  const answers = [{ question_id: questionId, answer_index: 1 }]
  assert.equal((await call("POST", `/courses/${courseId}/assessment`, { answers })).statusCode, 400)
  assert.equal(
    (await call("POST", `/courses/${courseId}/lessons/desconhecida/complete`)).statusCode,
    404,
  )
  assert.equal(
    (await call("POST", `/courses/${courseId}/lessons/${lessonId}/complete`)).statusCode,
    200,
  )
  assert.equal(
    (await call("POST", `/courses/${courseId}/lessons/${lessonId}/complete`)).statusCode,
    200,
  )
  assert.equal((await call("GET", "/enrollments")).json()[0].progress, 100)
  assert.equal(
    (await call("POST", `/courses/${courseId}/assessment`, { answers: [] })).statusCode,
    400,
  )
  assert.equal(
    (
      await call("POST", `/courses/${courseId}/assessment`, {
        answers: [{ question_id: questionId, answer_index: 99 }],
      })
    ).statusCode,
    400,
  )
  assert.equal((await call("GET", "/certificates")).json().length, 0)
})
test("reprovação não emite certificado; aprovação emite uma única vez", async () => {
  const failed = (
    await call("POST", `/courses/${courseId}/assessment`, {
      answers: [{ question_id: questionId, answer_index: 0 }],
    })
  ).json()
  assert.equal(failed.score, 0)
  assert.equal(failed.passed, false)
  assert.equal((await call("GET", "/certificates")).json().length, 0)
  const passed = await call("POST", `/courses/${courseId}/assessment`, {
    answers: [{ question_id: questionId, answer_index: 1 }],
  })
  assert.equal(passed.statusCode, 200)
  assert.equal(passed.json().score, 100)
  certificateId = passed.json().certificate.id
  await call("POST", `/courses/${courseId}/assessment`, {
    answers: [{ question_id: questionId, answer_index: 1 }],
  })
  assert.equal((await call("GET", "/certificates")).json().length, 1)
  const verified = await call("GET", `/certificates/${certificateId}`, undefined, "")
  assert.equal(verified.statusCode, 200)
  assert.equal(verified.json().student_name, "Pessoa de Teste")
  assert.equal(verified.json().email, undefined)
})
test("matrícula bloqueia mudanças destrutivas no currículo e certificado preserva nome", async () => {
  assert.equal(
    (await call("DELETE", `/admin/courses/${courseId}`, undefined, adminCookie)).statusCode,
    409,
  )
  assert.equal(
    (await call("DELETE", `/admin/courses/${courseId}/lessons/${lessonId}`, undefined, adminCookie))
      .statusCode,
    409,
  )
  assert.equal(
    (
      await call(
        "PATCH",
        `/admin/courses/${courseId}/questions/${questionId}`,
        { correct_index: 0 },
        adminCookie,
      )
    ).statusCode,
    409,
  )
  assert.equal((await call("PATCH", "/me", { full_name: "Outro Nome" })).statusCode, 200)
  assert.equal(
    (await call("GET", `/certificates/${certificateId}`)).json().student_name,
    "Pessoa de Teste",
  )
  assert.equal((await call("GET", "/admin/students", undefined, adminCookie)).statusCode, 200)
  assert.equal((await call("GET", "/admin/stats", undefined, adminCookie)).statusCode, 200)
})
test("logout apaga cookie e matrícula inválida não cria registro", async () => {
  assert.equal((await call("POST", "/courses/desconhecido/enroll")).statusCode, 404)
  const logout = await call("POST", "/auth/logout")
  assert.equal(logout.statusCode, 200)
  assert.ok(logout.cookies.some((c) => c.name === "session" && c.value === ""))
})

test("nota abaixo de 70% não aprova por arredondamento", async () => {
  const student = await prisma.user.findUniqueOrThrow({ where: { email } })
  const course = await prisma.course.create({
    data: {
      title: "Limite de aprovação",
      slug: `limite-${Date.now()}`,
      description: "Teste do limite exato da avaliação",
      category: "Tecnologia",
      instructor: "Equipe Vereda",
      duration_minutes: 30,
      published: true,
      lessons: {
        create: {
          title: "Aula única",
          module_title: "Módulo",
          position: 1,
          duration_minutes: 30,
          content: "Conteúdo para verificar a conclusão.",
        },
      },
      questions: {
        create: Array.from({ length: 23 }, (_, i) => ({
          prompt: `Questão de verificação ${i}`,
          options: ["Correta", "Incorreta"],
          correct_index: 0,
          explanation: "A primeira alternativa está correta.",
        })),
      },
    },
    include: { lessons: true, questions: true },
  })
  try {
    const enrollment = await prisma.enrollment.create({
      data: {
        user_id: student.id,
        course_id: course.id,
        completions: { create: { lesson_id: course.lessons[0].id } },
      },
    })
    const response = await call("POST", `/courses/${course.id}/assessment`, {
      answers: course.questions.map((question, i) => ({
        question_id: question.id,
        answer_index: i < 16 ? 0 : 1,
      })),
    })
    assert.equal(response.statusCode, 200)
    assert.equal(response.json().passed, false)
    assert.equal(response.json().score, 69)
    assert.equal(await prisma.certificate.count({ where: { enrollment_id: enrollment.id } }), 0)
  } finally {
    await prisma.enrollment.deleteMany({ where: { course_id: course.id } })
    await prisma.course.delete({ where: { id: course.id } })
  }
})

test("gestão impede criar mais questões do que a avaliação aceita", async () => {
  const course = await prisma.course.create({
    data: {
      title: "Limite de questões",
      slug: `questoes-${Date.now()}`,
      description: "Teste do limite de questões por curso",
      category: "Tecnologia",
      instructor: "Equipe Vereda",
      duration_minutes: 30,
      questions: {
        create: Array.from({ length: 100 }, (_, i) => ({
          prompt: `Questão de verificação ${i}`,
          options: ["Sim", "Não"],
          correct_index: 0,
          explanation: "A primeira alternativa é correta.",
        })),
      },
    },
  })
  try {
    const response = await call(
      "POST",
      `/admin/courses/${course.id}/questions`,
      {
        prompt: "Uma questão além do limite?",
        options: ["Sim", "Não"],
        correct_index: 0,
        explanation: "Não pode ultrapassar cem questões.",
      },
      adminCookie,
    )
    assert.equal(response.statusCode, 400)
    assert.equal(await prisma.question.count({ where: { course_id: course.id } }), 100)
  } finally {
    await prisma.course.delete({ where: { id: course.id } })
  }
})

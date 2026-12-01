import { test, expect } from "@playwright/test"
import { createRequire } from "node:module"
import { mkdirSync } from "node:fs"

const require = createRequire(`${process.cwd()}/backend/package.json`)
require("dotenv").config({ path: "backend/.env", quiet: true })
const { PrismaClient } = require("@prisma/client")
const prisma = new PrismaClient()
const studentEmail = `navegador-${Date.now()}@example.com`
const courseName = `Oficina de apresentação ${Date.now()}`
mkdirSync("docs/imagens", { recursive: true })
test.afterAll(async () => {
  await prisma.user.deleteMany({ where: { email: studentEmail } })
  await prisma.course.deleteMany({ where: { title: courseName } })
  await prisma.$disconnect()
})

for (const host of ["localhost", "127.0.0.1"]) {
  for (const profile of ["admin", "aluno"]) {
    test(`login de ${profile} em ${host}`, async ({ page }) => {
      await page.goto(`http://${host}:5173/entrar`)
      await page
        .getByRole("textbox", { name: "E-mail", exact: true })
        .fill(`${profile}@vereda.local`)
      await page.getByLabel("Senha", { exact: true }).fill("Vereda@2026")
      await page.getByRole("button", { name: "Entrar na minha conta", exact: true }).click()
      await expect(page).toHaveURL(/painel|gestao/)
      await page.reload()
      await expect(page.getByRole("button", { name: "Sair da conta" })).toBeVisible()
    })
  }
}

test("catálogo filtra, busca e funciona em desktop e celular", async ({ page }) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/")
  await expect(page.getByRole("heading", { name: "O que você quer aprender?" })).toBeVisible()
  await expect(page.locator(".course-card")).toHaveCount(6)
  await page.screenshot({ path: "docs/imagens/catalogo.png", fullPage: true })
  await page.getByRole("button", { name: "Design", exact: true }).click()
  await expect(page.locator(".course-card")).toHaveCount(1)
  await page.getByRole("button", { name: "Todos os cursos" }).click()
  await page.getByRole("textbox", { name: "Buscar cursos" }).fill("SQL")
  await page.getByRole("button", { name: "Pesquisar cursos" }).click()
  await expect(page.locator(".course-card")).toHaveCount(1)
  await expect(
    page.getByRole("heading", { name: "Dados sem mistério: comece com SQL" }),
  ).toBeVisible()
  await page.getByRole("textbox", { name: "Buscar cursos" }).fill("curso inexistente xyz")
  await page.getByRole("button", { name: "Pesquisar cursos" }).click()
  await expect(page.getByRole("heading", { name: "Nenhum curso por aqui" })).toBeVisible()
  await page.getByRole("button", { name: "Limpar filtros" }).click()
  await expect(page.locator(".course-card")).toHaveCount(6)
  for (const width of [360, 768]) {
    await page.setViewportSize({ width, height: 900 })
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true)
    await page.screenshot({ path: `test-results/catalogo-${width}.png`, fullPage: true })
  }
  await page.setViewportSize({ width: 360, height: 800 })
  await page.getByRole("button", { name: "Abrir menu" }).click()
  await expect(page.getByRole("navigation", { name: "Navegação principal" })).toBeVisible()
  await page.getByRole("button", { name: "Fechar menu" }).click()
  await page.goto("/ajuda")
  await page.getByText("Preciso pagar para estudar?").click()
  await expect(
    page.getByText(
      "Não. Os cursos, avaliações e certificados disponíveis nesta plataforma são gratuitos.",
    ),
  ).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  )
  expect(errors).toEqual([])
})

test("aluno se cadastra, conclui curso, recebe certificado e mantém progresso", async ({
  page,
}) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/cadastro")
  await page.getByRole("textbox", { name: "Nome completo" }).fill("Marina Oliveira")
  await page.getByRole("textbox", { name: "E-mail", exact: true }).fill(studentEmail)
  await page.getByLabel("Senha", { exact: true }).fill("SenhaAluno123!")
  await page.getByRole("button", { name: "Criar minha conta" }).click()
  await expect(page).toHaveURL(/painel/)
  await expect(
    page.getByRole("heading", { name: "Seu primeiro passo está esperando" }),
  ).toBeVisible()
  await page.goto("/")
  await page.getByRole("link", { name: "Seu primeiro site, do zero à web", exact: true }).click()
  await page.screenshot({ path: "test-results/curso.png", fullPage: true })
  await page.getByRole("button", { name: "Começar a aprender" }).click()
  await expect(page.getByRole("heading", { name: "A estrutura de uma página" })).toBeVisible()
  await page.screenshot({ path: "test-results/aula.png", fullPage: true })
  await page.getByRole("button", { name: "Avaliação final" }).click()
  await expect(page.getByRole("heading", { name: "Falta pouco para chegar aqui." })).toBeVisible()
  await page.getByRole("button", { name: "Continuar as aulas" }).click()
  await page.getByRole("button", { name: "Concluir e continuar" }).click()
  await expect(page.getByRole("heading", { name: "Dando forma com CSS" })).toBeVisible()
  const classroomUrl = page.url()
  await page.goto("/painel")
  await expect(page.getByText("33%", { exact: true })).toBeVisible()
  await page.screenshot({ path: "test-results/painel.png", fullPage: true })
  await page.reload()
  await expect(page.getByText("33%", { exact: true })).toBeVisible()
  await page.goto(classroomUrl)
  await page.getByRole("button", { name: "Concluir e continuar" }).click()
  await expect(page.getByRole("heading", { name: "Acessibilidade e publicação" })).toBeVisible()
  await page.getByRole("button", { name: "Concluir e continuar" }).click()
  await expect(page.getByRole("heading", { name: "Avaliação de conclusão" })).toBeVisible()
  await page
    .getByLabel("Descrever a estrutura e o significado do conteúdo", { exact: true })
    .check()
  await page.getByLabel("Inclui padding e borda na largura declarada", { exact: true }).check()
  await page.getByLabel("Percorrendo a página com Tab e observando o foco", { exact: true }).check()
  await page.screenshot({ path: "test-results/avaliacao.png", fullPage: true })
  await page.getByRole("button", { name: "Enviar avaliação" }).click()
  await expect(page.getByRole("heading", { name: "Mais um caminho percorrido!" })).toBeVisible()
  await page.getByRole("link", { name: "Ver meu certificado" }).click()
  await expect(page.getByRole("heading", { name: "Marina Oliveira" })).toBeVisible()
  await page.screenshot({ path: "docs/imagens/certificado.png", fullPage: true })
  const certificateUrl = page.url()
  await page.emulateMedia({ media: "print" })
  await page.pdf({
    path: "test-results/certificado.pdf",
    format: "A4",
    landscape: true,
    printBackground: true,
  })
  await page.emulateMedia({ media: "screen" })
  for (const route of ["/meus-cursos", "/certificados", "/perfil"]) {
    await page.goto(route)
    await expect(page.locator(".loading")).toHaveCount(0)
    for (const width of [360, 768]) {
      await page.setViewportSize({ width, height: 900 })
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      ).toBe(true)
    }
  }
  await page.getByRole("textbox", { name: "Nome completo" }).fill("Marina Oliveira Santos")
  await page.getByRole("button", { name: "Salvar alterações" }).click()
  await expect(page.getByRole("status")).toContainText("Nome atualizado")
  await page.goto("/gestao")
  await expect(page.getByRole("heading", { name: "Área da administração" })).toBeVisible()
  await page.getByRole("button", { name: "Sair da conta" }).click()
  await page.goto(certificateUrl)
  await expect(page.getByRole("heading", { name: "Marina Oliveira", exact: true })).toBeVisible()
  await page.goto("/painel")
  await expect(page).toHaveURL(/entrar/)
  expect(errors).toEqual([])
})

test("administra curso, aulas e avaliação pela interface", async ({ page }) => {
  await page.goto("/entrar")
  await page.getByRole("textbox", { name: "E-mail", exact: true }).fill("admin@vereda.local")
  await page.getByLabel("Senha", { exact: true }).fill("Vereda@2026")
  await page.getByRole("button", { name: "Entrar na minha conta" }).click()
  await expect(page).toHaveURL(/painel/)
  await page.goto("/gestao")
  await expect(page.locator(".admin-course")).toHaveCount(6)
  await page.screenshot({ path: "docs/imagens/gestao.png", fullPage: true })
  await page.getByRole("button", { name: "Novo curso" }).click()
  await page.getByLabel("Título do curso", { exact: true }).fill(courseName)
  await page
    .getByLabel("Descrição", { exact: true })
    .fill("Oficina para organizar uma apresentação e praticar a comunicação com clareza.")
  await page.getByLabel("Responsável pelo conteúdo").fill("Equipe Vereda")
  await page.getByRole("button", { name: "Salvar curso" }).click()
  await expect(page.getByRole("dialog")).toHaveAttribute("aria-label", "Editar curso")
  await page.getByRole("button", { name: "Aulas (0)", exact: true }).click()
  await page.getByLabel("Título da aula", { exact: true }).fill("Organizando a apresentação")
  await page
    .getByLabel("Conteúdo da aula", { exact: true })
    .fill(
      "Comece identificando o público e o objetivo da apresentação. Organize os tópicos e ensaie com antecedência.",
    )
  await page.getByRole("button", { name: "Salvar aula" }).click()
  await expect(page.getByRole("button", { name: "Aulas (1)", exact: true })).toBeVisible()
  await page.getByRole("button", { name: "Avaliação (0)", exact: true }).click()
  await page
    .getByLabel("Enunciado", { exact: true })
    .fill("Qual é o primeiro passo para organizar uma apresentação?")
  await page
    .getByLabel("Alternativas", { exact: false })
    .fill("Identificar o público e o objetivo\nEscolher efeitos de transição")
  await page
    .getByLabel("Explicação para o aluno")
    .fill("Conhecer o público ajuda a selecionar os tópicos relevantes.")
  await page.getByRole("button", { name: "Salvar questão" }).click()
  await expect(page.getByRole("button", { name: "Avaliação (1)", exact: true })).toBeVisible()
  await page.getByRole("button", { name: "Fechar editor" }).click()
  const card = page.locator(".admin-course").filter({ hasText: courseName })
  await card.getByRole("button", { name: "Publicar", exact: true }).click()
  await expect(card.getByText("Publicado", { exact: true })).toBeVisible()
  await card.getByRole("button", { name: "Despublicar", exact: true }).click()
  await expect(card.getByText("Rascunho", { exact: true })).toBeVisible()
  await card.getByRole("button", { name: "Editar", exact: true }).click()
  await page.getByRole("button", { name: "Aulas (1)", exact: true }).click()
  await page.getByRole("button", { name: "Editar aula Organizando a apresentação" }).click()
  await page.getByLabel("Título da aula", { exact: true }).fill("Preparando a apresentação")
  await page.getByRole("button", { name: "Salvar aula" }).click()
  await expect(page.getByText("1. Preparando a apresentação", { exact: true })).toBeVisible()
  await page.getByRole("button", { name: "Avaliação (1)", exact: true }).click()
  await page.getByRole("button", { name: "Editar questão 1" }).click()
  await page
    .getByLabel("Explicação para o aluno")
    .fill("O público e o objetivo orientam as escolhas da apresentação.")
  await page.getByRole("button", { name: "Salvar questão" }).click()
  await expect(page.getByText("Alteração salva.", { exact: true })).toBeVisible()
  await page.getByRole("dialog").getByRole("button", { name: "Excluir", exact: true }).click()
  await page.getByRole("dialog").getByRole("button", { name: "Confirmar exclusão" }).click()
  await expect(page.getByRole("button", { name: "Avaliação (0)", exact: true })).toBeVisible()
  await page.setViewportSize({ width: 360, height: 800 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  )
  await page.getByRole("button", { name: "Fechar editor" }).click()
  await card.getByRole("button", { name: "Excluir", exact: true }).click()
  await card.getByRole("button", { name: "Confirmar exclusão" }).click()
  await expect(card).toHaveCount(0)
  await page.goto("/alunos")
  await expect(page.getByRole("heading", { name: "Pessoas e seus caminhos" })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  )
  await page.goto("/nao-existe")
  await expect(page.getByRole("heading", { name: "Esse caminho não existe." })).toBeVisible()
})

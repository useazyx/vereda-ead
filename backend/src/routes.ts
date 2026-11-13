/**
 * routes.ts - Rotinas de src da plataforma Vereda
 * Feito por: Arthur Roberto Weege Pontes, Lucas Alves e Felipe Moreira Silva
 * Versão: 1.0.0
 * Data: 2026-11-13
 * Alterações:
 * - v1.0.0 (2026-11-13): Implementação inicial
 */
import type { FastifyInstance } from "fastify"
import { z } from "zod"
import { prisma } from "./config/prisma.js"
import { authenticate, requireAdmin, USER_SELECT } from "./config/auth.js"
import { AppError } from "./utils/AppError.js"
import { RegisterController } from "./controllers/auth/RegisterController.js"
import { LoginController } from "./controllers/auth/LoginController.js"
import { ListCoursesController } from "./controllers/courses/ListCoursesController.js"
import { SubmitAssessmentController } from "./controllers/learning/SubmitAssessmentController.js"
import { ManageCourseController } from "./controllers/admin/ManageCourseController.js"
import { GetCourseService } from "./services/courses/GetCourseService.js"
import { EnrollCourseService } from "./services/learning/EnrollCourseService.js"
import { GetLearningService } from "./services/learning/GetLearningService.js"
import { CompleteLessonService } from "./services/learning/CompleteLessonService.js"

export async function routes(app: FastifyInstance) {
  const authLimit = { rateLimit: { max: 15, timeWindow: "1 minute" } }
  app.get("/health", async () => {
    await prisma.$queryRaw`SELECT 1`
    return { status: "ok" }
  })
  app.post("/auth/register", { config: authLimit }, (req, rep) =>
    new RegisterController().handle(req, rep),
  )
  app.post("/auth/login", { config: authLimit }, (req, rep) =>
    new LoginController().handle(req, rep),
  )
  app.post("/auth/logout", async (_, rep) => {
    rep.clearCookie("session", { path: "/" })
    return { message: "Você saiu da sua conta." }
  })
  app.get("/courses", (req) => new ListCoursesController().handle(req))
  app.get<{ Params: { id: string } }>("/courses/:id", (req) =>
    new GetCourseService().execute(req.params.id),
  )
  app.get<{ Params: { id: string } }>("/certificates/:id", async (req) => {
    const certificate = await prisma.certificate.findUnique({
      where: { id: req.params.id },
      select: {
        id: true,
        student_name: true,
        course_title: true,
        duration_minutes: true,
        issued_at: true,
      },
    })
    if (!certificate)
      throw new AppError(
        404,
        "CertificateNotFound",
        "Certificado não encontrado. Confira o código informado.",
      )
    return certificate
  })

  // O porteiro confere a sessão antes de liberar qualquer dado do aluno.
  await app.register(async (student) => {
    student.addHook("preHandler", authenticate)
    student.get("/me", (req) =>
      prisma.user.findUniqueOrThrow({ where: { id: req.user.sub }, select: USER_SELECT }),
    )
    student.patch("/me", async (req) => {
      const data = z.object({ full_name: z.string().trim().min(3).max(100) }).parse(req.body)
      return prisma.user.update({ where: { id: req.user.sub }, data, select: USER_SELECT })
    })
    student.get("/enrollments", async (req) => {
      const rows = await prisma.enrollment.findMany({
        where: { user_id: req.user.sub },
        include: {
          course: { include: { _count: { select: { lessons: true, enrollments: true } } } },
          completions: true,
          attempts: { orderBy: { created_at: "desc" }, take: 1 },
          certificate: true,
        },
        orderBy: { enrolled_at: "desc" },
      })
      return rows.map((row) => ({
        ...row,
        progress: row.course._count.lessons
          ? Math.round((row.completions.length / row.course._count.lessons) * 100)
          : 0,
      }))
    })
    student.post<{ Params: { id: string } }>("/courses/:id/enroll", async (req, rep) =>
      rep.code(201).send(await new EnrollCourseService().execute(req.user.sub, req.params.id)),
    )
    student.get<{ Params: { id: string } }>("/courses/:id/learn", (req) =>
      new GetLearningService().execute(req.user.sub, req.params.id),
    )
    student.post<{ Params: { id: string; lesson: string } }>(
      "/courses/:id/lessons/:lesson/complete",
      (req) => new CompleteLessonService().execute(req.user.sub, req.params.id, req.params.lesson),
    )
    student.post(
      "/courses/:id/assessment",
      { config: { rateLimit: { max: 20, timeWindow: "1 minute" } } },
      (req) => new SubmitAssessmentController().handle(req),
    )
    student.get("/certificates", (req) =>
      prisma.certificate.findMany({
        where: { enrollment: { user_id: req.user.sub } },
        orderBy: { issued_at: "desc" },
      }),
    )
  })
  await app.register(
    async (admin) => {
      admin.addHook("preHandler", requireAdmin)
      admin.get("/stats", async () => {
        const [students, courses, enrollments, certificates] = await Promise.all([
          prisma.user.count({ where: { role: "STUDENT" } }),
          prisma.course.count(),
          prisma.enrollment.count(),
          prisma.certificate.count(),
        ])
        return { students, courses, enrollments, certificates }
      })
      admin.get("/courses", () =>
        prisma.course.findMany({
          include: {
            lessons: { orderBy: { position: "asc" } },
            questions: { orderBy: { id: "asc" } },
            _count: { select: { enrollments: true, lessons: true } },
          },
          orderBy: { created_at: "desc" },
        }),
      )
      admin.get("/students", () =>
        prisma.user.findMany({
          where: { role: "STUDENT" },
          select: {
            ...USER_SELECT,
            enrollments: {
              select: {
                id: true,
                enrolled_at: true,
                course: { select: { title: true } },
                certificate: { select: { id: true } },
              },
            },
          },
          orderBy: { created_at: "desc" },
          take: 500,
        }),
      )
      admin.post("/courses", (req, rep) => new ManageCourseController().handle(req, rep))
      for (const method of ["PATCH", "DELETE"] as const)
        admin.route({
          method,
          url: "/courses/:id",
          handler: (req, rep) => new ManageCourseController().handle(req, rep),
        })
      for (const resource of ["lessons", "questions"]) {
        admin.post(`/courses/:id/${resource}`, (req, rep) =>
          new ManageCourseController().handle(req, rep),
        )
        for (const method of ["PATCH", "DELETE"] as const)
          admin.route({
            method,
            url: `/courses/:id/${resource}/:item`,
            handler: (req, rep) => new ManageCourseController().handle(req, rep),
          })
      }
    },
    { prefix: "/admin" },
  )
}

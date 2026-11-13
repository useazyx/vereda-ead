/**
 * ManageCourseController.ts - Rotinas de admin da plataforma Vereda
 * Feito por: Arthur Roberto Weege Pontes, Lucas Alves e Felipe Moreira Silva
 * Versão: 1.0.0
 * Data: 2026-11-13
 * Alterações:
 * - v1.0.0 (2026-11-13): Implementação inicial
 */
import type { FastifyReply, FastifyRequest } from "fastify"
import { z } from "zod"
import { prisma } from "../../config/prisma.js"
import { ManageCourseService } from "../../services/admin/ManageCourseService.js"
import { AppError } from "../../utils/AppError.js"

const COURSE_SCHEMA = z.object({
  title: z.string().trim().min(3).max(150),
  description: z.string().trim().min(20).max(3000),
  category: z.enum(["Tecnologia", "Design", "Negócios", "Desenvolvimento pessoal"]),
  level: z.enum(["Iniciante", "Intermediário", "Avançado"]).default("Iniciante"),
  instructor: z.string().trim().min(3).max(100),
  duration_minutes: z.number().int().min(1).max(100000),
  image: z
    .enum([
      "/images/technology.jpg",
      "/images/design.jpg",
      "/images/business.jpg",
      "/images/study.jpg",
      "/images/data.jpg",
      "/images/web.jpg",
    ])
    .default("/images/technology.jpg"),
})
const LESSON_SCHEMA = z.object({
  title: z.string().trim().min(3).max(200),
  module_title: z.string().trim().min(3).max(120),
  position: z.number().int().min(1).max(1000),
  duration_minutes: z.number().int().min(1).max(1440),
  content: z.string().trim().min(20).max(50000),
  video_url: z
    .string()
    .regex(
      /^https:\/\/www\.youtube-nocookie\.com\/embed\/[\w-]{11}$/,
      "Use uma URL de incorporação do YouTube sem cookies.",
    )
    .nullable()
    .optional(),
})
const QUESTION_SCHEMA = z
  .object({
    prompt: z.string().trim().min(10).max(2000),
    options: z.array(z.string().trim().min(1).max(500)).min(2).max(6),
    correct_index: z.number().int().min(0),
    explanation: z.string().trim().min(5).max(2000),
  })
  .refine(
    (data) => data.correct_index < data.options.length,
    "Selecione uma alternativa existente.",
  )

export class ManageCourseController {
  async handle(request: FastifyRequest, reply: FastifyReply) {
    const { id, item } = request.params as { id?: string; item?: string }
    const service = new ManageCourseService()
    if (!id) {
      const data = COURSE_SCHEMA.parse(request.body)
      const slug = `${data.title
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")}-${crypto.randomUUID().slice(0, 8)}`
      return reply.code(201).send(await prisma.course.create({ data: { ...data, slug } }))
    }
    const action = request.routeOptions.url?.includes("/lessons")
      ? "lesson"
      : request.routeOptions.url?.includes("/questions")
        ? "question"
        : request.method === "DELETE"
          ? "delete"
          : "update"
    if (request.method === "DELETE") return service.execute(id, action, {}, item, true)
    let input = z.record(z.string(), z.unknown()).parse(request.body)
    if (item && (action === "lesson" || action === "question")) {
      const current =
        action === "lesson"
          ? await prisma.lesson.findFirst({ where: { id: item, course_id: id } })
          : await prisma.question.findFirst({ where: { id: item, course_id: id } })
      if (!current) throw new AppError(404, "ItemNotFound", "Conteúdo não encontrado neste curso.")
      input = { ...current, ...input }
    }
    const data =
      action === "lesson"
        ? LESSON_SCHEMA.parse(input)
        : action === "question"
          ? QUESTION_SCHEMA.parse(input)
          : COURSE_SCHEMA.partial().extend({ published: z.boolean().optional() }).parse(input)
    const result = await service.execute(id, action, data, item)
    return reply.code(request.method === "POST" ? 201 : 200).send(result)
  }
}

/**
 * ManageCourseService.ts - Rotinas de admin da plataforma Vereda
 * Feito por: Arthur Roberto Weege Pontes, Lucas Alves e Felipe Moreira Silva
 * Versão: 1.0.1
 * Data: 2026-11-13
 * Alterações:
 * - v1.0.1 (2026-11-13): Limita a avaliação a cem questões
 * - v1.0.0 (2026-11-13): Implementação inicial
 */
import type { Prisma } from "@prisma/client"
import { prisma } from "../../config/prisma.js"
import { AppError } from "../../utils/AppError.js"

export class ManageCourseService {
  async execute(
    course_id: string,
    action: "update" | "delete" | "lesson" | "question",
    data: Record<string, unknown> = {},
    item_id?: string,
    remove = false,
  ) {
    return prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM "Course" WHERE id = ${course_id} FOR UPDATE`
      const course = await tx.course.findUnique({
        where: { id: course_id },
        include: { _count: { select: { enrollments: true, lessons: true, questions: true } } },
      })
      if (!course) throw new AppError(404, "CourseNotFound", "Curso não encontrado.")
      if (action === "question" && !item_id && course._count.questions >= 100) {
        throw new AppError(
          400,
          "QuestionLimit",
          "Cada curso pode ter até 100 questões na avaliação.",
        )
      }
      if (action !== "update" && course._count.enrollments > 0)
        throw new AppError(
          409,
          "CourseInUse",
          "Este curso já tem matrículas. Crie uma nova edição para alterar o currículo.",
        )
      if (action === "delete") return tx.course.delete({ where: { id: course_id } })
      if (action === "update") {
        if (data.published === true && (!course._count.lessons || !course._count.questions))
          throw new AppError(
            400,
            "IncompleteCourse",
            "Adicione ao menos uma aula e uma questão antes de publicar.",
          )
        return tx.course.update({ where: { id: course_id }, data })
      }
      // Para editar o currículo, o curso volta a rascunho até ser revisado.
      await tx.course.update({ where: { id: course_id }, data: { published: false } })
      if (action === "lesson") {
        if (item_id) {
          const item = await tx.lesson.findFirst({ where: { id: item_id, course_id } })
          if (!item) throw new AppError(404, "LessonNotFound", "Aula não encontrada.")
          return remove
            ? tx.lesson.delete({ where: { id: item_id } })
            : tx.lesson.update({ where: { id: item_id }, data })
        }
        return tx.lesson.create({
          data: { ...data, course_id } as Prisma.LessonUncheckedCreateInput,
        })
      }
      if (item_id) {
        const item = await tx.question.findFirst({ where: { id: item_id, course_id } })
        if (!item) throw new AppError(404, "QuestionNotFound", "Questão não encontrada.")
        return remove
          ? tx.question.delete({ where: { id: item_id } })
          : tx.question.update({ where: { id: item_id }, data })
      }
      return tx.question.create({
        data: { ...data, course_id } as Prisma.QuestionUncheckedCreateInput,
      })
    })
  }
}

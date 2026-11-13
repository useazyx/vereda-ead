/**
 * EnrollCourseService.ts - Rotinas de learning da plataforma Vereda
 * Feito por: Arthur Roberto Weege Pontes, Lucas Alves e Felipe Moreira Silva
 * Versão: 1.0.0
 * Data: 2026-11-13
 * Alterações:
 * - v1.0.0 (2026-11-13): Implementação inicial
 */
import { prisma } from "../../config/prisma.js"
import { AppError } from "../../utils/AppError.js"
export class EnrollCourseService {
  async execute(user_id: string, course_id: string) {
    // O lock também é usado pela gestão, evitando mudar o currículo durante matrícula.
    return prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM "Course" WHERE id = ${course_id} FOR UPDATE`
      const course = await tx.course.findUnique({ where: { id: course_id } })
      if (!course?.published) throw new AppError(404, "CourseNotFound", "Curso não encontrado.")
      return tx.enrollment.upsert({
        where: { user_id_course_id: { user_id, course_id } },
        create: { user_id, course_id },
        update: {},
      })
    })
  }
}

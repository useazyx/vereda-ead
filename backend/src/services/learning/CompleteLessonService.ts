/**
 * CompleteLessonService.ts - Rotinas de learning da plataforma Vereda
 * Feito por: Arthur Roberto Weege Pontes, Lucas Alves e Felipe Moreira Silva
 * Versão: 1.0.0
 * Data: 2026-11-13
 * Alterações:
 * - v1.0.0 (2026-11-13): Implementação inicial
 */
import { prisma } from "../../config/prisma.js"
import { AppError } from "../../utils/AppError.js"
export class CompleteLessonService {
  async execute(user_id: string, course_id: string, lesson_id: string) {
    const enrollment = await prisma.enrollment.findUnique({
      where: { user_id_course_id: { user_id, course_id } },
    })
    if (!enrollment)
      throw new AppError(403, "EnrollmentRequired", "Matricule-se no curso primeiro.")
    const lesson = await prisma.lesson.findFirst({ where: { id: lesson_id, course_id } })
    if (!lesson) throw new AppError(404, "LessonNotFound", "Aula não encontrada neste curso.")
    return prisma.completion.upsert({
      where: { enrollment_id_lesson_id: { enrollment_id: enrollment.id, lesson_id } },
      create: { enrollment_id: enrollment.id, lesson_id },
      update: {},
    })
  }
}

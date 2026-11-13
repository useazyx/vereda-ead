/**
 * GetLearningService.ts - Rotinas de learning da plataforma Vereda
 * Feito por: Arthur Roberto Weege Pontes, Lucas Alves e Felipe Moreira Silva
 * Versão: 1.0.0
 * Data: 2026-11-13
 * Alterações:
 * - v1.0.0 (2026-11-13): Implementação inicial
 */
import { prisma } from "../../config/prisma.js"
import { AppError } from "../../utils/AppError.js"
export class GetLearningService {
  async execute(user_id: string, course_id: string) {
    const enrollment = await prisma.enrollment.findUnique({
      where: { user_id_course_id: { user_id, course_id } },
      include: {
        completions: true,
        attempts: { orderBy: { created_at: "desc" } },
        certificate: true,
        course: {
          include: {
            lessons: { orderBy: { position: "asc" } },
            questions: {
              select: { id: true, prompt: true, options: true },
              orderBy: { id: "asc" },
            },
          },
        },
      },
    })
    if (!enrollment)
      throw new AppError(
        403,
        "EnrollmentRequired",
        "Matricule-se neste curso para acessar as aulas.",
      )
    const { course, ...details } = enrollment
    return { ...course, enrollment: details }
  }
}

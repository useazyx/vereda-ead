/**
 * GetCourseService.ts - Rotinas de courses da plataforma Vereda
 * Feito por: Arthur Roberto Weege Pontes, Lucas Alves e Felipe Moreira Silva
 * Versão: 1.0.0
 * Data: 2026-11-13
 * Alterações:
 * - v1.0.0 (2026-11-13): Implementação inicial
 */
import { prisma } from "../../config/prisma.js"
import { AppError } from "../../utils/AppError.js"
export class GetCourseService {
  async execute(id: string) {
    const course = await prisma.course.findFirst({
      where: { id, published: true },
      include: {
        lessons: {
          orderBy: { position: "asc" },
          select: {
            id: true,
            title: true,
            module_title: true,
            duration_minutes: true,
            position: true,
          },
        },
        _count: { select: { enrollments: true } },
      },
    })
    if (!course) throw new AppError(404, "CourseNotFound", "Curso não encontrado.")
    return course
  }
}

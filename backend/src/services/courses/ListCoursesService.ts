/**
 * ListCoursesService.ts - Rotinas de courses da plataforma Vereda
 * Feito por: Arthur Roberto Weege Pontes, Lucas Alves e Felipe Moreira Silva
 * Versão: 1.0.0
 * Data: 2026-11-13
 * Alterações:
 * - v1.0.0 (2026-11-13): Implementação inicial
 */
import { prisma } from "../../config/prisma.js"
export class ListCoursesService {
  async execute(data: { q?: string; category?: string }) {
    return prisma.course.findMany({
      where: {
        published: true,
        ...(data.category ? { category: data.category } : {}),
        ...(data.q
          ? {
              OR: [
                { title: { contains: data.q, mode: "insensitive" } },
                { description: { contains: data.q, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: { _count: { select: { lessons: true, enrollments: true } } },
      orderBy: { created_at: "asc" },
      take: 100,
    })
  }
}

/**
 * ListCoursesController.ts - Rotinas de courses da plataforma Vereda
 * Feito por: Arthur Roberto Weege Pontes, Lucas Alves e Felipe Moreira Silva
 * Versão: 1.0.0
 * Data: 2026-11-13
 * Alterações:
 * - v1.0.0 (2026-11-13): Implementação inicial
 */
import type { FastifyRequest } from "fastify"
import { z } from "zod"
import { ListCoursesService } from "../../services/courses/ListCoursesService.js"
export class ListCoursesController {
  async handle(request: FastifyRequest) {
    const data = z
      .object({ q: z.string().max(150).optional(), category: z.string().max(80).optional() })
      .parse(request.query)
    return new ListCoursesService().execute(data)
  }
}

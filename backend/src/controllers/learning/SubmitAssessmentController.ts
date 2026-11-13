/**
 * SubmitAssessmentController.ts - Rotinas de learning da plataforma Vereda
 * Feito por: Arthur Roberto Weege Pontes, Lucas Alves e Felipe Moreira Silva
 * Versão: 1.0.0
 * Data: 2026-11-13
 * Alterações:
 * - v1.0.0 (2026-11-13): Implementação inicial
 */
import type { FastifyRequest } from "fastify"
import { z } from "zod"
import { SubmitAssessmentService } from "../../services/learning/SubmitAssessmentService.js"
export class SubmitAssessmentController {
  async handle(request: FastifyRequest) {
    const { id } = request.params as { id: string }
    const { answers } = z
      .object({
        answers: z
          .array(z.object({ question_id: z.string(), answer_index: z.number().int().min(0) }))
          .min(1)
          .max(100),
      })
      .parse(request.body)
    return new SubmitAssessmentService().execute(request.user.sub, id, answers)
  }
}

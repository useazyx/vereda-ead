/**
 * RegisterController.ts - Rotinas de auth da plataforma Vereda
 * Feito por: Arthur Roberto Weege Pontes, Lucas Alves e Felipe Moreira Silva
 * Versão: 1.0.0
 * Data: 2026-11-13
 * Alterações:
 * - v1.0.0 (2026-11-13): Implementação inicial
 */
import type { FastifyReply, FastifyRequest } from "fastify"
import { z } from "zod"
import { RegisterService } from "../../services/auth/RegisterService.js"
import { setSession } from "../../config/auth.js"

const REGISTER_SCHEMA = z.object({
  full_name: z.string().trim().min(3).max(100),
  email: z.email().trim().toLowerCase().max(200),
  password: z.string().min(8).max(72),
})
export class RegisterController {
  async handle(request: FastifyRequest, reply: FastifyReply) {
    const user = await new RegisterService().execute(REGISTER_SCHEMA.parse(request.body))
    setSession(reply, user.id)
    return reply.code(201).send({ user })
  }
}

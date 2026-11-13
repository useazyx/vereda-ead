/**
 * LoginController.ts - Rotinas de auth da plataforma Vereda
 * Feito por: Arthur Roberto Weege Pontes, Lucas Alves e Felipe Moreira Silva
 * Versão: 1.0.0
 * Data: 2026-11-13
 * Alterações:
 * - v1.0.0 (2026-11-13): Implementação inicial
 */
import type { FastifyReply, FastifyRequest } from "fastify"
import { z } from "zod"
import { LoginService } from "../../services/auth/LoginService.js"
import { setSession } from "../../config/auth.js"

const LOGIN_SCHEMA = z.object({
  email: z.email().trim().toLowerCase().max(200),
  password: z.string().min(1).max(72),
})
export class LoginController {
  async handle(request: FastifyRequest, reply: FastifyReply) {
    const user = await new LoginService().execute(LOGIN_SCHEMA.parse(request.body))
    setSession(reply, user.id)
    return { user }
  }
}

/**
 * LoginService.ts - Rotinas de auth da plataforma Vereda
 * Feito por: Arthur Roberto Weege Pontes, Lucas Alves e Felipe Moreira Silva
 * Versão: 1.0.0
 * Data: 2026-11-13
 * Alterações:
 * - v1.0.0 (2026-11-13): Implementação inicial
 */
import { compare } from "bcryptjs"
import { prisma } from "../../config/prisma.js"
import { AppError } from "../../utils/AppError.js"

export class LoginService {
  async execute(data: { email: string; password: string }) {
    const user = await prisma.user.findUnique({ where: { email: data.email } })
    // Faz a comparação mesmo sem usuário, pra não diferenciar a conta pelo tempo.
    const valid = await compare(
      data.password,
      user?.password_hash ?? "$2b$12$C6UzMDM.H6dfI/f/IKcEe.5VPMQhIzFaLG3KFvoL6O38f0q1R5CkK",
    )
    if (!user || !valid)
      throw new AppError(401, "InvalidCredentials", "E-mail ou senha incorretos.")
    const { password_hash: _, ...profile } = user
    return profile
  }
}

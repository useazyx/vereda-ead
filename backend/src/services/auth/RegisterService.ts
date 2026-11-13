/**
 * RegisterService.ts - Rotinas de auth da plataforma Vereda
 * Feito por: Arthur Roberto Weege Pontes, Lucas Alves e Felipe Moreira Silva
 * Versão: 1.0.0
 * Data: 2026-11-13
 * Alterações:
 * - v1.0.0 (2026-11-13): Implementação inicial
 */
import { hash } from "bcryptjs"
import { prisma } from "../../config/prisma.js"
import { USER_SELECT } from "../../config/auth.js"

interface RegisterRequest {
  full_name: string
  email: string
  password: string
}
export class RegisterService {
  async execute(data: RegisterRequest) {
    const password_hash = await hash(data.password, 12)
    return prisma.user.create({
      data: { full_name: data.full_name, email: data.email, password_hash },
      select: USER_SELECT,
    })
  }
}

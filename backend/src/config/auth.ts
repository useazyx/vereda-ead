/**
 * auth.ts - Rotinas de config da plataforma Vereda
 * Feito por: Arthur Roberto Weege Pontes, Lucas Alves e Felipe Moreira Silva
 * Versão: 1.0.0
 * Data: 2026-11-13
 * Alterações:
 * - v1.0.0 (2026-11-13): Implementação inicial
 */
import type { FastifyReply, FastifyRequest } from "fastify"
import { prisma } from "./prisma.js"
import { AppError } from "../utils/AppError.js"

declare module "@fastify/jwt" {
  interface FastifyJWT {
    payload: { sub: string }
    user: { sub: string }
  }
}

// O papel vem do banco, então uma sessão antiga não mantém privilégios removidos.
export async function authenticate(request: FastifyRequest) {
  try {
    await request.jwtVerify({ onlyCookie: true })
  } catch {
    throw new AppError(401, "Unauthorized", "Entre na sua conta para continuar.")
  }
  const user = await prisma.user.findUnique({ where: { id: request.user.sub } })
  if (!user)
    throw new AppError(401, "Unauthorized", "Sua sessão não está mais disponível. Entre novamente.")
}
export async function requireAdmin(request: FastifyRequest) {
  await authenticate(request)
  const user = await prisma.user.findUniqueOrThrow({ where: { id: request.user.sub } })
  if (user.role !== "ADMIN")
    throw new AppError(403, "Forbidden", "Esta área é exclusiva da administração.")
}
export function setSession(reply: FastifyReply, id: string) {
  const token = reply.server.jwt.sign({ sub: id }, { expiresIn: "8h" })
  reply.setCookie("session", token, {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 28800,
  })
}
export const USER_SELECT = {
  id: true,
  full_name: true,
  email: true,
  role: true,
  created_at: true,
} as const

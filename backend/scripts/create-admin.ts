/**
 * create-admin.ts - Cria o primeiro acesso administrativo fora da demonstração
 * Feito por: Arthur Roberto Weege Pontes, Lucas Alves e Felipe Moreira Silva
 * Versão: 1.0.0
 * Data: 2026-11-13
 * Alterações:
 * - v1.0.0 (2026-11-13): Cadastro administrativo por variáveis de ambiente
 */
import "dotenv/config"
import { hash } from "bcryptjs"
import { z } from "zod"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()
try {
  const data = z
    .object({
      full_name: z.string().trim().min(3).max(100),
      email: z.email().trim().toLowerCase().max(200),
      password: z.string().min(12).max(72),
    })
    .parse({
      full_name: process.env.ADMIN_NAME,
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
    })
  const existing = await prisma.user.findUnique({ where: { email: data.email } })
  if (existing) throw new Error("Este e-mail já está cadastrado. Use uma conta nova.")
  await prisma.user.create({
    data: {
      full_name: data.full_name,
      email: data.email,
      password_hash: await hash(data.password, 12),
      role: "ADMIN",
    },
  })
  console.log("✅ Conta administrativa criada.")
} catch (error) {
  console.error(
    error instanceof z.ZodError
      ? "❌ Configure ADMIN_NAME, ADMIN_EMAIL e ADMIN_PASSWORD. A senha precisa ter de 12 a 72 caracteres."
      : "❌ Não foi possível criar a conta. Confira o banco e use um e-mail ainda não cadastrado.",
  )
  process.exitCode = 1
} finally {
  await prisma.$disconnect()
}

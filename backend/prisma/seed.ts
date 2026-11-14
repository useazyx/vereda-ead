/**
 * seed.ts - Rotinas de prisma da plataforma Vereda
 * Feito por: Arthur Roberto Weege Pontes, Lucas Alves e Felipe Moreira Silva
 * Versão: 1.0.1
 * Data: 2026-11-13
 * Alterações:
 * - v1.0.1 (2026-11-13): Registra a carga inicial para preservar exclusões de cursos
 * - v1.0.0 (2026-11-13): Implementação inicial
 */
import "dotenv/config"
import { PrismaClient } from "@prisma/client"
import { hash } from "bcryptjs"
import { courses } from "./content.js"

const prisma = new PrismaClient()
try {
  // As contas são locais para apresentação. Em produção, o seed não cria acessos conhecidos.
  if (process.env.NODE_ENV !== "production") {
    const password_hash = await hash("Vereda@2026", 12)
    for (const profile of [
      { email: "admin@vereda.local", full_name: "Administração Vereda", role: "ADMIN" as const },
      { email: "aluno@vereda.local", full_name: "Estudante Vereda", role: "STUDENT" as const },
    ]) {
      await prisma.user.upsert({
        where: { email: profile.email },
        update: {},
        create: { ...profile, password_hash },
      })
    }
  }
  await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT 1 FROM (SELECT pg_advisory_xact_lock(73002026)) AS seed_lock`
    if (await tx.seedState.findUnique({ where: { id: "catalog-v1" } })) return
    for (const item of courses) {
      const { lessons, questions, ...data } = item
      // Não sobrescreve as alterações feitas pela administração em inicializações futuras.
      await tx.course.upsert({
        where: { slug: data.slug },
        update: {},
        create: {
          ...data,
          published: true,
          lessons: {
            create: lessons.map(([title, module_title, content], index) => ({
              title,
              module_title,
              content,
              position: index + 1,
              duration_minutes: data.duration_minutes / lessons.length,
            })),
          },
          questions: {
            create: questions.map((question) => ({
              prompt: question[0] as string,
              options: question[1] as string[],
              correct_index: question[2] as number,
              explanation: question[3] as string,
            })),
          },
        },
      })
    }
    await tx.seedState.create({ data: { id: "catalog-v1" } })
  })
  console.log("✅ Cursos e contas de demonstração disponíveis.")
} finally {
  await prisma.$disconnect()
}

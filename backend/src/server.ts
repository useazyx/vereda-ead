/**
 * server.ts - Rotinas de src da plataforma Vereda
 * Feito por: Arthur Roberto Weege Pontes, Lucas Alves e Felipe Moreira Silva
 * Versão: 1.0.0
 * Data: 2026-11-13
 * Alterações:
 * - v1.0.0 (2026-11-13): Implementação inicial
 */
import { buildApp } from "./app.js"
import { prisma } from "./config/prisma.js"
const app = await buildApp()
await app.listen({ port: Number(process.env.PORT ?? 3333), host: process.env.HOST ?? "127.0.0.1" })
console.log(`🚀 Vereda API em http://localhost:${process.env.PORT ?? 3333}`)
for (const signal of ["SIGINT", "SIGTERM"] as const)
  process.on(signal, async () => {
    await app.close()
    await prisma.$disconnect()
    process.exit(0)
  })

/**
 * app.ts - Rotinas de src da plataforma Vereda
 * Feito por: Arthur Roberto Weege Pontes, Lucas Alves e Guilherme Silveira
 * Versão: 1.0.1
 * Data: 2026-12-01
 * Alterações:
 * - v1.0.1 (2026-12-01): Aceita os dois endereços locais no desenvolvimento
 * - v1.0.0 (2026-11-13): Implementação inicial
 */
import "dotenv/config"
import Fastify from "fastify"
import cookie from "@fastify/cookie"
import jwt from "@fastify/jwt"
import rateLimit from "@fastify/rate-limit"
import fastifyStatic from "@fastify/static"
import { existsSync } from "node:fs"
import { resolve } from "node:path"
import { ZodError } from "zod"
import { Prisma } from "@prisma/client"
import { AppError } from "./utils/AppError.js"
import { routes } from "./routes.js"

export async function buildApp() {
  const secret = process.env.JWT_SECRET
  if (!secret || secret.length < 32)
    throw new Error(
      "Configure JWT_SECRET com pelo menos 32 caracteres. Use npm run db:setup no desenvolvimento.",
    )
  const app = Fastify({ logger: process.env.NODE_ENV !== "test", bodyLimit: 100000 })
  await app.register(cookie)
  await app.register(jwt, { secret, cookie: { cookieName: "session", signed: false } })
  await app.register(rateLimit, {
    max: 300,
    timeWindow: "1 minute",
    errorResponseBuilder: () => ({
      error: "TooManyRequests",
      message: "Muitas tentativas. Aguarde um minuto e tente novamente.",
    }),
  })
  const appOrigin = process.env.APP_ORIGIN ?? "http://localhost:5173"
  const allowedOrigins = new Set([appOrigin])
  // O Vite usa 127.0.0.1; o README usa localhost. A porta continua restrita.
  if (process.env.NODE_ENV !== "production") {
    const localOrigin = new URL(appOrigin)
    if (
      localOrigin.protocol === "http:" &&
      ["localhost", "127.0.0.1"].includes(localOrigin.hostname)
    ) {
      localOrigin.hostname = localOrigin.hostname === "localhost" ? "127.0.0.1" : "localhost"
      allowedOrigins.add(localOrigin.origin)
    }
  }
  app.addHook("onRequest", async (request) => {
    const origin = request.headers.origin
    if (
      origin &&
      !["GET", "HEAD", "OPTIONS"].includes(request.method) &&
      !allowedOrigins.has(origin)
    )
      throw new AppError(403, "InvalidOrigin", "Origem da solicitação não autorizada.")
  })
  app.addHook("onSend", async (req, reply) => {
    reply
      .header("X-Content-Type-Options", "nosniff")
      .header("Referrer-Policy", "strict-origin-when-cross-origin")
      .header("X-Frame-Options", "DENY")
    if (req.url.startsWith("/api")) reply.header("Cache-Control", "no-store")
  })
  app.setErrorHandler((error, request, reply) => {
    if (error instanceof ZodError)
      return reply
        .code(400)
        .send({
          error: "ValidationError",
          message: "Confira os campos informados.",
          details: error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        })
    if (error instanceof AppError)
      return reply.code(error.status).send({ error: error.code, message: error.message })
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")
      return reply
        .code(409)
        .send({
          error: "DuplicateRecord",
          message: "Já existe um cadastro com esses dados. Confira o e-mail ou a posição da aula.",
        })
    const status =
      typeof error === "object" && error !== null && "statusCode" in error
        ? Number(error.statusCode)
        : 500
    if (status >= 400 && status < 500)
      return reply
        .code(status)
        .send({ error: "InvalidRequest", message: "Não foi possível processar esta solicitação." })
    request.log.error(error)
    return reply
      .code(500)
      .send({
        error: "InternalServerError",
        message: "Não foi possível concluir agora. Tente novamente em instantes.",
      })
  })
  await app.register(routes, { prefix: "/api" })
  const webRoot = resolve(process.cwd(), "../frontend/dist")
  if (process.env.NODE_ENV === "production" && existsSync(webRoot)) {
    await app.register(fastifyStatic, { root: webRoot })
    app.setNotFoundHandler((request, reply) =>
      request.url.startsWith("/api/")
        ? reply.code(404).send({ error: "NotFound", message: "Rota não encontrada." })
        : reply.sendFile("index.html"),
    )
  }
  return app
}

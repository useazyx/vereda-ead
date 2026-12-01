import { test } from "node:test"
import assert from "node:assert/strict"
import { randomBytes } from "node:crypto"
import { buildApp } from "../src/app.js"

test("origens locais compartilham a porta configurada apenas no desenvolvimento", async () => {
  process.env.JWT_SECRET = randomBytes(48).toString("hex")
  const previous = { origin: process.env.APP_ORIGIN, mode: process.env.NODE_ENV }
  try {
    for (const [mode, configured, origin, status] of [
      ["test", "http://localhost:5173", "http://127.0.0.1:5173", 400],
      ["test", "http://127.0.0.1:5173", "http://localhost:5173", 400],
      ["test", "http://localhost:5173", "http://localhost:5173", 400],
      ["test", "http://localhost:5173", "http://127.0.0.1:5174", 403],
      ["test", "http://localhost:5173", "http://localhost.evil.test:5173", 403],
      ["test", "https://vereda.example", "http://127.0.0.1:5173", 403],
      ["production", "http://localhost:5173", "http://127.0.0.1:5173", 403],
      ["production", "https://vereda.example", "https://vereda.example", 400],
      ["production", "https://vereda.example", "https://outro.example", 403],
    ] as const) {
      process.env.NODE_ENV = mode
      process.env.APP_ORIGIN = configured
      const app = await buildApp()
      try {
        // Payload vazio chega à validação somente quando a origem foi aceita.
        const response = await app.inject({
          method: "POST",
          url: "/api/auth/login",
          headers: { origin },
          payload: {},
        })
        assert.equal(response.statusCode, status, `${mode}: ${configured} <- ${origin}`)
        assert.equal(response.json().error, status === 403 ? "InvalidOrigin" : "ValidationError")
      } finally {
        await app.close()
      }
    }
  } finally {
    if (previous.origin === undefined) delete process.env.APP_ORIGIN
    else process.env.APP_ORIGIN = previous.origin
    if (previous.mode === undefined) delete process.env.NODE_ENV
    else process.env.NODE_ENV = previous.mode
  }
})

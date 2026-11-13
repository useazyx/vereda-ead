/**
 * setup-db.ts - Rotinas de scripts da plataforma Vereda
 * Feito por: Arthur Roberto Weege Pontes, Lucas Alves e Felipe Moreira Silva
 * Versão: 1.0.0
 * Data: 2026-11-13
 * Alterações:
 * - v1.0.0 (2026-11-13): Implementação inicial
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { randomBytes } from "node:crypto"
import { execFileSync } from "node:child_process"
import { config } from "dotenv"
import pg from "pg"

// O primeiro uso já deixa o ambiente local pronto sem reaproveitar uma chave fixa.
if (!existsSync(".env")) {
  const template = readFileSync(".env.example", "utf8")
  writeFileSync(
    ".env",
    template.replace("JWT_SECRET=", `JWT_SECRET=${randomBytes(48).toString("hex")}`),
  )
  console.log("✅ Ambiente local criado.")
}
config({ quiet: true })
const url = new URL(process.env.DATABASE_URL!)
const database = url.pathname.slice(1)
if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(database)) throw new Error("Nome de banco inválido")
url.pathname = "/postgres"
const client = new pg.Client({ connectionString: url.toString() })
try {
  await client.connect()
  const existing = await client.query("SELECT 1 FROM pg_database WHERE datname = $1", [database])
  if (!existing.rowCount) await client.query(`CREATE DATABASE "${database}"`)
  await client.end()
  execFileSync(process.execPath, ["node_modules/prisma/build/index.js", "migrate", "deploy"], {
    stdio: "inherit",
  })
  execFileSync(process.execPath, ["--import", "tsx", "prisma/seed.ts"], { stdio: "inherit" })
} catch {
  await client.end().catch(() => {})
  console.error("❌ Confira se o PostgreSQL está rodando e se DATABASE_URL no .env está correta.")
  process.exit(1)
}

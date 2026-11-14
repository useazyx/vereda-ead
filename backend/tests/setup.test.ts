import { test } from "node:test"
import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import "dotenv/config"
import pg from "pg"
import { PrismaClient } from "@prisma/client"

test(
  "bootstrap cria banco, preserva edições e não recria cursos excluídos",
  { timeout: 120000 },
  async () => {
    const databaseName = `vereda_setup_${Date.now()}`
    const url = new URL(process.env.DATABASE_URL!)
    url.pathname = "/postgres"
    const admin = new pg.Client({ connectionString: url.toString() })
    await admin.connect()
    await admin.query(`CREATE DATABASE "${databaseName}"`)
    url.pathname = `/${databaseName}`
    const connection = url.toString()
    const prisma = new PrismaClient({ datasources: { db: { url: connection } } })
    const setup = () =>
      execFileSync(process.execPath, ["--import", "tsx", "scripts/setup-db.ts"], {
        env: { ...process.env, DATABASE_URL: connection, NODE_ENV: "test" },
        stdio: "pipe",
      })
    try {
      setup()
      assert.equal(await prisma.course.count(), 6)
      assert.equal(await prisma.user.count(), 2)
      await prisma.course.update({
        where: { slug: "primeiros-passos-web" },
        data: { title: "Título editado" },
      })
      setup()
      assert.equal(await prisma.course.count(), 6)
      assert.equal(await prisma.user.count(), 2)
      assert.equal(
        (await prisma.course.findUniqueOrThrow({ where: { slug: "primeiros-passos-web" } })).title,
        "Título editado",
      )
      await prisma.course.delete({ where: { slug: "aprender-com-autonomia" } })
      setup()
      assert.equal(await prisma.course.count(), 5)
      assert.equal(await prisma.course.count({ where: { slug: "aprender-com-autonomia" } }), 0)
    } finally {
      await prisma.$disconnect()
      await admin.query(`DROP DATABASE "${databaseName}" WITH (FORCE)`)
      await admin.end()
    }
  },
)

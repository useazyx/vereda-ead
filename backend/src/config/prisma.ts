/**
 * prisma.ts - Rotinas de config da plataforma Vereda
 * Feito por: Arthur Roberto Weege Pontes, Lucas Alves e Guilherme Silveira
 * Versão: 1.0.0
 * Data: 2026-11-13
 * Alterações:
 * - v1.0.0 (2026-11-13): Implementação inicial
 */
import "dotenv/config"
import { PrismaClient } from "@prisma/client"
export const prisma = new PrismaClient()

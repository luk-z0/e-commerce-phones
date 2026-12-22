import type { EventHandlerRequest, H3Event } from 'h3'
import type { z } from 'zod'

export const fail = (status: number, message: string, data?: unknown) =>
  createError({ statusCode: status, message, data })

/** Lê o corpo e valida. Em erro, devolve 422 com a lista { path, message } para o formulário. */
export async function readValid<T extends z.ZodType>(event: H3Event, schema: T): Promise<z.output<T>> {
  return validate(schema, await readBody(event))
}

export function validate<T extends z.ZodType>(schema: T, input: unknown): z.output<T> {
  const result = schema.safeParse(input)
  if (result.success) return result.data
  const issues = result.error.issues.map(i => ({ path: i.path.join('.'), message: i.message }))
  throw fail(422, issues[0]?.message ?? 'Dados inválidos', issues)
}

export function idParam(event: H3Event) {
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id) || id < 1) throw fail(400, 'Identificador inválido')
  return id
}

/** Toda rota em server/api/admin usa isto. O papel é conferido no banco a cada chamada. */
export function defineAdminHandler<T>(handler: (event: H3Event<EventHandlerRequest>) => T | Promise<T>) {
  return defineEventHandler(async (event) => {
    const { user } = await requireUserSession(event)
    const found = await db.user.findUnique({ where: { id: user.id }, select: { role: true } })
    if (found?.role !== 'ADMIN') throw fail(403, 'Acesso só para administradores')
    return handler(event)
  })
}

/** Erros conhecidos do Prisma viram respostas claras. */
export async function dbSafe<T>(run: Promise<T>): Promise<T> {
  try {
    return await run
  }
  catch (error) {
    const code = (error as { code?: string }).code
    if (code === 'P2002') throw fail(409, 'Esse endereço já está em uso. Escolha outro.')
    if (code === 'P2025') throw fail(404, 'Item não encontrado')
    throw error
  }
}

const hits = new Map<string, { count: number, until: number }>()
/** Limite simples por processo; com várias instâncias, troque por um armazenamento compartilhado. */
export function rateLimit(key: string, max: number, windowMs: number) {
  const now = Date.now()
  if (hits.size > 5000) for (const [k, v] of hits) if (v.until < now) hits.delete(k)
  const hit = hits.get(key)
  if (!hit || hit.until < now) return void hits.set(key, { count: 1, until: now + windowMs })
  if (++hit.count > max) throw fail(429, 'Muitas tentativas. Aguarde alguns minutos.')
}

import { z } from 'zod'

const schema = z.object({ email: z.string().trim().toLowerCase().max(160), password: z.string().min(1).max(200) })
let decoy: Promise<string> | undefined

export default defineEventHandler(async (event) => {
  const { email, password } = await readValid(event, schema)
  rateLimit(`login:${getRequestIP(event) ?? ''}:${email}`, 8, 10 * 60_000)
  const user = await db.user.findUnique({ where: { email } })
  // Compara sempre com algum hash, para o tempo de resposta não revelar quais e-mails existem.
  const hash = user?.passwordHash ?? await (decoy ??= hashPassword('senha-que-ninguem-usa'))
  const ok = await verifyPassword(hash, password)
  if (!user?.passwordHash || !ok) throw fail(401, 'E-mail ou senha incorretos')
  await setUserSession(event, { user: { id: user.id, name: user.name, email, picture: user.picture, role: user.role } })
  return { role: user.role }
})

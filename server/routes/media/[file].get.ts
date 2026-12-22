import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { join } from 'node:path'

export default defineEventHandler(async (event) => {
  const file = getRouterParam(event, 'file') ?? ''
  if (!FILE_NAME.test(file)) throw fail(404, 'Imagem não encontrada')
  const path = join(uploadDir(), file)
  const info = await stat(path).catch(() => null)
  if (!info) throw fail(404, 'Imagem não encontrada')
  setHeaders(event, {
    'Content-Type': MIME[file.split('.').pop()!]!,
    'Content-Length': info.size,
    'Cache-Control': 'public, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff',
  })
  return sendStream(event, createReadStream(path))
})

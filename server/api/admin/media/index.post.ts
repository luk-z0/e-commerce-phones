import { randomUUID } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

export default defineAdminHandler(async (event) => {
  if (Number(getHeader(event, 'content-length') ?? 0) > MAX_UPLOAD + 100_000) throw fail(413, 'A imagem passa de 8 MB. Reduza e envie de novo.')
  const part = (await readMultipartFormData(event))?.find(p => p.name === 'file' && p.filename)
  if (!part) throw fail(400, 'Nenhum arquivo recebido')
  if (part.data.length > MAX_UPLOAD) throw fail(413, 'A imagem passa de 8 MB. Reduza e envie de novo.')
  const kind = sniffImage(part.data)
  if (!kind) throw fail(415, 'Formato não aceito. Envie JPG, PNG, WebP ou AVIF.')
  const file = `${randomUUID()}.${kind.ext}`
  await mkdir(uploadDir(), { recursive: true })
  await writeFile(join(uploadDir(), file), part.data)
  setResponseStatus(event, 201)
  return toMedia(await db.media.create({ data: { file, name: part.filename!.slice(0, 200), mime: kind.mime, size: part.data.length } }))
})

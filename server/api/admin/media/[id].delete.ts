import { rm } from 'node:fs/promises'
import { join } from 'node:path'

/** Recusa apagar imagem em uso e diz onde ela aparece. */
export default defineAdminHandler(async (event) => {
  const media = await db.media.findUnique({ where: { id: idParam(event) } })
  if (!media) throw fail(404, 'Imagem não encontrada')
  const like = `%${media.file}%`
  const used = await db.$queryRaw<{ place: string }[]>`
    SELECT 'o celular ' || "name" AS place FROM "Product" WHERE "images"::text LIKE ${like} OR "look"::text LIKE ${like}
    UNION ALL SELECT 'uma seção da página inicial' FROM "Section" WHERE "content"::text LIKE ${like}
    UNION ALL SELECT 'o post ' || ("title"->>'pt') FROM "Post" WHERE "cover" LIKE ${like} OR "body"::text LIKE ${like}
    UNION ALL SELECT 'as configurações da loja' FROM "Setting" WHERE "content"::text LIKE ${like}`
  if (used.length) throw fail(409, `Imagem em uso: ${used.map(u => u.place).join(', ')}. Troque lá antes de apagar.`)
  await db.media.delete({ where: { id: media.id } })
  await rm(join(uploadDir(), media.file), { force: true })
  return { ok: true }
})

import { z } from 'zod'

export default defineAdminHandler(async (event) => {
  const data = await readValid(event, z.object({ alt: z.string().trim().max(300) }))
  return toMedia(await dbSafe(db.media.update({ where: { id: idParam(event) }, data })))
})

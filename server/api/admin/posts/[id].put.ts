export default defineAdminHandler(async (event) => {
  const id = idParam(event)
  const data = await readValid(event, postSchema)
  const current = await db.post.findUnique({ where: { id }, select: { publishedAt: true } })
  // Mantém a data da primeira publicação ao editar.
  const publishedAt = current?.publishedAt ?? (data.published ? new Date() : null)
  return toPost(await dbSafe(db.post.update({ where: { id }, data: { ...data, publishedAt } })))
})

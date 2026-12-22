export default defineAdminHandler(async (event) => {
  const data = await readValid(event, postSchema)
  setResponseStatus(event, 201)
  return toPost(await dbSafe(db.post.create({ data: { ...data, publishedAt: data.published ? new Date() : null } })))
})

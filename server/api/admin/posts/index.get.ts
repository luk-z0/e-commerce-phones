export default defineAdminHandler(async () =>
  (await db.post.findMany({ orderBy: { createdAt: 'desc' } })).map(toPost))

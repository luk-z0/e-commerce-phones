export default defineEventHandler(async () =>
  (await db.post.findMany({ where: { published: true }, orderBy: { publishedAt: 'desc' }, take: 60 }))
    .map(p => ({ ...toPost(p), body: { pt: '', en: '' } })))

export default defineEventHandler(async (event) => {
  const post = await db.post.findFirst({ where: { slug: getRouterParam(event, 'slug') ?? '', published: true } })
  if (!post) throw fail(404, 'Post não encontrado')
  return toPost(post)
})

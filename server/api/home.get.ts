export default defineEventHandler(async () => {
  const [sections, products, posts] = await Promise.all([
    db.section.findMany({ where: { visible: true }, orderBy: [{ position: 'asc' }, { id: 'asc' }] }),
    db.product.findMany({ where: { active: true }, orderBy: [{ position: 'asc' }, { id: 'asc' }] }),
    db.post.findMany({ where: { published: true }, orderBy: { publishedAt: 'desc' }, take: 9 }),
  ])
  return {
    sections: sections.map(toSection),
    products: products.map(toProduct),
    posts: posts.map(p => ({ ...toPost(p), body: { pt: '', en: '' } })),
  }
})

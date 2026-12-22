export default defineEventHandler(async (event) => {
  const product = await db.product.findFirst({ where: { slug: getRouterParam(event, 'slug') ?? '', active: true } })
  if (!product) throw fail(404, 'Celular não encontrado')
  return toProduct(product)
})

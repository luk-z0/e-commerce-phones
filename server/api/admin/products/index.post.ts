export default defineAdminHandler(async (event) => {
  const data = await readValid(event, productSchema)
  const position = await db.product.count()
  setResponseStatus(event, 201)
  return toProduct(await dbSafe(db.product.create({ data: { ...data, position } })))
})

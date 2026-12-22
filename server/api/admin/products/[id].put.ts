export default defineAdminHandler(async (event) => {
  const data = await readValid(event, productSchema)
  return toProduct(await dbSafe(db.product.update({ where: { id: idParam(event) }, data })))
})

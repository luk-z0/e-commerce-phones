export default defineAdminHandler(async (event) => {
  await dbSafe(db.product.delete({ where: { id: idParam(event) } }))
  return { ok: true }
})

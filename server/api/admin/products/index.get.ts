export default defineAdminHandler(async () =>
  (await db.product.findMany({ orderBy: [{ position: 'asc' }, { id: 'asc' }] })).map(toProduct))

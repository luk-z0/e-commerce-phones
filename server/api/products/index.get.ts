export default defineEventHandler(async () =>
  (await db.product.findMany({ where: { active: true }, orderBy: [{ position: 'asc' }, { id: 'asc' }] })).map(toProduct))

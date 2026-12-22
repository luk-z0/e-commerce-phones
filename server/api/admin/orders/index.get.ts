export default defineAdminHandler(async () =>
  (await db.order.findMany({ orderBy: { createdAt: 'desc' }, take: 500 })).map(toOrder))

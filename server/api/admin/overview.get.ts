export default defineAdminHandler(async () => {
  const [newOrders, lowStock, drafts, hidden] = await Promise.all([
    db.order.count({ where: { status: 'NEW' } }),
    db.product.findMany({ where: { active: true, stock: { lte: 3 } }, select: { id: true, name: true, stock: true }, orderBy: { stock: 'asc' }, take: 10 }),
    db.post.count({ where: { published: false } }),
    db.section.count({ where: { visible: false } }),
  ])
  return { newOrders, lowStock, drafts, hidden }
})

import { randomBytes } from 'node:crypto'

/** Registra o pedido. O preço vem do banco, nunca do navegador. */
export default defineEventHandler(async (event) => {
  rateLimit(`order:${getRequestIP(event) ?? ''}`, 10, 10 * 60_000)
  const input = await readValid(event, orderSchema)
  const { items, ...customer } = input
  return db.$transaction(async (tx) => {
    const rows = await tx.product.findMany({ where: { id: { in: items.map(i => i.productId) }, active: true } })
    const lines: OrderItem[] = []
    for (const item of items) {
      const row = rows.find(r => r.id === item.productId)
      if (!row) throw fail(409, 'Um dos celulares do carrinho não está mais à venda')
      const product = toProduct(row)
      const storage = product.storages.find(s => s.label === item.storage)
      if (product.storages.length && !storage) throw fail(409, `Escolha a capacidade do ${product.name}`)
      if (product.colors.length && !product.colors.some(c => c.name.pt === item.color)) throw fail(409, `Escolha a cor do ${product.name}`)
      // A baixa condicional evita vender a mesma unidade duas vezes.
      const { count } = await tx.product.updateMany({ where: { id: row.id, stock: { gte: item.qty } }, data: { stock: { decrement: item.qty } } })
      if (!count) throw fail(409, `Não há estoque suficiente do ${product.name}`)
      lines.push({ productId: row.id, name: product.name, storage: storage?.label ?? '', color: item.color, qty: item.qty, price: product.price + (storage?.extra ?? 0) })
    }
    const total = lines.reduce((sum, l) => sum + Math.round(l.price * 100) * l.qty, 0) / 100
    const order = await tx.order.create({ data: { ...customer, code: randomBytes(4).toString('hex').toUpperCase(), items: json(lines), total } })
    setResponseStatus(event, 201)
    return { code: order.code, total }
  })
})

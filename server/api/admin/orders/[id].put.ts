import { z } from 'zod'

const schema = z.object({ status: z.enum(['NEW', 'CONFIRMED', 'SHIPPED', 'DONE', 'CANCELED']) })

/** Cancelar devolve as unidades ao estoque; reabrir um cancelado tira de novo. */
export default defineAdminHandler(async (event) => {
  const id = idParam(event)
  const { status } = await readValid(event, schema)
  return db.$transaction(async (tx) => {
    const current = await tx.order.findUnique({ where: { id } })
    if (!current) throw fail(404, 'Pedido não encontrado')
    if (current.status === status) return toOrder(current)
    const { count } = await tx.order.updateMany({ where: { id, status: current.status }, data: { status } })
    if (!count) throw fail(409, 'O pedido foi alterado por outra pessoa. Atualize a página.')
    const items = current.items as unknown as OrderItem[]
    if (status === 'CANCELED') {
      for (const i of items) await tx.product.updateMany({ where: { id: i.productId }, data: { stock: { increment: i.qty } } })
    }
    else if (current.status === 'CANCELED') {
      for (const i of items) {
        const r = await tx.product.updateMany({ where: { id: i.productId, stock: { gte: i.qty } }, data: { stock: { decrement: i.qty } } })
        if (!r.count) throw fail(409, `Sem estoque do ${i.name} para reabrir o pedido`)
      }
    }
    return toOrder(await tx.order.findUniqueOrThrow({ where: { id } }))
  })
})

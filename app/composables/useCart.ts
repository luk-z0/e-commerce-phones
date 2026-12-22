export type CartLine = { productId: number, slug: string, name: string, image: string, color: string, colorLabel: L10n, storage: string, price: number, qty: number }

const KEY = 'carrinho'
export const useCart = () => {
  const lines = useState<CartLine[]>('cart', () => [])
  const same = (a: CartLine, b: CartLine) => a.productId === b.productId && a.color === b.color && a.storage === b.storage
  const save = () => { if (import.meta.client) localStorage.setItem(KEY, JSON.stringify(lines.value)) }
  return {
    lines,
    count: computed(() => lines.value.reduce((n, l) => n + l.qty, 0)),
    total: computed(() => lines.value.reduce((n, l) => n + Math.round(l.price * 100) * l.qty, 0) / 100),
    add(line: CartLine) {
      const found = lines.value.find(l => same(l, line))
      if (found) Object.assign(found, line, { qty: Math.min(10, found.qty + line.qty) })
      else lines.value.push(line)
      save()
    },
    setQty(line: CartLine, qty: number) { line.qty = Math.min(10, Math.max(1, qty || 1)); save() },
    remove(line: CartLine) { lines.value = lines.value.filter(l => l !== line); save() },
    clear() { lines.value = []; save() },
    load() {
      try {
        const saved = JSON.parse(localStorage.getItem(KEY) ?? '[]')
        if (Array.isArray(saved)) lines.value = saved
      }
      catch { localStorage.removeItem(KEY) }
    },
  }
}

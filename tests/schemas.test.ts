import { describe, expect, it } from 'vitest'
import { orderSchema, postSchema, sectionSchemas, settingsSchema } from '../shared/utils/schemas'
import { slugify } from '../shared/utils/tones'
import { fitEstimate } from '../app/composables/useFitText'
import { renderMarkdown } from '../app/utils/markdown'

const text = (pt: string) => ({ pt, en: '' })
const card = (link: string) => ({ title: text(''), cards: [{ icon: 'pi pi-star', title: text('Card'), text: text(''), image: '', link, tone: 'broto' }] })

describe('links', () => {
  it.each(['', '/smartphones', '#topo', 'https://exemplo.com', 'mailto:a@b.com'])('aceita %s', (link) => {
    expect(sectionSchemas.cards.safeParse(card(link)).success).toBe(true)
  })
  it.each(['javascript:alert(1)', ' JavaScript:alert(1)', '//outro.com', 'data:text/html,x'])('recusa %s', (link) => {
    expect(sectionSchemas.cards.safeParse(card(link)).success).toBe(false)
  })
})

describe('textos', () => {
  it('exige português e aceita inglês vazio', () => {
    const post = { slug: 'a', excerpt: text(''), body: text(''), cover: '', published: false }
    expect(postSchema.safeParse({ ...post, title: text('Oi') }).success).toBe(true)
    expect(postSchema.safeParse({ ...post, title: { pt: ' ', en: 'Hi' } }).success).toBe(false)
  })
  it('gera endereços sem acento', () => expect(slugify('Câmera à noite: 48 MP!')).toBe('camera-a-noite-48-mp'))
  it('não deixa passar HTML no Markdown', () => {
    const html = renderMarkdown('<script>x</script> [a](javascript:x) **b**')
    expect(html).not.toContain('<script>')
    expect(html).not.toContain('href="javascript')
    expect(html).toContain('<strong>b</strong>')
  })
  it('estima a largura do nome', () => expect(fitEstimate('S1')).toEqual({ '--letters': 4 }))
})

describe('pedido', () => {
  const order = { name: 'Ana Lima', email: 'ana@exemplo.com', phone: '11 99999-0000', address: 'Rua Um, 10', items: [{ productId: 1, qty: 1 }] }
  it('ignora preço enviado pelo navegador', () => {
    const parsed = orderSchema.parse({ ...order, items: [{ productId: 1, qty: 1, price: 0.01 }] })
    expect(parsed.items[0]).not.toHaveProperty('price')
  })
  it.each([0, -1, 1.5, 11])('recusa quantidade %s', (qty) => {
    expect(orderSchema.safeParse({ ...order, items: [{ productId: 1, qty }] }).success).toBe(false)
  })
})

it('configurações exigem nome da loja', () => {
  expect(settingsSchema.shape.name.safeParse('').success).toBe(false)
})

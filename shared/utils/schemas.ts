import { z } from 'zod'
import { TONES } from './tones'

/** Texto nos dois idiomas da loja. Sem inglês, a loja mostra o português. */
const l10n = z.object({ pt: z.string().max(20000).default(''), en: z.string().max(20000).default('') })
const requiredL10n = l10n.refine(v => v.pt.trim() !== '', 'Preencha o texto em português')
// Só caminhos internos e protocolos conhecidos: impede javascript: em links e imagens.
const link = z.string().trim().max(500).refine(
  v => v === '' || /^\/(?!\/)/.test(v) || /^#/.test(v) || /^(https?:\/\/|mailto:|tel:)/i.test(v),
  'Use um caminho como /smartphones ou um endereço que comece com https://',
)
const media = z.string().trim().max(500).refine(
  v => v === '' || /^\/(?!\/)/.test(v) || /^https:\/\//i.test(v),
  'Escolha uma imagem da biblioteca ou use um endereço https://',
)
const hex = z.string().regex(/^#[0-9a-f]{6}$/i, 'Cor inválida')
const tone = z.enum(TONES)
const slug = z.string().trim().min(1, 'Informe o endereço').max(120).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use só letras minúsculas, números e hífens')
const icon = z.string().regex(/^pi pi-[a-z0-9-]+$/, 'Escolha um ícone')

export const VIEWS = ['front', 'screen', 'camera', 'side', 'back'] as const

export const sectionSchemas = {
  hero: z.object({
    productIds: z.array(z.number().int()).min(1, 'Escolha pelo menos um celular').max(6),
    text: l10n,
    cta: requiredL10n,
  }),
  products: z.object({
    title: requiredL10n,
    text: l10n,
    mode: z.enum(['all', 'featured', 'manual']),
    productIds: z.array(z.number().int()).max(24),
    limit: z.number().int().min(1).max(24),
  }),
  showcase: z.object({
    productId: z.number().int().nullable(),
    tone,
    steps: z.array(z.object({ title: requiredL10n, text: l10n, view: z.enum(VIEWS) })).min(1, 'Adicione pelo menos uma etapa').max(6),
  }),
  cards: z.object({
    title: l10n,
    cards: z.array(z.object({ icon, title: requiredL10n, text: l10n, image: media, link, tone })).min(1, 'Adicione pelo menos um card').max(12),
  }),
  posts: z.object({ title: requiredL10n, limit: z.number().int().min(1).max(9) }),
  banner: z.object({ title: requiredL10n, text: l10n, image: media, alt: l10n, cta: l10n, link, tone }),
  faq: z.object({ title: requiredL10n, items: z.array(z.object({ q: requiredL10n, a: requiredL10n })).min(1, 'Adicione pelo menos uma pergunta').max(30) }),
  text: z.object({ title: l10n, body: requiredL10n }),
}

export const productSchema = z.object({
  slug,
  name: z.string().trim().min(1, 'Informe o nome').max(120),
  brand: z.string().trim().min(1, 'Informe a marca').max(60),
  price: z.number().min(0).max(99999999),
  oldPrice: z.number().min(0).max(99999999).nullable(),
  description: l10n,
  images: z.array(media.refine(v => v !== '', 'Imagem vazia')).max(12),
  storages: z.array(z.object({ label: z.string().trim().min(1, 'Informe a capacidade').max(40), extra: z.number().min(0).max(99999) })).max(8),
  colors: z.array(z.object({ name: requiredL10n, hex })).max(10),
  specs: z.array(z.object({ label: requiredL10n, value: requiredL10n })).max(30),
  look: z.object({
    body: hex,
    frame: hex,
    camera: z.enum(['triple', 'stack', 'bar', 'dual', 'single']),
    front: z.enum(['island', 'punch']),
    screen: media,
  }),
  tone,
  stock: z.number().int().min(0).max(999999),
  active: z.boolean(),
  featured: z.boolean(),
})

export const postSchema = z.object({
  slug, title: requiredL10n, excerpt: l10n, body: l10n, cover: media, published: z.boolean(),
})

const navLink = z.object({ label: requiredL10n, to: link.refine(v => v !== '', 'Informe o link') })
export const settingsSchema = z.object({
  name: z.string().trim().min(1, 'Informe o nome da loja').max(60),
  logo: media,
  seo: l10n,
  announcement: z.object({ visible: z.boolean(), text: l10n, link }),
  menu: z.array(navLink).max(8),
  footer: z.object({ text: l10n, links: z.array(navLink).max(12) }),
  contact: z.object({ email: z.string().trim().max(120), phone: z.string().trim().max(40), address: z.string().trim().max(200) }),
  social: z.array(z.object({ icon, label: z.string().trim().min(1, 'Informe o nome da rede').max(40), url: link })).max(8),
})

export const orderSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.email().max(160),
  phone: z.string().trim().min(8).max(30),
  address: z.string().trim().min(8).max(300),
  note: z.string().trim().max(500).default(''),
  items: z.array(z.object({
    productId: z.number().int(),
    storage: z.string().max(40).default(''),
    color: z.string().max(200).default(''),
    qty: z.number().int().min(1).max(10),
  })).min(1).max(20),
})

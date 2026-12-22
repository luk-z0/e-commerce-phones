// Conteúdo inicial da loja. Só preenche o que estiver vazio: rodar de novo não apaga suas edições.
import { randomBytes, scryptSync } from 'node:crypto'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient, type Prisma } from '../server/generated/prisma/client'
import { postSchema, productSchema, sectionSchemas, settingsSchema } from '../shared/utils/schemas'
import type { SectionType } from '../shared/types/store'

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) })
const t = (pt: string, en = '') => ({ pt, en })
const json = (v: unknown) => v as Prisma.InputJsonValue

/** Mesmo formato do hashPassword() de nuxt-auth-utils, que só existe dentro do servidor. */
function hashPassword(password: string) {
  const b64 = (b: Buffer) => b.toString('base64').replace(/=+$/, '')
  const salt = randomBytes(16)
  return `$scrypt$n=16384,r=8,p=1$${b64(salt)}$${b64(scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 }))}`
}

const products = [
  {
    slug: 'iphone-14-pro', name: 'iPhone 14 Pro', brand: 'Apple', price: 5999, oldPrice: 6799,
    description: t(
      'Tela de 6,1 polegadas sempre ativa, câmera principal de 48 MP e corpo de aço inoxidável com vidro fosco.',
      'A 6.1-inch always-on display, a 48 MP main camera and a stainless steel body with frosted glass.',
    ),
    images: ['/images/iphone-14-pro.jpg'],
    storages: [{ label: '128 GB', extra: 0 }, { label: '256 GB', extra: 600 }, { label: '512 GB', extra: 1500 }],
    colors: [
      { name: t('Roxo-profundo', 'Deep purple'), hex: '#594f63' },
      { name: t('Preto-espacial', 'Space black'), hex: '#3a3938' },
      { name: t('Dourado', 'Gold'), hex: '#ecdcb9' },
      { name: t('Prateado', 'Silver'), hex: '#eceeec' },
    ],
    specs: [
      { label: t('Tela', 'Display'), value: t('6,1 pol. OLED, 120 Hz', '6.1 in OLED, 120 Hz') },
      { label: t('Processador', 'Chip'), value: t('Apple A16 Bionic') },
      { label: t('Câmera principal', 'Main camera'), value: t('48 MP') },
      { label: t('Peso', 'Weight'), value: t('206 g') },
    ],
    look: { body: '#594f63', frame: '#8b8194', camera: 'triple', front: 'island', screen: '' },
    tone: 'broto', stock: 8, active: true, featured: true,
  },
  {
    slug: 'galaxy-s23', name: 'Galaxy S23', brand: 'Samsung', price: 3499, oldPrice: null,
    description: t(
      'Compacto e leve, com Snapdragon 8 Gen 2 e três câmeras traseiras, incluindo zoom óptico de 3x.',
      'Compact and light, with Snapdragon 8 Gen 2 and three rear cameras, including 3x optical zoom.',
    ),
    images: ['/images/galaxy-s23.jpg'],
    storages: [{ label: '128 GB', extra: 0 }, { label: '256 GB', extra: 400 }],
    colors: [
      { name: t('Menta', 'Mint'), hex: '#cfe3d8' },
      { name: t('Preto', 'Black'), hex: '#2b2d2f' },
      { name: t('Creme', 'Cream'), hex: '#efe8d8' },
      { name: t('Lavanda', 'Lavender'), hex: '#d9cfe0' },
    ],
    specs: [
      { label: t('Tela', 'Display'), value: t('6,1 pol. AMOLED, 120 Hz', '6.1 in AMOLED, 120 Hz') },
      { label: t('Processador', 'Chip'), value: t('Snapdragon 8 Gen 2') },
      { label: t('Câmera principal', 'Main camera'), value: t('50 MP') },
      { label: t('Bateria', 'Battery'), value: t('3.900 mAh', '3,900 mAh') },
      { label: t('Peso', 'Weight'), value: t('168 g') },
    ],
    look: { body: '#cfe3d8', frame: '#d5ddd8', camera: 'stack', front: 'punch', screen: '' },
    tone: 'mata', stock: 12, active: true, featured: true,
  },
  {
    slug: 'pixel-7', name: 'Pixel 7', brand: 'Google', price: 2999, oldPrice: null,
    description: t(
      'Android direto do Google, chip Tensor G2 e uma barra de câmeras de alumínio que atravessa o aparelho.',
      'Android straight from Google, the Tensor G2 chip and an aluminium camera bar that runs across the phone.',
    ),
    images: ['/images/pixel-7.jpg'],
    storages: [{ label: '128 GB', extra: 0 }, { label: '256 GB', extra: 450 }],
    colors: [
      { name: t('Neve', 'Snow'), hex: '#f2f3f0' },
      { name: t('Grafite', 'Obsidian'), hex: '#2f3133' },
      { name: t('Capim-limão', 'Lemongrass'), hex: '#dfe3ab' },
    ],
    specs: [
      { label: t('Tela', 'Display'), value: t('6,3 pol. OLED, 90 Hz', '6.3 in OLED, 90 Hz') },
      { label: t('Processador', 'Chip'), value: t('Google Tensor G2') },
      { label: t('Câmera principal', 'Main camera'), value: t('50 MP') },
      { label: t('Bateria', 'Battery'), value: t('4.355 mAh', '4,355 mAh') },
      { label: t('Peso', 'Weight'), value: t('197 g') },
    ],
    look: { body: '#f2f3f0', frame: '#b9bdbb', camera: 'bar', front: 'punch', screen: '' },
    tone: 'lima', stock: 6, active: true, featured: true,
  },
]

const sections = (ids: number[]): { type: SectionType, content: unknown }[] => [
  { type: 'hero', content: { productIds: ids, text: t('Gire o aparelho, troque a cor e veja de perto antes de comprar.', 'Spin the phone, switch its colour and look closely before you buy.'), cta: t('Ver celular', 'See phone') } },
  { type: 'products', content: { title: t('Escolha o seu', 'Pick yours'), text: t('Todos os modelos disponíveis agora na loja.', 'Every model in stock right now.'), mode: 'all', productIds: [], limit: 6 } },
  { type: 'showcase', content: { productId: ids[1] ?? ids[0] ?? null, tone: 'mata', steps: [
    { title: t('A tela ocupa quase tudo', 'Nearly all screen'), text: t('6,1 polegadas em um corpo que cabe em uma mão só, com imagem fluida a 120 Hz.', '6.1 inches in a body that fits one hand, with smooth 120 Hz motion.'), view: 'front' },
    { title: t('Três câmeras, cada uma com um papel', 'Three cameras, one job each'), text: t('Principal de 50 MP, ultra-angular para paisagens e zoom óptico de 3x para chegar perto.', 'A 50 MP main, an ultrawide for landscapes and 3x optical zoom to get close.'), view: 'camera' },
    { title: t('Fino e leve no bolso', 'Slim and light in your pocket'), text: t('São 168 gramas e 7,6 mm de espessura, com moldura de alumínio.', '168 grams and 7.6 mm thin, with an aluminium frame.'), view: 'side' },
  ] } },
  { type: 'cards', content: { title: t('Comprar aqui é simples', 'Buying here is simple'), cards: [
    { icon: 'pi pi-truck', title: t('Entrega combinada', 'Delivery on your terms'), text: t('Depois do pedido, combinamos com você o prazo e a forma de envio.', 'After you order, we agree the date and shipping method with you.'), image: '', link: '', tone: 'folha' },
    { icon: 'pi pi-comments', title: t('Fale com uma pessoa', 'Talk to a person'), text: t('Tire dúvidas sobre modelos antes de decidir.', 'Ask about any model before you decide.'), image: '', link: '', tone: 'lima' },
    { icon: 'pi pi-mobile', title: t('Veja em 3D', 'See it in 3D'), text: t('Todo celular da loja pode ser girado e visto por todos os lados.', 'Every phone in the store can be turned and seen from all sides.'), image: '', link: '/smartphones', tone: 'broto' },
  ] } },
  { type: 'posts', content: { title: t('Para escolher melhor', 'Choose better'), limit: 3 } },
  { type: 'faq', content: { title: t('Perguntas frequentes', 'Common questions'), items: [
    { q: t('Como faço um pedido?', 'How do I place an order?'), a: t('Coloque o celular no carrinho, preencha seus dados e envie. Você recebe um código e nós entramos em contato para combinar pagamento e entrega.', 'Add the phone to your cart, fill in your details and send it. You get a code and we contact you to arrange payment and delivery.') },
    { q: t('O modelo em 3D é igual ao aparelho?', 'Does the 3D model match the phone?'), a: t('Ele mostra proporção, cor e posição das câmeras. Para os detalhes reais, veja as fotos na página do celular.', 'It shows proportions, colour and camera position. For the real details, see the photos on the phone page.') },
  ] } },
]

const posts = [
  { slug: 'quanto-armazenamento-voce-precisa', title: t('Quanto armazenamento você precisa?', 'How much storage do you need?'),
    excerpt: t('128 GB resolvem para muita gente. Veja quando vale pagar por mais.', '128 GB is enough for many people. Here is when to pay for more.'),
    body: t('## 128 GB\n\nServe para quem usa redes sociais, guarda fotos na nuvem e ouve música por streaming.\n\n## 256 GB\n\nÉ a escolha mais tranquila para quem grava vídeos com frequência ou pretende ficar com o aparelho por muitos anos.\n\n## 512 GB\n\nFaz sentido para quem grava em 4K e guarda tudo no próprio celular.\n\n**Dica:** abra os ajustes do seu celular atual e veja quanto espaço você já usa. Escolha pelo menos o dobro.',
      '## 128 GB\n\nWorks if you use social apps, keep photos in the cloud and stream music.\n\n## 256 GB\n\nThe safer choice if you often record video or plan to keep the phone for years.\n\n## 512 GB\n\nMakes sense if you shoot in 4K and keep everything on the phone.\n\n**Tip:** check how much space your current phone uses, then pick at least twice that.'),
    cover: '/images/galaxy-s23.jpg', published: true },
  { slug: 'o-que-olhar-na-camera', title: t('O que olhar na câmera além dos megapixels', 'What to check in a camera besides megapixels'),
    excerpt: t('Tamanho do sensor, zoom óptico e estabilização dizem mais do que o número grande da ficha.', 'Sensor size, optical zoom and stabilisation say more than the big number.'),
    body: t('Megapixels contam só parte da história. Compare também:\n\n- **Zoom óptico:** aproxima sem perder qualidade. O zoom digital apenas recorta a imagem.\n- **Estabilização óptica:** ajuda em fotos noturnas e em vídeos andando.\n- **Ultra-angular:** útil para paisagens e lugares apertados.\n\nSe puder, compare fotos feitas à noite. É ali que as diferenças aparecem.',
      'Megapixels tell only part of the story. Also compare:\n\n- **Optical zoom:** gets closer without losing quality. Digital zoom just crops.\n- **Optical stabilisation:** helps at night and when filming on the move.\n- **Ultrawide:** useful for landscapes and tight spaces.\n\nIf you can, compare night photos. That is where differences show.'),
    cover: '/images/iphone-14-pro.jpg', published: true },
]

const settings = {
  name: 'Phone Store', logo: '',
  seo: t('Loja de celulares para ver em 3D, comparar e comprar.', 'A phone store where you can see models in 3D, compare and buy.'),
  announcement: { visible: false, text: t('Escreva aqui um aviso para os clientes', 'Write a notice for customers here'), link: '' },
  menu: [{ label: t('Celulares', 'Phones'), to: '/smartphones' }, { label: t('Blog', 'Blog'), to: '/blog' }],
  footer: { text: t('Celulares para ver por todos os lados antes de escolher.', 'Phones you can see from every side before choosing.'), links: [{ label: t('Celulares', 'Phones'), to: '/smartphones' }, { label: t('Blog', 'Blog'), to: '/blog' }, { label: t('Carrinho', 'Cart'), to: '/carrinho' }] },
  contact: { email: '', phone: '', address: '' }, social: [],
}

async function main() {
  if (!await db.product.count()) {
    for (const [position, p] of products.entries()) await db.product.create({ data: { ...productSchema.parse(p), position } })
    console.log('Celulares de exemplo criados.')
  }
  if (!await db.section.count()) {
    const ids = (await db.product.findMany({ where: { active: true }, orderBy: { position: 'asc' }, take: 3 })).map(p => p.id)
    for (const [position, s] of sections(ids).entries()) await db.section.create({ data: { type: s.type, position, content: json(sectionSchemas[s.type].parse(s.content)) } })
    console.log('Seções da página inicial criadas.')
  }
  if (!await db.post.count()) {
    for (const p of posts) await db.post.create({ data: { ...postSchema.parse(p), publishedAt: new Date() } })
    console.log('Posts de exemplo criados.')
  }
  if (!await db.setting.count()) await db.setting.create({ data: { id: 1, content: json(settingsSchema.parse(settings)) } })

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  const password = process.env.ADMIN_PASSWORD ?? ''
  if (!email) return console.log('Sem ADMIN_EMAIL no .env: nenhum admin criado.')
  if (await db.user.findUnique({ where: { email } })) return console.log(`${email} já existe; a senha não foi alterada.`)
  if (password.length < 10) throw new Error('ADMIN_PASSWORD precisa de pelo menos 10 caracteres.')
  const passwordHash = hashPassword(password)
  await db.user.create({ data: { email, name: 'Admin', passwordHash, role: 'ADMIN' } })
  console.log(`Admin ${email} criado.`)
}

await main().finally(() => db.$disconnect())

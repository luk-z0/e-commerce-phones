/** Tudo o que o layout precisa em qualquer página. */
export default defineEventHandler(async (event) => {
  const { clientId, clientSecret } = useRuntimeConfig(event).oauth.google
  const [settings, first, products] = await Promise.all([
    getSettings(),
    db.section.findFirst({ where: { visible: true }, orderBy: [{ position: 'asc' }, { id: 'asc' }] }),
    db.product.findMany({ where: { active: true }, select: { id: true, slug: true, tone: true } }),
  ])
  const tones: Record<string, Tone> = Object.fromEntries(products.map(p => [`/smartphones/${p.slug}`, p.tone as Tone]))
  if (first?.type === 'hero') {
    const ids = (first.content as unknown as SectionContent<'hero'>).productIds
    const lead = ids.map(id => products.find(p => p.id === id)).find(p => p)
    if (lead) tones['/'] = lead.tone as Tone
  }
  return { settings, tones, googleLogin: Boolean(clientId && clientSecret) }
})

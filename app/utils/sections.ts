/** Nome, ícone e conteúdo inicial de cada tipo de seção no painel. */
export const SECTION_TYPES: { [T in SectionType]: { label: string, icon: string, about: string, make: (products: Product[]) => SectionContent<T> } } = {
  hero: { label: 'Palco 3D', icon: 'pi pi-mobile', about: 'Celulares em 3D com o nome gigante atrás', make: p => ({ productIds: p.slice(0, 3).map(x => x.id), text: { pt: '', en: '' }, cta: { pt: 'Ver celular', en: 'See phone' } }) },
  products: { label: 'Vitrine', icon: 'pi pi-th-large', about: 'Cards dos celulares', make: () => ({ title: { pt: 'Celulares', en: 'Phones' }, text: { pt: '', en: '' }, mode: 'all', productIds: [], limit: 6 }) },
  showcase: { label: 'Detalhes em 3D', icon: 'pi pi-sync', about: 'O aparelho gira conforme a rolagem', make: p => ({ productId: p[0]?.id ?? null, tone: 'mata', steps: [{ title: { pt: 'Título da etapa', en: '' }, text: { pt: '', en: '' }, view: 'front' }] }) },
  cards: { label: 'Cards', icon: 'pi pi-clone', about: 'Blocos coloridos com ícone ou imagem', make: () => ({ title: { pt: '', en: '' }, cards: [{ icon: 'pi pi-star', title: { pt: 'Título do card', en: '' }, text: { pt: '', en: '' }, image: '', link: '', tone: 'folha' }] }) },
  banner: { label: 'Banner', icon: 'pi pi-image', about: 'Imagem com texto e botão', make: () => ({ title: { pt: 'Título do banner', en: '' }, text: { pt: '', en: '' }, image: '', alt: { pt: '', en: '' }, cta: { pt: '', en: '' }, link: '', tone: 'lima' }) },
  posts: { label: 'Posts', icon: 'pi pi-file-edit', about: 'Últimos posts do blog', make: () => ({ title: { pt: 'Do blog', en: 'From the blog' }, limit: 3 }) },
  faq: { label: 'Perguntas', icon: 'pi pi-question-circle', about: 'Perguntas que abrem e fecham', make: () => ({ title: { pt: 'Perguntas frequentes', en: 'Common questions' }, items: [{ q: { pt: 'Escreva a pergunta', en: '' }, a: { pt: 'Escreva a resposta', en: '' } }] }) },
  text: { label: 'Texto livre', icon: 'pi pi-align-left', about: 'Título e texto formatado', make: () => ({ title: { pt: '', en: '' }, body: { pt: 'Escreva aqui.', en: '' } }) },
}

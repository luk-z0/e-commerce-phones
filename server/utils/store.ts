import type { Prisma } from '../generated/prisma/client'
import type { Order as OrderRow, Post as PostRow, Product as ProductRow, Section as SectionRow, Media as MediaRow } from '../generated/prisma/client'

export const json = (value: unknown) => value as Prisma.InputJsonValue

export const toProduct = ({ createdAt, updatedAt, position, price, oldPrice, ...p }: ProductRow) => ({
  ...p, price: Number(price), oldPrice: oldPrice === null ? null : Number(oldPrice),
}) as unknown as Product

export const toSection = ({ id, type, visible, content }: SectionRow) => ({ id, type, visible, content }) as unknown as Section

export const toPost = ({ createdAt, updatedAt, publishedAt, ...p }: PostRow) => ({
  ...p, publishedAt: publishedAt?.toISOString() ?? null,
}) as unknown as Post

export const toOrder = ({ total, createdAt, ...o }: OrderRow) => ({
  ...o, total: Number(total), createdAt: createdAt.toISOString(),
}) as unknown as Order

export const toMedia = ({ file, createdAt, ...m }: MediaRow): MediaItem => ({ ...m, url: `/media/${file}`, createdAt: createdAt.toISOString() })

const EMPTY_SETTINGS: StoreSettings = {
  name: 'Phone Store', logo: '', seo: { pt: '', en: '' },
  announcement: { visible: false, text: { pt: '', en: '' }, link: '' },
  menu: [], footer: { text: { pt: '', en: '' }, links: [] },
  contact: { email: '', phone: '', address: '' }, social: [],
}

export async function getSettings(): Promise<StoreSettings> {
  const row = await db.setting.findUnique({ where: { id: 1 } })
  return row ? row.content as unknown as StoreSettings : EMPTY_SETTINGS
}

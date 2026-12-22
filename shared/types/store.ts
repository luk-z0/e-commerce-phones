import type { z } from 'zod'
import type { sectionSchemas, productSchema, postSchema, settingsSchema, orderSchema, VIEWS } from '../utils/schemas'

export type L10n = { pt: string, en: string }
export type View = (typeof VIEWS)[number]
export type SectionType = keyof typeof sectionSchemas
export type SectionContent<T extends SectionType = SectionType> = z.infer<(typeof sectionSchemas)[T]>
export type Section = { [T in SectionType]: { id: number, type: T, visible: boolean, content: SectionContent<T> } }[SectionType]
export type ProductInput = z.infer<typeof productSchema>
export type Product = ProductInput & { id: number }
export type PhoneLook = ProductInput['look']
export type PostInput = z.infer<typeof postSchema>
export type Post = PostInput & { id: number, publishedAt: string | null }
export type StoreSettings = z.infer<typeof settingsSchema>
export type OrderInput = z.infer<typeof orderSchema>
export type OrderItem = { productId: number, name: string, storage: string, color: string, qty: number, price: number }
export type OrderStatus = 'NEW' | 'CONFIRMED' | 'SHIPPED' | 'DONE' | 'CANCELED'
export type Order = Omit<OrderInput, 'items'> & { id: number, code: string, items: OrderItem[], total: number, status: OrderStatus, createdAt: string }
export type MediaItem = { id: number, url: string, name: string, alt: string, mime: string, size: number, createdAt: string }

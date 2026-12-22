import { resolve } from 'node:path'

export const MAX_UPLOAD = 8 * 1024 * 1024
export const uploadDir = () => resolve(useRuntimeConfig().uploadDir)

/** Identifica a imagem pelos primeiros bytes. SVG fica de fora porque pode conter scripts. */
export function sniffImage(b: Uint8Array): { ext: string, mime: string } | null {
  const text = (from: number, to: number) => String.fromCharCode(...b.subarray(from, to))
  if (b.length < 16) return null
  if (b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) return { ext: 'jpg', mime: 'image/jpeg' }
  if (b[0] === 0x89 && text(1, 4) === 'PNG') return { ext: 'png', mime: 'image/png' }
  if (text(0, 4) === 'RIFF' && text(8, 12) === 'WEBP') return { ext: 'webp', mime: 'image/webp' }
  if (text(4, 8) === 'ftyp' && /avi[fs]/.test(text(8, 12))) return { ext: 'avif', mime: 'image/avif' }
  return null
}

export const FILE_NAME = /^[0-9a-f-]{36}\.(jpg|png|webp|avif)$/
export const MIME: Record<string, string> = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', avif: 'image/avif' }

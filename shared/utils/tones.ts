/** Tons de verde que o admin pode aplicar. As cores ficam em app/assets/css/main.css (.tone-*). */
export const TONES = ['broto', 'folha', 'mata', 'lima', 'menta', 'branco'] as const
export type Tone = (typeof TONES)[number]
export const TONE_LABELS: Record<Tone, string> = {
  broto: 'Broto', folha: 'Folha', mata: 'Mata', lima: 'Lima', menta: 'Menta', branco: 'Branco',
}

export const slugify = (text: string) =>
  text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

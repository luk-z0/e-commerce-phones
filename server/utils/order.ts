import { z } from 'zod'

/** Corpo { ids: [...] } com a nova ordem completa. */
export const reorderSchema = z.object({ ids: z.array(z.number().int()).max(500) })

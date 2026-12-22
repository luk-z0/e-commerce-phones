export type FieldIssue = { path: string, message: string }

/** Extrai a mensagem e os campos com problema de um erro de $fetch. */
export function readError(error: unknown): { message: string, issues: FieldIssue[] } {
  const body = (error as { data?: { message?: string, data?: unknown } })?.data
  return { message: body?.message ?? '', issues: Array.isArray(body?.data) ? body.data as FieldIssue[] : [] }
}

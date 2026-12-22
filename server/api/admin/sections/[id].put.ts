import { z } from 'zod'

const schema = z.object({ visible: z.boolean(), content: z.unknown() })

export default defineAdminHandler(async (event) => {
  const id = idParam(event)
  const { visible, content } = await readValid(event, schema)
  const current = await db.section.findUnique({ where: { id } })
  if (!current) throw fail(404, 'Seção não encontrada')
  const valid = validate(sectionSchemas[current.type as SectionType], content)
  return toSection(await db.section.update({ where: { id }, data: { visible, content: json(valid) } }))
})

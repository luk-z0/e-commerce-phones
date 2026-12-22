import { z } from 'zod'

const schema = z.object({ type: z.enum(Object.keys(sectionSchemas) as [SectionType, ...SectionType[]]), visible: z.boolean(), content: z.unknown() })

export default defineAdminHandler(async (event) => {
  const { type, visible, content } = await readValid(event, schema)
  const valid = validate(sectionSchemas[type], content)
  const position = await db.section.count()
  setResponseStatus(event, 201)
  return toSection(await db.section.create({ data: { type, visible, position, content: json(valid) } }))
})

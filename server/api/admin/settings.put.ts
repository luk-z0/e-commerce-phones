export default defineAdminHandler(async (event) => {
  const content = await readValid(event, settingsSchema)
  await db.setting.upsert({ where: { id: 1 }, update: { content: json(content) }, create: { id: 1, content: json(content) } })
  return content
})

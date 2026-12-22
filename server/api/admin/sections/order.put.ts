export default defineAdminHandler(async (event) => {
  const { ids } = await readValid(event, reorderSchema)
  await dbSafe(db.$transaction(ids.map((id, position) => db.section.update({ where: { id }, data: { position } }))))
  return { ok: true }
})

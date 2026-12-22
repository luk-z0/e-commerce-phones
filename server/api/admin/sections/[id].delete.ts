export default defineAdminHandler(async (event) => {
  await dbSafe(db.section.delete({ where: { id: idParam(event) } }))
  return { ok: true }
})

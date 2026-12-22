export default defineAdminHandler(async (event) => {
  await dbSafe(db.post.delete({ where: { id: idParam(event) } }))
  return { ok: true }
})

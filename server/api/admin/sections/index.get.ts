export default defineAdminHandler(async () =>
  (await db.section.findMany({ orderBy: [{ position: 'asc' }, { id: 'asc' }] })).map(toSection))

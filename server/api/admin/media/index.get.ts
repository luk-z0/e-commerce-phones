export default defineAdminHandler(async () => (await db.media.findMany({ orderBy: { id: 'desc' } })).map(toMedia))

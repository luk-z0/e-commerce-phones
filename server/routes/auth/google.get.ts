import type { H3Event } from 'h3'

export default defineOAuthGoogleEventHandler({
  async onSuccess(request, { user }) {
    const event = request as unknown as H3Event
    if (!user.email || !user.email_verified) return sendRedirect(event, '/login?erro=google')
    const email = String(user.email).toLowerCase()
    const admins = useRuntimeConfig(event).adminEmails.split(',').map(e => e.trim().toLowerCase()).filter(Boolean)
    const profile = { name: String(user.name ?? email), picture: user.picture ? String(user.picture) : null }
    const saved = await db.user.upsert({
      where: { email },
      // Quem está em NUXT_ADMIN_EMAILS vira admin; quem já é admin continua sendo.
      update: { ...profile, ...(admins.includes(email) && { role: 'ADMIN' as const }) },
      create: { email, ...profile, role: admins.includes(email) ? 'ADMIN' : 'CUSTOMER' },
    })
    await setUserSession(event, { user: { id: saved.id, name: saved.name, email, picture: saved.picture, role: saved.role } })
    return sendRedirect(event, saved.role === 'ADMIN' ? '/admin' : '/')
  },
  onError(request) {
    return sendRedirect(request as unknown as H3Event, '/login?erro=google')
  },
})

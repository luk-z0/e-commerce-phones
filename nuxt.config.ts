import { Verde } from './app/theme'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: false },
  modules: ['@primevue/nuxt-module', '@nuxtjs/i18n', 'nuxt-auth-utils'],
  components: [{ path: '~/components', pathPrefix: false }],
  css: [
    '@fontsource-variable/anybody/standard.css',
    '@fontsource-variable/onest/index.css',
    'primeicons/primeicons.css',
    '~/assets/css/main.css',
  ],
  app: {
    head: {
      meta: [{ name: 'viewport', content: 'width=device-width, initial-scale=1' }],
      link: [{ rel: 'icon', href: '/favicon.ico' }],
    },
  },
  primevue: {
    options: {
      ripple: false,
      theme: { preset: Verde, options: { darkModeSelector: '.sem-modo-escuro' } },
    },
  },
  i18n: {
    strategy: 'no_prefix',
    defaultLocale: 'pt-BR',
    langDir: 'locales',
    locales: [
      { code: 'pt-BR', language: 'pt-BR', name: 'Português', file: 'pt-BR.json' },
      { code: 'en', language: 'en-US', name: 'English', file: 'en-US.json' },
    ],
    detectBrowserLanguage: { useCookie: true, cookieKey: 'idioma', redirectOn: 'root' },
  },
  runtimeConfig: {
    // Sobrescritos em runtime por NUXT_ADMIN_EMAILS e NUXT_UPLOAD_DIR.
    adminEmails: '',
    uploadDir: './.data/uploads',
    oauth: { google: { clientId: '', clientSecret: '' } },
  },
  routeRules: {
    '/admin/**': { ssr: false },
  },
  typescript: { strict: true },
})

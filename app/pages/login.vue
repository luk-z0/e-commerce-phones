<script setup lang="ts">
definePageMeta({ layout: false })
const { t } = useI18n()
const { store, googleLogin } = await useStore()
const { fetch: refresh } = useUserSession()
const route = useRoute()
useSeoMeta({ title: () => t('login.title'), robots: 'noindex' })
const email = ref('')
const password = ref('')
const busy = ref(false)
const problem = ref(route.query.erro === 'google' ? t('login.googleFailed') : '')

async function enter() {
  busy.value = true
  problem.value = ''
  try {
    const { role } = await $fetch('/api/auth/login', { method: 'POST', body: { email: email.value, password: password.value } })
    await refresh()
    await navigateTo(role === 'ADMIN' ? '/admin' : '/')
  }
  catch (e) {
    const status = (e as { statusCode?: number }).statusCode
    problem.value = t(status === 429 ? 'login.wait' : status === 401 || status === 422 ? 'login.wrong' : 'login.failed')
  }
  finally { busy.value = false }
}
</script>

<template>
  <main class="login tone-broto">
    <NuxtLink to="/" class="display brand">{{ store.name }}</NuxtLink>
    <div class="box tone-branco">
      <h1 class="display">{{ $t('login.title') }}</h1>
      <a v-if="googleLogin" class="btn line" href="/auth/google"><i class="pi pi-google" aria-hidden="true" />{{ $t('login.google') }}</a>
      <form @submit.prevent="enter">
        <label for="email">{{ $t('login.email') }}</label>
        <InputText id="email" v-model="email" type="email" autocomplete="username" required fluid />
        <label for="password">{{ $t('login.password') }}</label>
        <Password input-id="password" v-model="password" :feedback="false" toggle-mask fluid :input-props="{ autocomplete: 'current-password', required: true }" />
        <p v-if="problem" role="alert">{{ problem }}</p>
        <button class="btn" :disabled="busy">{{ $t('login.enter') }}</button>
      </form>
    </div>
  </main>
</template>

<style scoped>
.login { min-height: 100svh; display: grid; grid-template-rows: auto 1fr; justify-items: center; align-items: center; padding: 1.5rem var(--gutter) 6rem; }
.brand { justify-self: start; font-size: 1.5rem; font-stretch: 125%; text-decoration: none; }
.box { width: min(100%, 27rem); display: grid; gap: 1.5rem; padding: clamp(1.5rem, 4vw, 2.75rem); border-radius: 28px; }
h1 { font-size: 2.75rem; }
form { display: grid; gap: .5rem; }
label { font-weight: 600; margin-top: .5rem; }
form .btn { margin-top: 1rem; }
form p { color: #a11c1c; font-weight: 550; }
</style>

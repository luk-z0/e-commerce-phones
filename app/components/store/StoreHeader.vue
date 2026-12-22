<script setup lang="ts">
const { store, pageTone } = await useStore()
const tr = useTr()
const { locale, setLocale } = useI18n()
const { user, loggedIn, clear } = useUserSession()
const { count } = useCart()
const route = useRoute()
const stageTone = useHeaderTone()
const tone = computed(() => stageTone.value ?? pageTone(route.path))
const open = ref(false)
const scrolled = ref(false)
const onScroll = () => { scrolled.value = window.scrollY > 40 }

onMounted(() => { onScroll(); window.addEventListener('scroll', onScroll, { passive: true }) })
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
watch(() => route.fullPath, () => { open.value = false })

async function logout() {
  await clear()
  await navigateTo('/')
}
</script>

<template>
  <component
    :is="store.announcement.link ? 'a' : 'p'"
    v-if="store.announcement.visible && tr(store.announcement.text)"
    :href="store.announcement.link || undefined"
    class="notice tone-mata"
  >{{ tr(store.announcement.text) }}</component>
  <header class="header" :class="`tone-${scrolled || open ? 'branco' : tone}`">
    <div class="wrap bar">
      <NuxtLink to="/" class="brand display">
        <img v-if="store.logo" :src="store.logo" :alt="store.name">
        <template v-else>{{ store.name }}</template>
      </NuxtLink>

      <nav id="menu" class="menu" :class="{ open }" :aria-label="$t('nav.label')">
        <NuxtLink v-for="item in store.menu" :key="item.to + item.label.pt" :to="item.to">{{ tr(item.label) }}</NuxtLink>
        <NuxtLink v-if="user?.role === 'ADMIN'" to="/admin">{{ $t('nav.admin') }}</NuxtLink>
        <button v-if="loggedIn" type="button" @click="logout">{{ $t('nav.logout') }}</button>
      </nav>

      <div class="tools">
        <button type="button" class="lang" :aria-label="$t('nav.switchLanguage')" @click="setLocale(locale === 'en' ? 'pt-BR' : 'en')">
          <i class="pi pi-globe" aria-hidden="true" />{{ locale === 'en' ? 'PT' : 'EN' }}
        </button>
        <NuxtLink v-if="!loggedIn" to="/login" class="tool" :aria-label="$t('nav.login')"><i class="pi pi-user" aria-hidden="true" /></NuxtLink>
        <NuxtLink to="/carrinho" class="tool" :aria-label="$t('nav.cart', { n: count })">
          <i class="pi pi-shopping-bag" aria-hidden="true" /><span v-if="count" class="count">{{ count }}</span>
        </NuxtLink>
        <button type="button" class="tool burger" :aria-expanded="open" aria-controls="menu" :aria-label="$t('nav.menu')" @click="open = !open">
          <i class="pi" :class="open ? 'pi-times' : 'pi-bars'" aria-hidden="true" />
        </button>
      </div>
    </div>
  </header>
</template>

<style scoped>
.notice { display: block; padding: .6rem var(--gutter); text-align: center; font-size: .95rem; }
.header { position: sticky; top: 0; z-index: 40; transition: background-color .5s, color .5s; }
.bar { display: flex; align-items: center; gap: 2rem; min-height: 4.75rem; }
.brand { font-size: 1.5rem; font-stretch: 125%; text-decoration: none; margin-right: auto; white-space: nowrap; }
.brand img { height: 2.25rem; width: auto; }
.menu { display: flex; gap: 1.75rem; }
.menu a, .menu button { padding: .5rem 0; background: none; border: 0; color: inherit; font-weight: 550; text-decoration: none; cursor: pointer; }
.menu a:hover, .menu button:hover, .menu .router-link-active { text-decoration: underline; text-decoration-thickness: 3px; text-underline-offset: 6px; }
.tools { display: flex; align-items: center; gap: .25rem; }
.tool, .lang { position: relative; display: inline-flex; align-items: center; justify-content: center; gap: .4rem; min-width: 2.75rem; height: 2.75rem; border: 0; background: none; color: inherit; font-weight: 600; font-size: .95rem; text-decoration: none; cursor: pointer; border-radius: 999px; }
.tool:hover, .lang:hover { background: var(--soft); }
.lang { padding-inline: .8rem; }
.pi { font-size: 1.2rem; }
.lang .pi { font-size: 1rem; }
.count { position: absolute; top: .1rem; right: .05rem; min-width: 1.2rem; height: 1.2rem; padding-inline: .3rem; border-radius: 999px; background: var(--btn); color: var(--btn-ink); font-size: .75rem; line-height: 1.2rem; text-align: center; }
.burger { display: none; }
@media (max-width: 800px) {
  .bar { gap: .5rem; min-height: 4rem; }
  .brand { font-size: 1.05rem; }
  .burger { display: inline-flex; }
  .menu { display: none; position: absolute; inset: 100% 0 auto; flex-direction: column; gap: 0; padding: .5rem var(--gutter) 1.5rem; background: var(--bg); }
  .menu.open { display: flex; }
  .menu a, .menu button { padding: .8rem 0; font-size: 1.25rem; text-align: left; }
}
</style>

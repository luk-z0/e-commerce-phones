<script setup lang="ts">
const { store } = await useStore()
const { user, clear } = useUserSession()
const { data } = await useFetch('/api/admin/overview', { key: 'overview' })
const nav = computed(() => [
  { to: '/admin', label: 'Página inicial', icon: 'pi pi-objects-column' },
  { to: '/admin/celulares', label: 'Celulares', icon: 'pi pi-mobile', badge: data.value?.lowStock.length, hint: 'com estoque baixo' },
  { to: '/admin/posts', label: 'Posts', icon: 'pi pi-file-edit' },
  { to: '/admin/imagens', label: 'Imagens', icon: 'pi pi-images' },
  { to: '/admin/pedidos', label: 'Pedidos', icon: 'pi pi-inbox', badge: data.value?.newOrders, hint: 'novos' },
  { to: '/admin/configuracoes', label: 'Loja e menus', icon: 'pi pi-cog' },
])
useHead({ meta: [{ name: 'robots', content: 'noindex' }] })
async function logout() {
  await clear()
  await navigateTo('/login')
}
</script>

<template>
  <div class="admin">
    <aside class="tone-mata">
      <NuxtLink to="/admin" class="display brand">{{ store.name }}</NuxtLink>
      <nav aria-label="Painel">
        <NuxtLink v-for="n in nav" :key="n.to" :to="n.to" :class="{ on: n.to === '/admin' ? $route.path === n.to : $route.path.startsWith(n.to) }">
          <i :class="n.icon" aria-hidden="true" /><span>{{ n.label }}</span>
          <b v-if="n.badge">{{ n.badge }}<span class="sr-only"> {{ n.hint }}</span></b>
        </NuxtLink>
      </nav>
      <div class="end">
        <a href="/" target="_blank"><i class="pi pi-external-link" aria-hidden="true" /><span>Abrir a loja</span></a>
        <button type="button" @click="logout"><i class="pi pi-sign-out" aria-hidden="true" /><span>Sair</span></button>
        <small>{{ user?.email }}</small>
      </div>
    </aside>
    <main><slot /></main>
  </div>
</template>

<style scoped>
.admin { display: grid; grid-template-columns: 15rem minmax(0, 1fr); min-height: 100vh; background: #f5faf7; font-size: 1rem; }
aside { position: sticky; top: 0; height: 100vh; display: flex; flex-direction: column; gap: 1.75rem; padding: 1.5rem .9rem; overflow-y: auto; }
.brand { padding-inline: .8rem; font-size: 1.3rem; font-stretch: 120%; text-decoration: none; }
nav, .end { display: grid; gap: .2rem; }
.end { margin-top: auto; }
aside :is(nav a, .end a, .end button) { display: flex; align-items: center; gap: .8rem; min-height: 2.75rem; padding: .4rem .8rem; border: 0; border-radius: 12px; background: none; color: inherit; text-decoration: none; font-weight: 550; text-align: left; cursor: pointer; }
aside :is(nav a, .end a, .end button):hover { background: var(--soft); }
nav a.on { background: var(--broto); color: var(--tinta); }
b { margin-left: auto; min-width: 1.5rem; padding: 0 .4rem; border-radius: 99px; background: var(--lima); color: var(--tinta); font-size: .85rem; line-height: 1.5rem; text-align: center; }
small { padding: .5rem .8rem 0; opacity: .8; overflow-wrap: anywhere; }
main { min-width: 0; padding: 1.75rem clamp(1rem, 2.5vw, 2.25rem) 4rem; }
@media (max-width: 900px) {
  .admin { grid-template-columns: 1fr; }
  aside { position: static; height: auto; gap: .75rem; padding: .75rem; }
  nav { display: flex; overflow-x: auto; }
  nav a { flex: none; }
  .end { margin: 0; display: flex; flex-wrap: wrap; align-items: center; }
  small { display: none; }
}
</style>

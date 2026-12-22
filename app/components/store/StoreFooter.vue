<script setup lang="ts">
const { store } = await useStore()
const tr = useTr()
const year = new Date().getFullYear()
</script>

<template>
  <footer class="tone-mata">
    <div class="wrap grid">
      <p class="display name">{{ store.name }}</p>
      <p class="lead">{{ tr(store.footer.text) }}</p>
      <ul v-if="store.footer.links.length">
        <li v-for="l in store.footer.links" :key="l.to + l.label.pt"><NuxtLink :to="l.to">{{ tr(l.label) }}</NuxtLink></li>
      </ul>
      <address v-if="store.contact.email || store.contact.phone || store.contact.address">
        <a v-if="store.contact.email" :href="`mailto:${store.contact.email}`">{{ store.contact.email }}</a>
        <a v-if="store.contact.phone" :href="`tel:${store.contact.phone.replace(/[^+\d]/g, '')}`">{{ store.contact.phone }}</a>
        <span v-if="store.contact.address">{{ store.contact.address }}</span>
      </address>
      <ul v-if="store.social.length" class="social">
        <li v-for="s in store.social" :key="s.url"><a :href="s.url" :aria-label="s.label" rel="noopener"><i :class="s.icon" aria-hidden="true" /></a></li>
      </ul>
      <p class="legal">© {{ year }} {{ store.name }}</p>
    </div>
  </footer>
</template>

<style scoped>
.grid { display: grid; grid-template-columns: 1.4fr 1fr 1fr; gap: 2rem 3rem; padding-block: clamp(3rem, 7vw, 6rem) 2rem; }
.name { grid-column: 1 / -1; font-size: clamp(3rem, 13vw, 13rem); font-stretch: 130%; color: var(--broto); line-height: .85; }
a { text-decoration: none; }
a:hover { text-decoration: underline; text-underline-offset: 4px; }
li a { display: inline-block; padding-block: .25rem; }
address { display: grid; gap: .5rem; font-style: normal; align-content: start; }
.social { display: flex; gap: 1rem; }
.social .pi { font-size: 1.4rem; }
.legal { grid-column: 1 / -1; margin-top: 1rem; font-size: .9rem; }
@media (max-width: 800px) { .grid { grid-template-columns: 1fr; } }
</style>

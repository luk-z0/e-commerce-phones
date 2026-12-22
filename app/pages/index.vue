<script setup lang="ts">
const route = useRoute()
const { t } = useI18n()
const { data } = await useFetch('/api/home', { key: 'home' })
const sections = ref<Section[]>(data.value?.sections ?? [])

// Prévia do painel: recebe o rascunho da seção sem salvar. Só aceita mensagens do próprio site.
if (import.meta.client && route.query.previa) {
  const receive = (e: MessageEvent) => {
    if (e.origin !== location.origin || e.source !== window.parent || e.data?.type !== 'previa') return
    sections.value = e.data.sections as Section[]
    const id = e.data.focus
    if (id != null) nextTick(() => {
      // scrollIntoView também rolaria a página do painel, em volta do iframe.
      const el = document.getElementById(`s${id}`)
      if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 76)
    })
  }
  onMounted(() => { window.addEventListener('message', receive); window.parent.postMessage({ type: 'previa-pronta' }, location.origin) })
  onBeforeUnmount(() => window.removeEventListener('message', receive))
}
</script>

<template>
  <div>
    <HomeSections v-if="data && sections.length" :sections="sections" :products="data.products" :posts="data.posts" />
    <section v-else class="wrap block">
      <h1 class="display title">{{ t('home.empty') }}</h1>
    </section>
  </div>
</template>

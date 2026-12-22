<script setup lang="ts">
const props = defineProps<{ content: SectionContent<'products'>, products: Product[] }>()
const tr = useTr()
const list = computed(() => {
  const { mode, productIds, limit } = props.content
  const found = mode === 'manual'
    ? productIds.map(id => props.products.find(p => p.id === id)).filter(p => !!p)
    : props.products.filter(p => mode === 'all' || p.featured)
  return found.slice(0, limit)
})
</script>

<template>
  <section v-if="list.length" class="wrap block">
    <header>
      <h2 class="display title">{{ tr(content.title) }}</h2>
      <p v-if="tr(content.text)" class="lead">{{ tr(content.text) }}</p>
    </header>
    <ul class="grid">
      <li v-for="p in list" :key="p.id"><ProductCard :product="p" /></li>
    </ul>
  </section>
</template>

<style scoped>
header { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: end; gap: 1rem 3rem; margin-bottom: clamp(2rem, 4vw, 3.5rem); }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 21rem), 1fr)); gap: 1.25rem; }
</style>

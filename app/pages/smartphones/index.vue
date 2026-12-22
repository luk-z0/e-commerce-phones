<script setup lang="ts">
const { t } = useI18n()
useSeoMeta({ title: () => t('catalog.title') })
const { data: products } = await useFetch('/api/products', { key: 'products' })
const brand = ref('')
const sort = ref<'default' | 'low' | 'high'>('default')
const brands = computed(() => [...new Set(products.value?.map(p => p.brand))].sort())
const list = computed(() => {
  const found = (products.value ?? []).filter(p => !brand.value || p.brand === brand.value)
  if (sort.value === 'default') return found
  return found.sort((a, b) => sort.value === 'low' ? a.price - b.price : b.price - a.price)
})
const sorts = computed(() => [
  { label: t('catalog.sortDefault'), value: 'default' },
  { label: t('catalog.sortLow'), value: 'low' },
  { label: t('catalog.sortHigh'), value: 'high' },
])
</script>

<template>
  <section class="wrap page">
    <h1 class="display title">{{ $t('catalog.title') }}</h1>
    <div class="filters">
      <div role="group" :aria-label="$t('catalog.brand')" class="brands">
        <button type="button" :aria-pressed="!brand" @click="brand = ''">{{ $t('catalog.all') }}</button>
        <button v-for="b in brands" :key="b" type="button" :aria-pressed="brand === b" @click="brand = b">{{ b }}</button>
      </div>
      <Select v-model="sort" :options="sorts" option-label="label" option-value="value" :aria-label="$t('catalog.sort')" />
    </div>
    <ul v-if="list.length" class="grid">
      <li v-for="p in list" :key="p.id"><ProductCard :product="p" /></li>
    </ul>
    <p v-else class="lead">{{ $t('catalog.empty') }}</p>
  </section>
</template>

<style scoped>
.page { padding-block: clamp(2rem, 5vw, 4rem) var(--space); }
.filters { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 1rem; margin-block: 2rem; }
.brands { display: flex; flex-wrap: wrap; gap: .5rem; }
.brands button { min-height: 2.75rem; padding: .4rem 1.2rem; border: 0; border-radius: 999px; background: var(--menta); color: var(--tinta); font-weight: 600; cursor: pointer; }
.brands button:hover { background: var(--broto); }
.brands button[aria-pressed='true'] { background: var(--mata); color: #fff; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 21rem), 1fr)); gap: 1.25rem; }
</style>

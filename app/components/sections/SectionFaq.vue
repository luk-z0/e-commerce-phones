<script setup lang="ts">
defineProps<{ content: SectionContent<'faq'> }>()
const tr = useTr()
</script>

<template>
  <section class="tone-menta">
    <div class="wrap block cols">
      <h2 class="display title">{{ tr(content.title) }}</h2>
      <div>
        <details v-for="(item, i) in content.items" :key="i">
          <summary>{{ tr(item.q) }}<i class="pi pi-plus" aria-hidden="true" /></summary>
          <p>{{ tr(item.a) }}</p>
        </details>
      </div>
    </div>
  </section>
</template>

<style scoped>
.cols { display: grid; grid-template-columns: 1fr 1.4fr; gap: 2rem 4rem; }
.title { font-size: clamp(2.25rem, 4.4vw, 4rem); }
details { border-bottom: 2px solid var(--soft); }
summary { display: flex; justify-content: space-between; align-items: center; gap: 1rem; padding-block: 1.25rem; font-size: 1.25rem; font-weight: 600; cursor: pointer; list-style: none; }
summary::-webkit-details-marker { display: none; }
.pi { transition: transform .2s; }
details[open] .pi { transform: rotate(45deg); }
p { padding-bottom: 1.5rem; max-width: 62ch; }
@media (max-width: 800px) { .cols { grid-template-columns: 1fr; } }
</style>

<script setup lang="ts">
defineProps<{ content: SectionContent<'banner'> }>()
const tr = useTr()
</script>

<template>
  <section class="banner" :class="[`tone-${content.tone}`, { solo: !content.image }]">
    <div class="copy">
      <h2 class="display title">{{ tr(content.title) }}</h2>
      <p v-if="tr(content.text)" class="lead">{{ tr(content.text) }}</p>
      <NuxtLink v-if="content.link && tr(content.cta)" class="btn" :to="content.link">{{ tr(content.cta) }}</NuxtLink>
    </div>
    <img v-if="content.image" :src="content.image" :alt="tr(content.alt)" loading="lazy">
  </section>
</template>

<style scoped>
.banner { display: grid; grid-template-columns: 1fr 1fr; min-height: 34rem; }
.solo { grid-template-columns: 1fr; min-height: 0; }
.copy { display: grid; align-content: center; justify-items: start; gap: 1.5rem; padding: clamp(3rem, 7vw, 7rem) var(--gutter); }
img { width: 100%; height: 100%; object-fit: cover; }
@media (max-width: 800px) { .banner { grid-template-columns: 1fr; } img { aspect-ratio: 4 / 3; } }
</style>

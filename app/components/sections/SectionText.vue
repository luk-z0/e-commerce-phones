<script setup lang="ts">
defineProps<{ content: SectionContent<'text'> }>()
const tr = useTr()
</script>

<template>
  <section class="wrap block">
    <h2 v-if="tr(content.title)" class="display title">{{ tr(content.title) }}</h2>
    <!-- eslint-disable-next-line vue/no-v-html -- renderMarkdown não aceita HTML -->
    <div class="prose" v-html="renderMarkdown(tr(content.body))" />
  </section>
</template>

<style scoped>
.title { margin-bottom: 2rem; }
</style>

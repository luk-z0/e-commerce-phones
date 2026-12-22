<script setup lang="ts">
defineProps<{ label: string, path?: string }>()
const model = defineModel<Tone>({ required: true })
</script>

<template>
  <AdminField :label="label" :path="path">
    <div class="tones" role="group" :aria-label="label">
      <button v-for="t in toneOptions" :key="t.value" type="button" :class="`tone-${t.value}`" :aria-pressed="model === t.value" @click="model = t.value">{{ t.label }}</button>
    </div>
  </AdminField>
</template>

<style scoped>
.tones { display: grid; grid-template-columns: repeat(3, 1fr); gap: .4rem; }
button { min-height: 2.6rem; border: 1px solid #bcd0c5; border-radius: 10px; font-size: .9rem; font-weight: 600; cursor: pointer; }
button[aria-pressed='true'] { outline: 3px solid var(--folha); outline-offset: 2px; }
</style>

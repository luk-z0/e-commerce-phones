<script setup lang="ts">
defineProps<{ title: string }>()
</script>

<template>
  <header>
    <h1>{{ title }}</h1>
    <div><slot /></div>
  </header>
</template>

<style scoped>
header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .75rem 1.5rem; margin-bottom: 1.5rem; }
h1 { font-family: var(--display); font-weight: 800; font-size: 1.9rem; font-stretch: 90%; line-height: 1.1; }
div { display: flex; flex-wrap: wrap; align-items: center; gap: .6rem; }
</style>

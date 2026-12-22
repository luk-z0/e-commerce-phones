<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const { t } = useI18n()
const missing = computed(() => props.error.statusCode === 404)
</script>

<template>
  <main class="tone-lima oops">
    <h1 class="display title">{{ missing ? t('error.missing') : t('error.broken') }}</h1>
    <p class="lead">{{ missing ? t('error.missingText') : t('error.brokenText') }}</p>
    <button class="btn" @click="clearError({ redirect: '/smartphones' })">{{ t('error.back') }}</button>
  </main>
</template>

<style scoped>
.oops { min-height: 100svh; display: grid; align-content: center; justify-items: start; gap: 1.5rem; padding: var(--gutter); }
</style>

<script setup lang="ts">
const { store } = await useStore()
const tr = useTr()
const { locale } = useI18n()
useHead({ htmlAttrs: { lang: locale }, titleTemplate: t => t ? `${t} | ${store.value.name}` : store.value.name })
useSeoMeta({ description: () => tr(store.value.seo), ogSiteName: () => store.value.name })
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <Toast position="bottom-right" />
  <ConfirmDialog />
</template>

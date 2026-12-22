<script setup lang="ts">
const lang = useAdminLang()
const options = [{ label: 'Português', value: 'pt' }, { label: 'English', value: 'en' }]
</script>

<template>
  <SelectButton v-model="lang" :options="options" option-label="label" option-value="value" :allow-empty="false" size="small" aria-label="Idioma dos textos" />
</template>

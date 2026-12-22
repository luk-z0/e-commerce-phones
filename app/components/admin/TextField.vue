<script setup lang="ts">
/** Texto em português e inglês; edita o idioma escolhido no alto do formulário. */
defineProps<{ label: string, path?: string, hint?: string, rows?: number }>()
const model = defineModel<L10n>({ required: true })
const lang = useAdminLang()
</script>

<template>
  <AdminField :label="label" :path="path" :hint="lang === 'en' && !model.en && model.pt ? 'Sem inglês, a loja mostra: ' + model.pt.slice(0, 80) : hint">
    <template #label>{{ label }} <span v-if="lang === 'en'" class="lang">English</span></template>
    <template #default="{ id, invalid }">
      <Textarea v-if="rows" :id="id" v-model="model[lang]" :rows="rows" :invalid="invalid" auto-resize fluid />
      <InputText v-else :id="id" v-model="model[lang]" :invalid="invalid" fluid />
    </template>
  </AdminField>
</template>

<style scoped>
.lang { margin-left: .3rem; padding: .05rem .45rem; border-radius: 6px; background: var(--lima); font-size: .8rem; }
</style>

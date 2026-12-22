<script setup lang="ts">
import { PrimeIcons } from '@primevue/core/api'

defineProps<{ label: string, path?: string }>()
const model = defineModel<string>({ required: true })
const icons = Object.values({ ...PrimeIcons } as unknown as Record<string, string>).map(value => ({ value, name: value.replace('pi pi-', '') })).sort((a, b) => a.name.localeCompare(b.name))
</script>

<template>
  <AdminField :label="label" :path="path">
    <template #default="{ id, invalid }">
      <Select v-model="model" :label-id="id" :options="icons" option-value="value" option-label="name" filter filter-placeholder="Buscar ícone, em inglês" :invalid="invalid" fluid :virtual-scroller-options="{ itemSize: 42 }">
        <template #value="{ value }"><span class="opt"><i :class="value" />{{ value?.replace('pi pi-', '') }}</span></template>
        <template #option="{ option }"><span class="opt"><i :class="option.value" />{{ option.name }}</span></template>
      </Select>
    </template>
  </AdminField>
</template>

<style scoped>
.opt { display: inline-flex; align-items: center; gap: .7rem; }
.opt .pi { font-size: 1.15rem; color: var(--folha); }
</style>

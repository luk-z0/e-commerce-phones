<script setup lang="ts">
defineProps<{ label: string, path?: string, hint?: string }>()
const model = defineModel<string>({ required: true })
const open = ref(false)
function choose(url: string) {
  model.value = url
  open.value = false
}
</script>

<template>
  <AdminField :label="label" :path="path" :hint="hint">
    <div class="media">
      <img v-if="model" :src="model" alt="">
      <Button :label="model ? 'Trocar' : 'Escolher imagem'" icon="pi pi-image" severity="secondary" size="small" @click="open = true" />
      <Button v-if="model" label="Tirar" text severity="secondary" size="small" @click="model = ''" />
    </div>
    <Dialog v-model:visible="open" modal header="Escolher imagem" :style="{ width: 'min(60rem, 94vw)' }">
      <Suspense><MediaLibrary pick @pick="choose" /></Suspense>
    </Dialog>
  </AdminField>
</template>

<style scoped>
.media { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem; }
img { width: 5rem; height: 5rem; object-fit: contain; background: #fff; border: 1px solid #d8e6de; border-radius: 12px; }
</style>

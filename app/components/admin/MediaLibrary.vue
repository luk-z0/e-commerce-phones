<script setup lang="ts">
/** Grade de imagens com envio. Com `pick`, clicar escolhe a imagem. */
const props = defineProps<{ pick?: boolean }>()
const emit = defineEmits<{ pick: [url: string] }>()
const { data: items, refresh, status } = await useFetch('/api/admin/media', { key: 'media' })
const toast = useToast()
const destroy = useDestroy()
const input = useTemplateRef('input')
const sending = ref(0)
const over = ref(false)

async function upload(files: FileList | File[] | null | undefined) {
  for (const file of files ?? []) {
    sending.value++
    try {
      const body = new FormData()
      body.append('file', file)
      const media = await $fetch('/api/admin/media', { method: 'POST', body })
      if (props.pick && files!.length === 1) emit('pick', media.url)
    }
    catch (e) {
      toast.add({ severity: 'error', summary: `${file.name} não foi enviada`, detail: readError(e).message || 'Tente de novo.', life: 7000 })
    }
    finally { sending.value-- }
  }
  if (input.value) input.value.value = ''
  await refresh()
}
async function saveAlt(item: MediaItem, alt: string) {
  if (alt === item.alt) return
  await $fetch(`/api/admin/media/${item.id}`, { method: 'PUT', body: { alt } })
  await refresh()
}
const remove = (item: MediaItem) => destroy(item.name, async () => {
  await $fetch(`/api/admin/media/${item.id}`, { method: 'DELETE' })
  await refresh()
}, 'Imagem apagada')
const size = (n: number) => n > 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.ceil(n / 1000)} KB`
</script>

<template>
  <div>
    <div class="drop" :class="{ over }" @dragover.prevent="over = true" @dragleave="over = false" @drop.prevent="over = false; upload($event.dataTransfer?.files)">
      <Button icon="pi pi-upload" :label="sending ? 'Enviando' : 'Enviar imagens'" :loading="sending > 0" @click="input?.click()" />
      <span>ou arraste para cá. JPG, PNG, WebP ou AVIF, até 8 MB.</span>
      <input ref="input" type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple hidden @change="upload(($event.target as HTMLInputElement).files)">
    </div>
    <ul v-if="items?.length">
      <li v-for="m in items" :key="m.id">
        <button v-if="pick" type="button" class="thumb" :aria-label="`Usar ${m.name}`" @click="emit('pick', m.url)"><img :src="m.url" alt="" loading="lazy"></button>
        <template v-else>
          <div class="thumb"><img :src="m.url" :alt="m.alt" loading="lazy"></div>
          <p :title="m.name">{{ m.name }}</p>
          <div class="row"><small>{{ size(m.size) }}</small><Button icon="pi pi-trash" text size="small" severity="danger" :aria-label="`Apagar ${m.name}`" @click="remove(m)" /></div>
          <InputText :default-value="m.alt" size="small" placeholder="Descrição da imagem" :aria-label="`Descrição de ${m.name}`" fluid @change="saveAlt(m, ($event.target as HTMLInputElement).value)" />
        </template>
      </li>
    </ul>
    <p v-else-if="status !== 'pending'" class="empty">Nenhuma imagem enviada ainda.</p>
  </div>
</template>

<style scoped>
.drop { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem 1rem; padding: 1.25rem; border: 2px dashed #8ea99b; border-radius: 16px; background: #fff; }
.over { background: var(--menta); border-color: var(--folha); }
ul { display: grid; grid-template-columns: repeat(auto-fill, minmax(10.5rem, 1fr)); gap: 1rem; margin-top: 1.25rem; }
li { min-width: 0; }
.thumb { display: block; width: 100%; aspect-ratio: 1; padding: .5rem; border: 1px solid #d8e6de; border-radius: 14px; background: #fff; }
button.thumb { cursor: pointer; }
button.thumb:hover { border-color: var(--folha); }
.thumb img { width: 100%; height: 100%; object-fit: contain; }
p { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; margin-top: .4rem; font-size: .92rem; }
.row { display: flex; justify-content: space-between; align-items: center; }
.empty { margin-top: 1.25rem; }
</style>

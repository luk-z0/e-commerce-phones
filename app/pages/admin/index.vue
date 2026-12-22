<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Página inicial' })
const [{ data: sections, refresh }, { data: products }] = await Promise.all([
  useFetch('/api/admin/sections', { key: 'admin-sections', getCachedData: () => undefined }),
  useFetch('/api/admin/products', { key: 'admin-products', getCachedData: () => undefined }),
])
const toast = useToast()
const destroy = useDestroy()
const selected = ref(sections.value?.[0]?.id ?? 0)
const { draft, dirty, saving, save, reset, leave } = useDraft<{ section: Section | null }>({ section: sections.value?.[0] ?? null })

function choose(s: Section) {
  if (s.id === selected.value || !leave()) return
  selected.value = s.id
  reset({ section: s })
}
const publish = async () => {
  const s = draft.value.section!
  const ok = await save(() => $fetch(`/api/admin/sections/${s.id}`, { method: 'PUT', body: { visible: s.visible, content: s.content } }), 'Seção publicada')
  if (ok) await refresh()
}
async function reorder(ids: number[]) {
  try { await $fetch('/api/admin/sections/order', { method: 'PUT', body: { ids } }) }
  catch (e) { toast.add({ severity: 'error', summary: 'A ordem não foi salva', detail: readError(e).message, life: 6000 }) }
  await refresh()
}
function move(i: number, by: number) {
  const ids = sections.value!.map(s => s.id)
  ids.splice(i + by, 0, ...ids.splice(i, 1))
  return reorder(ids)
}

// Arrastar para mudar a ordem; as setas fazem o mesmo pelo teclado.
const dragged = ref(-1)
const target = ref(-1)
function drop() {
  const [from, to] = [dragged.value, target.value]
  dragged.value = target.value = -1
  if (from >= 0 && to >= 0 && from !== to) move(from, to - from)
}

const picking = ref(false)
async function create(type: SectionType) {
  picking.value = false
  if (!leave()) return
  try {
    const s = await $fetch('/api/admin/sections', { method: 'POST', body: { type, visible: false, content: SECTION_TYPES[type].make(products.value ?? []) } })
    await refresh()
    selected.value = s.id
    reset({ section: s as Section })
    toast.add({ severity: 'success', summary: 'Seção criada', detail: 'Ela está oculta. Ligue “Visível na loja” e publique quando estiver pronta.', life: 6000 })
  }
  catch (e) { toast.add({ severity: 'error', summary: 'A seção não foi criada', detail: readError(e).message, life: 7000 }) }
}
const remove = (s: Section) => destroy(`a seção ${SECTION_TYPES[s.type].label}`, async () => {
  await $fetch(`/api/admin/sections/${s.id}`, { method: 'DELETE' })
  await refresh()
  selected.value = sections.value?.[0]?.id ?? 0
  reset({ section: sections.value?.[0] ?? null })
}, 'Seção apagada')

// Prévia: a própria loja em um iframe, recebendo o rascunho antes de salvar.
const frame = useTemplateRef('frame')
const pane = useTemplateRef('pane')
const device = ref<'desktop' | 'mobile'>('desktop')
const ready = ref(false)
const room = ref({ w: 800, h: 700 })
const scale = computed(() => device.value === 'mobile' ? Math.min(1, room.value.w / 390) : Math.min(1, room.value.w / 1280))
const frameStyle = computed(() => ({ width: device.value === 'mobile' ? '390px' : '1280px', height: `${room.value.h / scale.value}px`, transform: `scale(${scale.value})` }))
const preview = computed(() => (sections.value ?? []).map(s => s.id === draft.value.section?.id ? draft.value.section : s as Section).filter(s => s.visible || s.id === selected.value))
const send = (focus = false) => ready.value && frame.value?.contentWindow?.postMessage({ type: 'previa', sections: clone(preview.value), focus: focus ? selected.value : null }, location.origin)
let timer: ReturnType<typeof setTimeout>
watch(preview, () => { clearTimeout(timer); timer = setTimeout(send, 250) }, { deep: true })
watch(selected, () => nextTick(() => setTimeout(() => send(true), 300)))
const listen = (e: MessageEvent) => {
  if (e.origin !== location.origin || e.source !== frame.value?.contentWindow || e.data?.type !== 'previa-pronta') return
  ready.value = true
  send(true)
}
let observer: ResizeObserver
onMounted(() => {
  window.addEventListener('message', listen)
  observer = new ResizeObserver(([e]) => { room.value = { w: e!.contentRect.width, h: e!.contentRect.height } })
  observer.observe(pane.value!)
})
onBeforeUnmount(() => { window.removeEventListener('message', listen); observer?.disconnect(); clearTimeout(timer) })
const devices = [{ value: 'desktop', icon: 'pi pi-desktop', label: 'Computador' }, { value: 'mobile', icon: 'pi pi-mobile', label: 'Celular' }]
</script>

<template>
  <div>
    <AdminHead title="Página inicial">
      <LangToggle />
      <Button label="Nova seção" icon="pi pi-plus" severity="secondary" @click="picking = true" />
      <Button :label="dirty ? 'Publicar alterações' : 'Tudo publicado'" :icon="dirty ? 'pi pi-check' : undefined" :disabled="!dirty" :loading="saving" @click="publish" />
    </AdminHead>

    <div class="editor">
      <ol class="list" aria-label="Seções, de cima para baixo">
        <li
          v-for="(s, i) in sections" :key="s.id" draggable="true" :class="{ on: s.id === selected, off: !s.visible, target: target === i && dragged !== i }"
          @dragstart="dragged = i" @dragover.prevent="target = i" @dragend="dragged = target = -1" @drop.prevent="drop"
        >
          <button type="button" class="pick" :aria-current="s.id === selected || undefined" @click="choose(s as Section)">
            <i :class="SECTION_TYPES[s.type as SectionType].icon" aria-hidden="true" />
            <span>{{ SECTION_TYPES[s.type as SectionType].label }}<small v-if="!s.visible">Oculta</small></span>
          </button>
          <Button icon="pi pi-arrow-up" text size="small" severity="secondary" :disabled="i === 0" :aria-label="`Subir ${SECTION_TYPES[s.type as SectionType].label}`" @click="move(i, -1)" />
          <Button icon="pi pi-arrow-down" text size="small" severity="secondary" :disabled="i === sections!.length - 1" :aria-label="`Descer ${SECTION_TYPES[s.type as SectionType].label}`" @click="move(i, 1)" />
        </li>
      </ol>

      <div v-if="draft.section" class="panel">
        <div class="switch"><ToggleSwitch v-model="draft.section.visible" input-id="visible" /><label for="visible">Visível na loja</label></div>
        <SectionForm :key="draft.section.id" v-model="draft.section" :products="(products as Product[]) ?? []" />
        <Button label="Apagar seção" icon="pi pi-trash" severity="danger" text class="delete" @click="remove(draft.section)" />
      </div>
      <p v-else class="panel">A página está vazia. Crie a primeira seção.</p>

      <div class="preview">
        <SelectButton v-model="device" :options="devices" option-value="value" option-label="label" :allow-empty="false" size="small" aria-label="Tamanho da prévia">
          <template #option="{ option }"><i :class="option.icon" />{{ option.label }}</template>
        </SelectButton>
        <div ref="pane" class="pane"><iframe ref="frame" src="/?previa=1" title="Prévia da página inicial" :style="frameStyle" /></div>
      </div>
    </div>

    <Dialog v-model:visible="picking" modal header="Que tipo de seção?" :style="{ width: 'min(46rem, 94vw)' }">
      <ul class="types">
        <li v-for="(t, type) in SECTION_TYPES" :key="type">
          <button type="button" @click="create(type)"><i :class="t.icon" aria-hidden="true" /><strong>{{ t.label }}</strong><span>{{ t.about }}</span></button>
        </li>
      </ul>
    </Dialog>
  </div>
</template>

<style scoped>
.editor { display: grid; grid-template-columns: 15.5rem minmax(19rem, 25rem) minmax(0, 1fr); gap: 1.25rem; align-items: start; }
.list { display: grid; gap: .3rem; }
.list li { display: flex; align-items: center; border-radius: 12px; background: #fff; padding-right: .2rem; cursor: grab; border: 2px solid transparent; }
.list li.on { background: var(--broto); }
.list li.target { border-color: var(--folha); }
.pick { flex: 1; display: flex; align-items: center; gap: .7rem; min-height: 3rem; padding: .3rem .2rem .3rem .8rem; border: 0; background: none; color: inherit; font-weight: 600; text-align: left; cursor: pointer; min-width: 0; }
.off .pick { opacity: .72; }
.pick small { display: block; font-weight: 500; }
.list :deep(.p-button) { width: 2rem; padding-inline: 0; }
.panel { padding: 1.25rem; border-radius: 18px; background: #fff; display: grid; grid-template-columns: minmax(0, 1fr); gap: 1.25rem; }
.switch { display: flex; align-items: center; gap: .7rem; font-weight: 600; }
.delete { justify-self: start; }
.preview { position: sticky; top: 1.25rem; display: grid; gap: .75rem; justify-items: start; }
.pane { width: 100%; height: calc(100vh - 9.5rem); min-height: 30rem; overflow: hidden; border-radius: 18px; background: #d8e6de; }
iframe { display: block; border: 0; transform-origin: 0 0; background: #fff; }
.types { display: grid; grid-template-columns: repeat(auto-fill, minmax(12.5rem, 1fr)); gap: .75rem; }
.types button { width: 100%; height: 100%; display: grid; gap: .25rem; align-content: start; padding: 1.1rem; border: 0; border-radius: 16px; background: var(--menta); color: inherit; text-align: left; cursor: pointer; }
.types button:hover { background: var(--broto); }
.types .pi { font-size: 1.6rem; margin-bottom: .4rem; }
@media (max-width: 1250px) { .editor { grid-template-columns: 15.5rem minmax(0, 1fr); } .preview { grid-column: 1 / -1; position: static; width: 100%; } }
@media (max-width: 640px) { .editor { grid-template-columns: minmax(0, 1fr); } }
</style>

<script setup lang="ts" generic="T">
/** Lista editável: adicionar, tirar e mudar a ordem. O conteúdo de cada item vem no slot. */
const props = defineProps<{ label: string, add: string, create: () => T, max?: number, path?: string, inline?: boolean }>()
const model = defineModel<T[]>({ required: true })
const issues = useIssues()
const error = computed(() => issues.value.find(i => i.path === props.path)?.message)
function move(i: number, by: number) {
  const list = [...model.value]
  const [item] = list.splice(i, 1)
  list.splice(i + by, 0, item!)
  model.value = list
}
</script>

<template>
  <fieldset>
    <legend>{{ label }}</legend>
    <ol>
      <li v-for="(item, i) in model" :key="i" :class="{ inline }">
        <div class="content"><slot :item="item" :i="i" /></div>
        <div class="tools">
          <Button icon="pi pi-arrow-up" text size="small" severity="secondary" :disabled="i === 0" :aria-label="`Subir item ${i + 1}`" @click="move(i, -1)" />
          <Button icon="pi pi-arrow-down" text size="small" severity="secondary" :disabled="i === model.length - 1" :aria-label="`Descer item ${i + 1}`" @click="move(i, 1)" />
          <Button icon="pi pi-times" text size="small" severity="danger" :aria-label="`Tirar item ${i + 1}`" @click="model = model.filter((_, n) => n !== i)" />
        </div>
      </li>
    </ol>
    <small v-if="error" role="alert">{{ error }}</small>
    <Button v-if="!max || model.length < max" :label="add" icon="pi pi-plus" severity="secondary" size="small" @click="model = [...model, create()]" />
  </fieldset>
</template>

<style scoped>
fieldset { display: grid; gap: .6rem; justify-items: start; margin: 0; padding: 0; border: 0; min-width: 0; }
legend { font-weight: 600; font-size: .95rem; margin-bottom: .35rem; }
ol { display: grid; gap: .6rem; width: 100%; }
li { display: flex; flex-direction: column; gap: .4rem; padding: .9rem .9rem .4rem; border-radius: 14px; background: #eaf3ee; }
.content { display: grid; gap: .8rem; min-width: 0; flex: 1; }
.tools { display: flex; justify-content: flex-end; }
.inline { flex-direction: row; align-items: end; padding: .6rem; }
.inline .content { display: flex; flex-wrap: wrap; gap: .6rem; align-items: end; }
.inline .content > :deep(*) { flex: 1 1 8rem; }
small { color: #a11c1c; font-weight: 550; }
</style>

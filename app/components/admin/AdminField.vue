<script setup lang="ts">
/** Rótulo, campo, dica e erro de validação do servidor para um caminho como "cards.0.title". */
const props = defineProps<{ label: string, path?: string, hint?: string }>()
const id = useId()
const issues = useIssues()
const error = computed(() => props.path && issues.value.find(i => i.path === props.path || i.path.startsWith(`${props.path}.`) && !/\.\d+\./.test(i.path.slice(props.path!.length)))?.message)
</script>

<template>
  <div class="field">
    <label :for="id"><slot name="label">{{ label }}</slot></label>
    <slot :id="id" :invalid="!!error" />
    <small v-if="error" class="error" role="alert">{{ error }}</small>
    <small v-else-if="hint">{{ hint }}</small>
  </div>
</template>

<style scoped>
.field { display: grid; grid-template-columns: minmax(0, 1fr); gap: .35rem; align-content: start; min-width: 0; }
label { font-weight: 600; font-size: .95rem; }
small { overflow-wrap: anywhere; color: #4b685a; line-height: 1.4; }
.error { color: #a11c1c; font-weight: 550; }
</style>

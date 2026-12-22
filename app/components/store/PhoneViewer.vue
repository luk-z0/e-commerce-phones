<script setup lang="ts">
import type { PhoneStage } from '~/three/stage'

const props = withDefaults(defineProps<{
  look: PhoneLook
  label: string
  view?: View
  /** Cor escolhida pelo cliente. Sem ela, usa a cor do cadastro. */
  body?: string
  fallback?: string
  idle?: boolean
  /** Quanto da altura do palco o aparelho ocupa. */
  fill?: number
}>(), { view: 'front', body: '', fallback: '', idle: true, fill: 0.86 })

const canvas = useTemplateRef('canvas')
const state = ref<'loading' | 'ready' | 'failed'>('loading')
let stage: PhoneStage | undefined
let gone = false

onMounted(async () => {
  try {
    const { PhoneStage } = await import('~/three/stage')
    if (gone || !canvas.value) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    stage = new PhoneStage(canvas.value, { ...props.look }, { still, idle: props.idle, fill: props.fill })
    stage.setView(props.view)
    if (props.body) stage.setBody(props.body)
    state.value = 'ready'
  }
  catch {
    // Sem WebGL a loja continua funcionando com a foto.
    state.value = 'failed'
  }
})
onBeforeUnmount(() => { gone = true; stage?.dispose() })

watch(() => JSON.stringify(props.look), () => stage?.setLook({ ...props.look, body: props.body || props.look.body }))
watch(() => props.body, body => stage?.setBody(body || props.look.body))
watch(() => props.view, view => stage?.setView(view))
</script>

<template>
  <div class="viewer" :class="state">
    <canvas
      v-show="state !== 'failed'"
      ref="canvas"
      tabindex="0"
      role="img"
      :aria-label="label"
      @keydown.left.prevent="stage?.nudge(-0.3)"
      @keydown.right.prevent="stage?.nudge(0.3)"
    />
    <img v-if="state === 'failed' && fallback" :src="fallback" :alt="label">
  </div>
</template>

<style scoped>
.viewer { position: relative; width: 100%; height: 100%; }
canvas { position: absolute; inset: 0; width: 100%; height: 100%; cursor: grab; touch-action: pan-y; opacity: 0; transition: opacity .3s; border-radius: 24px; }
.ready canvas { opacity: 1; }
canvas:active { cursor: grabbing; }
canvas:focus { outline: none; }
canvas:focus-visible { outline: 3px solid currentColor; outline-offset: -6px; }
img { width: 100%; height: 100%; object-fit: contain; mix-blend-mode: multiply; }
</style>

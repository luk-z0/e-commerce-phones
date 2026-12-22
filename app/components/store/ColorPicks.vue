<script setup lang="ts">
const props = defineProps<{ colors: Product['colors'], initial: string }>()
/** Hex da cor escolhida; vazio usa a cor inicial do aparelho. */
const model = defineModel<string>({ required: true })
const tr = useTr()
const active = computed(() => model.value || props.initial)
const current = computed(() => props.colors.find(c => c.hex === active.value))
</script>

<template>
  <div class="picks" role="group" :aria-label="$t('product.color')">
    <span class="label" aria-live="polite">{{ current ? tr(current.name) : $t('product.color') }}</span>
    <button
      v-for="c in colors" :key="c.hex + c.name.pt" type="button" :style="{ '--c': c.hex }"
      :aria-label="tr(c.name)" :aria-pressed="c.hex === active" @click="model = c.hex"
    />
  </div>
</template>

<style scoped>
.picks { display: flex; align-items: center; gap: .1rem; }
.label { margin-right: .5rem; font-weight: 600; }
button { width: 2.75rem; height: 2.75rem; padding: .5rem; border: 0; border-radius: 50%; background: none; cursor: pointer; }
button::before { content: ''; display: block; width: 100%; height: 100%; border-radius: 50%; background: var(--c); box-shadow: 0 0 0 2px color-mix(in srgb, var(--ink) 35%, transparent); transition: box-shadow .2s; }
button[aria-pressed='true']::before { box-shadow: 0 0 0 3px var(--bg), 0 0 0 6px var(--ink); }
button:focus-visible { border-radius: 50%; }
</style>

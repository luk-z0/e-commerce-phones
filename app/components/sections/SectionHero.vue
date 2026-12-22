<script setup lang="ts">
const props = defineProps<{ content: SectionContent<'hero'>, products: Product[], first?: boolean }>()
const tr = useTr()
const money = useMoney()
const headerTone = useHeaderTone()

const phones = computed(() => props.content.productIds.map(id => props.products.find(p => p.id === id)).filter(p => !!p))
const index = ref(0)
const color = ref('')
const phone = computed(() => phones.value[index.value] ?? phones.value[0])
const name = useTemplateRef('name')
useFitText(name, () => phone.value?.name ?? '')

watch(phones, () => { if (index.value >= phones.value.length) index.value = 0 })
watch(() => phone.value?.tone, (tone) => { if (props.first && tone) headerTone.value = tone })
onBeforeUnmount(() => { headerTone.value = null })

function choose(i: number) {
  color.value = ''
  index.value = i
}
</script>

<template>
  <section v-if="phone" class="hero" :class="`tone-${phone.tone}`">
    <div class="wrap name-row">
      <h1 ref="name" class="name display" :style="fitEstimate(phone.name)">{{ phone.name }}</h1>
    </div>

    <div class="stage">
      <PhoneViewer
        :look="phone.look" :body="color" :fallback="phone.images[0]" :fill="0.8"
        :label="$t('viewer.label', { name: phone.name })"
      />
    </div>

    <div class="wrap info">
      <div class="offer">
        <p v-if="tr(content.text)" class="lead">{{ tr(content.text) }}</p>
        <p class="price">{{ money(phone.price) }}</p>
        <NuxtLink class="btn" :to="`/smartphones/${phone.slug}`">{{ tr(content.cta) }}</NuxtLink>
      </div>
      <div class="picker">
        <ColorPicks v-if="phone.colors.length" v-model="color" :colors="phone.colors" :initial="phone.look.body" />
        <div v-if="phones.length > 1" class="models" role="group" :aria-label="$t('viewer.models')">
          <button v-for="(p, i) in phones" :key="p.id" type="button" :aria-pressed="p.id === phone.id" @click="choose(i)">{{ p.name }}</button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero { position: relative; display: grid; grid-template: auto 1fr auto / minmax(0, 1fr); height: calc(100svh - 4.75rem); min-height: 640px; max-height: 1100px; overflow: hidden; transition: background-color .6s, color .6s; }
.name-row { width: 100%; padding-top: 1.25rem; }
.name { white-space: nowrap; line-height: .86; font-size: min(calc(170vw / var(--letters)), 36svh); font-stretch: 100%; }
.stage { position: absolute; inset: 3% 0 0; }
.info { position: relative; grid-row: 3; width: 100%; display: flex; justify-content: space-between; align-items: end; gap: 2rem; padding-block: 1rem 2.5rem; pointer-events: none; }
.info :is(a, button, .lead) { pointer-events: auto; }
.offer { display: grid; justify-items: start; gap: 1rem; max-width: 21rem; }
.offer .price { font-size: 1.75rem; font-weight: 700; line-height: 1; }
.picker { display: grid; justify-items: end; gap: 1.25rem; }
.models { display: grid; justify-items: end; }
.models button { padding: .35rem 0; border: 0; background: none; color: inherit; font-family: var(--display); font-weight: 750; font-size: 1.35rem; font-stretch: 75%; cursor: pointer; transition: font-stretch .35s ease-out; }
.models button:hover, .models button[aria-pressed='true'] { font-stretch: 135%; }
.models button[aria-pressed='true'] { text-decoration: underline; text-decoration-thickness: 4px; text-underline-offset: 6px; }
@media (max-width: 800px) {
  .hero { height: calc(100svh - 4rem); max-height: 900px; }
  .stage { inset: 6% 0 31%; }
  .info { flex-direction: column-reverse; align-items: stretch; gap: 1rem; padding-bottom: 1.5rem; }
  .offer { grid-template-columns: 1fr auto; align-items: center; max-width: none; gap: .5rem 1rem; }
  .offer .lead { grid-column: 1 / -1; font-size: 1rem; }
  .picker { justify-items: center; gap: .75rem; }
  .models { display: flex; flex-wrap: wrap; justify-content: center; gap: 0 1.25rem; }
  .models button { font-size: 1.05rem; min-height: 2.75rem; }
  .models button:is(:hover, [aria-pressed='true']) { font-stretch: 100%; }
}
</style>

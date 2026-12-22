<script setup lang="ts">
const props = defineProps<{ content: SectionContent<'showcase'>, products: Product[] }>()
const tr = useTr()
const phone = computed(() => props.products.find(p => p.id === props.content.productId))
const steps = useTemplateRef<HTMLElement[]>('steps')
const active = ref(0)
const view = computed(() => props.content.steps[active.value]?.view ?? 'front')
let observer: IntersectionObserver | undefined

// A etapa que cruza o meio da tela define o lado do aparelho.
function watchSteps() {
  observer?.disconnect()
  observer = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) active.value = Number((e.target as HTMLElement).dataset.i)
  }, { rootMargin: '-55% 0px -44% 0px' })
  steps.value?.forEach(s => observer!.observe(s))
}
onMounted(watchSteps)
watch(() => props.content.steps.length, () => nextTick(watchSteps))
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <section v-if="phone" class="showcase" :class="`tone-${content.tone}`">
    <div class="wrap cols">
      <ol>
        <li v-for="(s, i) in content.steps" :key="i" ref="steps" :data-i="i" :class="{ on: i === active }">
          <h2 class="display title">{{ tr(s.title) }}</h2>
          <p class="lead">{{ tr(s.text) }}</p>
        </li>
      </ol>
      <div class="side">
        <div class="stage">
          <PhoneViewer :look="phone.look" :view="view" :idle="false" :fallback="phone.images[0]" :fill="0.8" :label="$t('viewer.label', { name: phone.name })" />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.cols { display: grid; grid-template-columns: 1fr 1fr; gap: 3rem; }
li { min-height: 92vh; display: grid; align-content: center; gap: 1.25rem; }
li .title { font-size: clamp(2.25rem, 4.6vw, 4.5rem); font-stretch: 80%; transition: font-stretch .5s ease-out; }
li.on .title { font-stretch: 108%; }
.stage { position: sticky; top: 4.75rem; height: calc(100vh - 4.75rem); }
@media (max-width: 800px) {
  .cols { display: flex; flex-direction: column-reverse; gap: 0; }
  .side { display: contents; }
  .stage { position: sticky; top: 4rem; height: 52vh; order: 1; background: var(--bg); z-index: 1; margin-inline: calc(var(--gutter) * -1); }
  li { min-height: 60vh; align-content: start; padding-top: 2rem; }
}
</style>

<script setup lang="ts">
defineProps<{ content: SectionContent<'cards'> }>()
const tr = useTr()
</script>

<template>
  <section>
    <h2 v-if="tr(content.title)" class="wrap display title heading">{{ tr(content.title) }}</h2>
    <ul>
      <li v-for="(c, i) in content.cards" :key="i" :class="`tone-${c.tone}`">
        <img v-if="c.image" :src="c.image" alt="" loading="lazy">
        <i v-else :class="c.icon" aria-hidden="true" />
        <div>
          <h3 class="display"><NuxtLink v-if="c.link" :to="c.link">{{ tr(c.title) }}</NuxtLink><template v-else>{{ tr(c.title) }}</template></h3>
          <p v-if="tr(c.text)">{{ tr(c.text) }}</p>
        </div>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.heading { padding-block: var(--space) clamp(2rem, 4vw, 3.5rem); }
ul { display: flex; flex-wrap: wrap; }
li { position: relative; flex: 1 1 20rem; display: flex; flex-direction: column; justify-content: space-between; gap: 3rem; min-height: 24rem; padding: clamp(1.75rem, 3vw, 3rem); }
li:first-child { flex-grow: 1.7; }
.pi { font-size: 3.5rem; }
img { width: 100%; height: 13rem; object-fit: cover; border-radius: 16px; }
h3 { font-size: clamp(1.6rem, 2.4vw, 2.4rem); margin-bottom: .75rem; }
h3 a::after { content: ''; position: absolute; inset: 0; }
h3 a { text-underline-offset: 6px; text-decoration-thickness: 3px; }
p { max-width: 40ch; }
@media (max-width: 700px) { li { min-height: 16rem; gap: 2rem; } }
</style>

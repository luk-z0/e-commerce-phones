<script setup lang="ts">
defineProps<{ posts: Post[] }>()
const tr = useTr()
const date = useDate()
</script>

<template>
  <ul>
    <li v-for="p in posts" :key="p.id">
      <img v-if="p.cover" :src="p.cover" alt="" loading="lazy">
      <div>
        <h3 class="display"><NuxtLink :to="`/blog/${p.slug}`">{{ tr(p.title) }}</NuxtLink></h3>
        <p v-if="tr(p.excerpt)">{{ tr(p.excerpt) }}</p>
        <time v-if="p.publishedAt" :datetime="p.publishedAt">{{ date(p.publishedAt) }}</time>
      </div>
    </li>
  </ul>
</template>

<style scoped>
li { position: relative; display: grid; grid-template-columns: minmax(9rem, 18rem) 1fr; gap: clamp(1.25rem, 3vw, 3rem); align-items: center; padding-block: 1.25rem; }
img { grid-column: 1; width: 100%; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 20px; background: var(--menta); }
div { grid-column: 2; display: grid; gap: .6rem; }
h3 { font-size: clamp(1.5rem, 3.2vw, 2.9rem); font-stretch: 85%; transition: font-stretch .4s ease-out; }
li:hover h3 { font-stretch: 100%; }
a { text-decoration: none; }
a::after { content: ''; position: absolute; inset: 0; }
p { max-width: 56ch; }
time { font-size: .95rem; color: var(--folha); font-weight: 550; }
@media (max-width: 560px) { li { grid-template-columns: 6.5rem 1fr; align-items: start; } p { display: none; } }
</style>

<script setup lang="ts">
const route = useRoute()
const { t } = useI18n()
const tr = useTr()
const date = useDate()
const { data } = await useFetch(`/api/posts/${encodeURIComponent(String(route.params.slug))}`, { key: `post-${route.params.slug}` })
if (!data.value) throw createError({ statusCode: 404, message: t('error.missing'), fatal: true })
const post = data.value
useSeoMeta({ title: () => tr(post.title), description: () => tr(post.excerpt), ogImage: post.cover || undefined, ogType: 'article' })
</script>

<template>
  <article>
    <header class="tone-menta">
      <div class="wrap head">
        <h1 class="display title">{{ tr(post.title) }}</h1>
        <p v-if="tr(post.excerpt)" class="lead">{{ tr(post.excerpt) }}</p>
        <time v-if="post.publishedAt" :datetime="post.publishedAt">{{ date(post.publishedAt) }}</time>
      </div>
    </header>
    <div class="wrap body">
      <img v-if="post.cover" :src="post.cover" alt="">
      <!-- eslint-disable-next-line vue/no-v-html -- renderMarkdown não aceita HTML -->
      <div class="prose" v-html="renderMarkdown(tr(post.body))" />
    </div>
  </article>
</template>

<style scoped>
.head { display: grid; gap: 1.5rem; padding-block: clamp(2rem, 6vw, 5rem); }
.title { max-width: 18ch; }
.body { display: grid; grid-template-columns: 1fr minmax(0, 1.6fr); gap: 2rem 4rem; padding-block: clamp(2rem, 5vw, 4rem) var(--space); align-items: start; }
.body img { width: 100%; border-radius: 24px; }
.prose:first-child { grid-column: 1 / -1; }
@media (max-width: 800px) { .body { grid-template-columns: 1fr; } }
</style>

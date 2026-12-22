<script setup lang="ts">
const { t } = useI18n()
useSeoMeta({ title: () => t('blog.title') })
const { data: posts } = await useFetch('/api/posts', { key: 'posts' })
</script>

<template>
  <section class="wrap page">
    <h1 class="display title">{{ $t('blog.title') }}</h1>
    <PostList v-if="posts?.length" :posts="posts" />
    <p v-else class="lead">{{ $t('blog.empty') }}</p>
  </section>
</template>

<style scoped>
.page { padding-block: clamp(2rem, 5vw, 4rem) var(--space); }
.title { margin-bottom: 2rem; }
</style>

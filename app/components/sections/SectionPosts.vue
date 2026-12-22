<script setup lang="ts">
defineProps<{ content: SectionContent<'posts'>, posts: Post[] }>()
const tr = useTr()
</script>

<template>
  <section v-if="posts.length" class="wrap block">
    <h2 class="display title">{{ tr(content.title) }}</h2>
    <PostList :posts="posts.slice(0, content.limit)" />
  </section>
</template>

<style scoped>
.title { margin-bottom: clamp(2rem, 4vw, 3.5rem); }
</style>

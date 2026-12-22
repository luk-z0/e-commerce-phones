<script setup lang="ts">
defineProps<{ sections: Section[], products: Product[], posts: Post[] }>()
</script>

<template>
  <template v-for="(s, i) in sections" :key="s.id">
    <SectionHero v-if="s.type === 'hero'" :id="`s${s.id}`" :content="s.content" :products="products" :first="i === 0" />
    <SectionProducts v-else-if="s.type === 'products'" :id="`s${s.id}`" :content="s.content" :products="products" />
    <SectionShowcase v-else-if="s.type === 'showcase'" :id="`s${s.id}`" :content="s.content" :products="products" />
    <SectionCards v-else-if="s.type === 'cards'" :id="`s${s.id}`" :content="s.content" />
    <SectionPosts v-else-if="s.type === 'posts'" :id="`s${s.id}`" :content="s.content" :posts="posts" />
    <SectionBanner v-else-if="s.type === 'banner'" :id="`s${s.id}`" :content="s.content" />
    <SectionFaq v-else-if="s.type === 'faq'" :id="`s${s.id}`" :content="s.content" />
    <SectionText v-else-if="s.type === 'text'" :id="`s${s.id}`" :content="s.content" />
  </template>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Posts' })
const { data: posts } = await useFetch('/api/admin/posts', { key: 'admin-posts', getCachedData: () => undefined })
const date = useDate()
</script>

<template>
  <div>
    <AdminHead title="Posts"><Button as="router-link" to="/admin/posts/novo" label="Novo post" icon="pi pi-plus" /></AdminHead>
    <DataTable :value="posts ?? []" data-key="id">
      <template #empty>Nenhum post ainda. Crie o primeiro.</template>
      <Column header="Título"><template #body="{ data: p }"><NuxtLink :to="`/admin/posts/${p.id}`" class="name"><img v-if="p.cover" :src="p.cover" alt="">{{ p.title.pt }}</NuxtLink></template></Column>
      <Column header="Situação"><template #body="{ data: p }"><Tag :severity="p.published ? 'success' : 'secondary'" :value="p.published ? 'Publicado' : 'Rascunho'" /></template></Column>
      <Column header="Publicado em"><template #body="{ data: p }">{{ date(p.publishedAt) }}</template></Column>
    </DataTable>
  </div>
</template>

<style scoped>
.name { display: flex; align-items: center; gap: .9rem; font-weight: 600; text-decoration: none; }
.name:hover { text-decoration: underline; }
img { width: 4.5rem; height: 3.4rem; object-fit: cover; border-radius: 10px; }
</style>

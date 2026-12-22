<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
const route = useRoute()
const id = Number(route.params.id) || 0
const lang = useAdminLang()
const { data } = await useFetch('/api/admin/posts', { key: 'admin-posts', getCachedData: () => undefined })
const found = data.value?.find(p => p.id === id)
if (id && !found) throw createError({ statusCode: 404, message: 'Post não encontrado', fatal: true })
const { draft, dirty, saving, save } = useDraft<PostInput>({
  slug: found?.slug ?? '', title: found?.title ?? blank(), excerpt: found?.excerpt ?? blank(), body: found?.body ?? blank(), cover: found?.cover ?? '', published: found?.published ?? false,
})
const destroy = useDestroy()
useSeoMeta({ title: () => draft.value.title.pt || 'Novo post' })
watch(() => draft.value.title.pt, (now, before) => { if (!id && draft.value.slug === slugify(before ?? '')) draft.value.slug = slugify(now) })

async function submit() {
  const saved = await save(body => $fetch<Post>(id ? `/api/admin/posts/${id}` : '/api/admin/posts', { method: id ? 'PUT' : 'POST', body }), draft.value.published ? 'Post publicado' : 'Rascunho salvo')
  if (saved && !id) await navigateTo(`/admin/posts/${saved.id}`)
}
const remove = () => destroy('este post', async () => {
  await $fetch(`/api/admin/posts/${id}`, { method: 'DELETE' })
  await navigateTo('/admin/posts')
}, 'Post apagado')
</script>

<template>
  <form @submit.prevent="submit">
    <AdminHead :title="id ? 'Editar post' : 'Novo post'">
      <LangToggle />
      <Button v-if="found?.published" as="a" :href="`/blog/${found.slug}`" target="_blank" label="Ver na loja" icon="pi pi-external-link" severity="secondary" text />
      <Button type="submit" :label="dirty ? (draft.published ? 'Publicar' : 'Salvar rascunho') : 'Tudo salvo'" :disabled="!dirty" :loading="saving" />
    </AdminHead>
    <div class="cols">
      <section>
        <TextField v-model="draft.title" label="Título" path="title" />
        <AdminField v-slot="f" label="Endereço da página" path="slug" :hint="`/blog/${draft.slug || 'titulo-do-post'}`"><InputText :id="f.id" v-model="draft.slug" :invalid="f.invalid" fluid /></AdminField>
        <TextField v-model="draft.excerpt" label="Resumo" path="excerpt" :rows="2" />
        <MediaField v-model="draft.cover" label="Capa" path="cover" />
        <TextField v-model="draft.body" label="Texto" path="body" :rows="14" hint="Markdown: ## subtítulo, **negrito**, - lista, [link](https://...), ![descrição](/media/imagem.jpg)." />
        <div class="switch"><ToggleSwitch v-model="draft.published" input-id="published" /><label for="published">Publicado na loja</label></div>
        <Button v-if="id" label="Apagar post" icon="pi pi-trash" severity="danger" text class="delete" @click="remove" />
      </section>
      <article aria-label="Prévia">
        <h2 class="display">{{ draft.title[lang] || draft.title.pt || 'Título do post' }}</h2>
        <img v-if="draft.cover" :src="draft.cover" alt="">
        <!-- eslint-disable-next-line vue/no-v-html -- renderMarkdown não aceita HTML -->
        <div class="prose" v-html="renderMarkdown(draft.body[lang] || draft.body.pt)" />
      </article>
    </div>
  </form>
</template>

<style scoped>
.cols { display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem; align-items: start; }
section, article { display: grid; gap: 1.1rem; padding: 1.5rem; border-radius: 18px; background: #fff; min-width: 0; }
article h2 { font-size: 2.4rem; }
article img { width: 100%; border-radius: 16px; }
.switch { display: flex; align-items: center; gap: .7rem; font-weight: 600; }
.delete { justify-self: start; }
@media (max-width: 1100px) { .cols { grid-template-columns: minmax(0, 1fr); } }
</style>

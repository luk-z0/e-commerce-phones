<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Celulares' })
const { data: products, refresh } = await useFetch('/api/admin/products', { key: 'admin-products', getCachedData: () => undefined })
const toast = useToast()
const money = useMoney()
async function reorder(event: { value: { id: number }[] }) {
  try { await $fetch('/api/admin/products/order', { method: 'PUT', body: { ids: event.value.map(p => p.id) } }) }
  catch (e) { toast.add({ severity: 'error', summary: 'A ordem não foi salva', detail: readError(e).message, life: 6000 }) }
  await refresh()
}
function move(i: number, by: number) {
  const list = [...products.value!]
  list.splice(i + by, 0, ...list.splice(i, 1))
  return reorder({ value: list })
}
</script>

<template>
  <div>
    <AdminHead title="Celulares">
      <Button as="router-link" to="/admin/celulares/novo" label="Novo celular" icon="pi pi-plus" />
    </AdminHead>
    <DataTable :value="products ?? []" data-key="id" @row-reorder="reorder">
      <template #empty>Nenhum celular cadastrado.</template>
      <Column row-reorder style="width: 3rem" />
      <Column header="Celular">
        <template #body="{ data: p }">
          <NuxtLink :to="`/admin/celulares/${p.id}`" class="name">
            <img v-if="p.images[0]" :src="p.images[0]" alt=""><i v-else class="pi pi-mobile" aria-hidden="true" />
            <span>{{ p.name }}<small>{{ p.brand }}</small></span>
          </NuxtLink>
        </template>
      </Column>
      <Column header="Preço"><template #body="{ data: p }">{{ money(p.price) }}</template></Column>
      <Column header="Estoque"><template #body="{ data: p }"><Tag :severity="p.stock === 0 ? 'danger' : p.stock <= 3 ? 'warn' : 'success'" :value="p.stock === 0 ? 'Esgotado' : String(p.stock)" /></template></Column>
      <Column header="Na loja"><template #body="{ data: p }">{{ p.active ? (p.featured ? 'Sim, em destaque' : 'Sim') : 'Oculto' }}</template></Column>
      <Column header="Ordem" style="width: 6rem">
        <template #body="{ data: p, index }">
          <div class="order">
            <Button icon="pi pi-arrow-up" text size="small" severity="secondary" :disabled="index === 0" :aria-label="`Subir ${p.name}`" @click="move(index, -1)" />
            <Button icon="pi pi-arrow-down" text size="small" severity="secondary" :disabled="index === products!.length - 1" :aria-label="`Descer ${p.name}`" @click="move(index, 1)" />
          </div>
        </template>
      </Column>
    </DataTable>
  </div>
</template>

<style scoped>
.name { display: flex; align-items: center; gap: .9rem; font-weight: 600; text-decoration: none; }
.name:hover span { text-decoration: underline; }
.name img, .name > .pi { width: 3.5rem; height: 3.5rem; object-fit: contain; background: #fff; border-radius: 10px; }
.name > .pi { display: grid; place-items: center; font-size: 1.5rem; }
small { display: block; font-weight: 450; }
.order { display: flex; }
</style>

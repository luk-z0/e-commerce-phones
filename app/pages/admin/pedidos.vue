<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Pedidos' })
const { data: orders, refresh } = await useFetch('/api/admin/orders', { key: 'admin-orders', getCachedData: () => undefined })
const toast = useToast()
const confirm = useConfirm()
const money = useMoney()
const open = ref({})
const statuses: { value: OrderStatus, label: string }[] = [
  { value: 'NEW', label: 'Novo' }, { value: 'CONFIRMED', label: 'Confirmado' }, { value: 'SHIPPED', label: 'Enviado' }, { value: 'DONE', label: 'Entregue' }, { value: 'CANCELED', label: 'Cancelado' },
]
const when = (iso: string) => new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(iso))
async function apply(order: Order, status: OrderStatus) {
  try {
    await $fetch(`/api/admin/orders/${order.id}`, { method: 'PUT', body: { status } })
    toast.add({ severity: 'success', summary: `Pedido ${order.code} atualizado`, life: 3000 })
  }
  catch (e) { toast.add({ severity: 'error', summary: 'O pedido não mudou', detail: readError(e).message || 'Tente de novo.', life: 7000 }) }
  await Promise.all([refresh(), refreshNuxtData('overview')])
}
function change(order: Order, status: OrderStatus) {
  if (status !== 'CANCELED') return apply(order, status)
  confirm.require({
    header: `Cancelar o pedido ${order.code}?`, message: 'Os celulares voltam para o estoque.',
    acceptProps: { label: 'Cancelar pedido', severity: 'danger' }, rejectProps: { label: 'Voltar', severity: 'secondary', text: true },
    accept: () => apply(order, status),
  })
}
</script>

<template>
  <div>
    <AdminHead title="Pedidos" />
    <DataTable v-model:expanded-rows="open" :value="(orders as Order[]) ?? []" data-key="id" paginator :rows="20" :always-show-paginator="false">
      <template #empty>Nenhum pedido ainda. Eles aparecem aqui quando um cliente envia o carrinho.</template>
      <Column expander style="width: 3rem" />
      <Column header="Código" field="code" />
      <Column header="Data"><template #body="{ data: o }">{{ when(o.createdAt) }}</template></Column>
      <Column header="Cliente" field="name" />
      <Column header="Total"><template #body="{ data: o }">{{ money(o.total) }}</template></Column>
      <Column header="Situação">
        <template #body="{ data: o }"><Select :model-value="o.status" :options="statuses" option-label="label" option-value="value" size="small" :aria-label="`Situação do pedido ${o.code}`" @update:model-value="change(o, $event)" /></template>
      </Column>
      <template #expansion="{ data: o }">
        <div class="detail">
          <ul><li v-for="(i, n) in (o as Order).items" :key="n">{{ i.qty }}x {{ [i.name, i.color, i.storage].filter(Boolean).join(', ') }}: {{ money(i.price * i.qty) }}</li></ul>
          <address><a :href="`mailto:${o.email}`">{{ o.email }}</a><a :href="`tel:${o.phone.replace(/[^+\d]/g, '')}`">{{ o.phone }}</a><span>{{ o.address }}</span></address>
          <p v-if="o.note">{{ o.note }}</p>
        </div>
      </template>
    </DataTable>
  </div>
</template>

<style scoped>
.detail { display: grid; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); gap: 1.5rem; padding: .5rem 1rem 1rem; }
address { display: grid; gap: .3rem; font-style: normal; justify-items: start; }
</style>

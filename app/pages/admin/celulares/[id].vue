<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
const route = useRoute()
const id = Number(route.params.id) || 0
const empty: ProductInput = {
  slug: '', name: '', brand: '', price: 0, oldPrice: null, description: blank(), images: [], storages: [], colors: [], specs: [],
  look: { body: '#8fe3b0', frame: '#5f8f76', camera: 'dual', front: 'punch', screen: '' }, tone: 'menta', stock: 0, active: false, featured: false,
}
const { data } = await useFetch('/api/admin/products', { key: 'admin-products', getCachedData: () => undefined })
const found = data.value?.find(p => p.id === id)
if (id && !found) throw createError({ statusCode: 404, message: 'Celular não encontrado', fatal: true })
const start = clone(empty)
if (found) for (const key of Object.keys(empty) as (keyof ProductInput)[]) Object.assign(start, { [key]: found[key] })

const { draft, dirty, saving, save } = useDraft<ProductInput>(start)
const destroy = useDestroy()
useSeoMeta({ title: () => draft.value.name || 'Novo celular' })
const view = ref<View>('front')
const cameras = [{ value: 'triple', label: 'Três lentes em bloco' }, { value: 'stack', label: 'Lentes em coluna' }, { value: 'bar', label: 'Barra de lado a lado' }, { value: 'dual', label: 'Duas lentes' }, { value: 'single', label: 'Uma lente' }]
const fronts = [{ value: 'island', label: 'Ilha' }, { value: 'punch', label: 'Furo' }]
const views: { value: View, label: string }[] = [{ value: 'front', label: 'Frente' }, { value: 'camera', label: 'Câmera' }, { value: 'side', label: 'Lateral' }, { value: 'back', label: 'Traseira' }]
// O endereço acompanha o nome só enquanto o celular é novo, para não quebrar links já publicados.
watch(() => draft.value.name, (now, before) => { if (!id && draft.value.slug === slugify(before ?? '')) draft.value.slug = slugify(now) })

async function submit() {
  const saved = await save(body => $fetch<Product>(id ? `/api/admin/products/${id}` : '/api/admin/products', { method: id ? 'PUT' : 'POST', body }), 'Celular salvo')
  if (saved && !id) await navigateTo(`/admin/celulares/${saved.id}`)
}
const remove = () => destroy(draft.value.name, async () => {
  await $fetch(`/api/admin/products/${id}`, { method: 'DELETE' })
  await navigateTo('/admin/celulares')
}, 'Celular apagado')
</script>

<template>
  <form @submit.prevent="submit">
    <AdminHead :title="id ? draft.name || 'Celular' : 'Novo celular'">
      <LangToggle />
      <Button v-if="id && found?.active" as="a" :href="`/smartphones/${found.slug}`" target="_blank" label="Ver na loja" icon="pi pi-external-link" severity="secondary" text />
      <Button type="submit" :label="dirty ? 'Salvar celular' : 'Tudo salvo'" :disabled="!dirty" :loading="saving" />
    </AdminHead>

    <div class="cols">
      <div class="main">
        <section>
          <h2>Informações</h2>
          <div class="two">
            <AdminField v-slot="f" label="Nome" path="name"><InputText :id="f.id" v-model="draft.name" :invalid="f.invalid" fluid /></AdminField>
            <AdminField v-slot="f" label="Marca" path="brand"><InputText :id="f.id" v-model="draft.brand" :invalid="f.invalid" fluid /></AdminField>
          </div>
          <AdminField v-slot="f" label="Endereço da página" path="slug" :hint="`/smartphones/${draft.slug || 'nome-do-celular'}`"><InputText :id="f.id" v-model="draft.slug" :invalid="f.invalid" fluid /></AdminField>
          <TextField v-model="draft.description" label="Descrição" path="description" :rows="3" />
          <div class="three">
            <AdminField v-slot="f" label="Preço" path="price"><InputNumber v-model="draft.price" :input-id="f.id" mode="currency" currency="BRL" locale="pt-BR" :min="0" :allow-empty="false" :invalid="f.invalid" fluid /></AdminField>
            <AdminField v-slot="f" label="Preço antigo" path="oldPrice" hint="Aparece riscado."><InputNumber v-model="draft.oldPrice" :input-id="f.id" mode="currency" currency="BRL" locale="pt-BR" :min="0" fluid /></AdminField>
            <AdminField v-slot="f" label="Estoque" path="stock"><InputNumber v-model="draft.stock" :input-id="f.id" :min="0" :allow-empty="false" show-buttons fluid /></AdminField>
          </div>
        </section>

        <section>
          <h2>Fotos e opções</h2>
          <ItemList v-model="draft.images" label="Fotos" add="Adicionar foto" path="images" :max="12" :create="() => ''" inline>
            <template #default="{ i }"><MediaField v-model="draft.images[i]!" :label="i ? `Foto ${i + 1}` : 'Foto principal'" :path="`images.${i}`" /></template>
          </ItemList>
          <ItemList v-slot="{ item, i }" v-model="draft.colors" label="Cores à venda" add="Adicionar cor" path="colors" :max="10" :create="() => ({ name: blank(), hex: '#8fe3b0' })" inline>
            <TextField v-model="item.name" label="Nome" :path="`colors.${i}.name`" />
            <AdminField v-slot="f" label="Cor" :path="`colors.${i}.hex`"><input :id="f.id" v-model="item.hex" type="color"></AdminField>
          </ItemList>
          <ItemList v-slot="{ item, i }" v-model="draft.storages" label="Capacidades" add="Adicionar capacidade" path="storages" :max="8" :create="() => ({ label: '', extra: 0 })" inline>
            <AdminField v-slot="f" label="Capacidade" :path="`storages.${i}.label`"><InputText :id="f.id" v-model="item.label" placeholder="256 GB" :invalid="f.invalid" fluid /></AdminField>
            <AdminField v-slot="f" label="Acréscimo no preço" :path="`storages.${i}.extra`"><InputNumber v-model="item.extra" :input-id="f.id" mode="currency" currency="BRL" locale="pt-BR" :min="0" :allow-empty="false" fluid /></AdminField>
          </ItemList>
          <ItemList v-slot="{ item, i }" v-model="draft.specs" label="Ficha técnica" add="Adicionar item" path="specs" :max="30" :create="() => ({ label: blank(), value: blank() })" inline>
            <TextField v-model="item.label" label="Item" :path="`specs.${i}.label`" />
            <TextField v-model="item.value" label="Valor" :path="`specs.${i}.value`" />
          </ItemList>
        </section>
        <Button v-if="id" label="Apagar celular" icon="pi pi-trash" severity="danger" text class="delete" @click="remove" />
      </div>

      <aside>
        <div class="stage" :class="`tone-${draft.tone}`">
          <PhoneViewer :look="draft.look" :view="view" :idle="false" :fill="0.8" :label="`Modelo 3D de ${draft.name || 'celular'}`" />
        </div>
        <SelectButton v-model="view" :options="views" option-label="label" option-value="value" :allow-empty="false" size="small" aria-label="Lado do aparelho" />
        <section>
          <h2>Modelo 3D</h2>
          <div class="two">
            <AdminField v-slot="f" label="Corpo" path="look.body"><input :id="f.id" v-model="draft.look.body" type="color"></AdminField>
            <AdminField v-slot="f" label="Moldura" path="look.frame"><input :id="f.id" v-model="draft.look.frame" type="color"></AdminField>
          </div>
          <AdminField v-slot="f" label="Câmera traseira"><Select v-model="draft.look.camera" :label-id="f.id" :options="cameras" option-label="label" option-value="value" fluid /></AdminField>
          <AdminField label="Câmera frontal"><SelectButton v-model="draft.look.front" :options="fronts" option-label="label" option-value="value" :allow-empty="false" size="small" aria-label="Câmera frontal" /></AdminField>
          <MediaField v-model="draft.look.screen" label="Imagem na tela" path="look.screen" hint="Em pé, proporção 9:19. Sem imagem, usa um papel de parede verde." />
          <ToneField v-model="draft.tone" label="Cor do palco e do card" />
        </section>
        <section>
          <h2>Na loja</h2>
          <div class="switch"><ToggleSwitch v-model="draft.active" input-id="active" /><label for="active">À venda</label></div>
          <div class="switch"><ToggleSwitch v-model="draft.featured" input-id="featured" /><label for="featured">Em destaque</label></div>
        </section>
      </aside>
    </div>
  </form>
</template>

<style scoped>
.cols { display: grid; grid-template-columns: minmax(0, 1fr) 23rem; gap: 1.25rem; align-items: start; }
.main, aside { display: grid; gap: 1.25rem; min-width: 0; }
section { display: grid; gap: 1.1rem; padding: 1.4rem; border-radius: 18px; background: #fff; min-width: 0; }
h2 { font-size: 1.15rem; font-weight: 700; line-height: 1.2; }
.two { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
.three { display: grid; grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr)); gap: 1rem; }
.stage { height: 25rem; border-radius: 18px; }
input[type='color'] { width: 100%; height: 2.6rem; padding: .25rem; border: 1px solid #bcd0c5; border-radius: 10px; background: #fff; cursor: pointer; }
.switch { display: flex; align-items: center; gap: .7rem; font-weight: 600; }
.delete { justify-self: start; }
@media (max-width: 1100px) { .cols { grid-template-columns: minmax(0, 1fr); } aside { order: -1; } }
@media (max-width: 560px) { .two { grid-template-columns: 1fr; } }
</style>

<script setup lang="ts">
/** Campos de cada tipo de seção. O tipo vem do servidor e não muda depois de criado. */
defineProps<{ products: Product[] }>()
const section = defineModel<Section>({ required: true })
const modes = [{ value: 'all', label: 'Todos' }, { value: 'featured', label: 'Destaques' }, { value: 'manual', label: 'Escolher' }]
const views: { value: View, label: string }[] = [
  { value: 'front', label: 'Frente' }, { value: 'screen', label: 'Tela' }, { value: 'camera', label: 'Câmera de perto' }, { value: 'side', label: 'Lateral' }, { value: 'back', label: 'Traseira' },
]
</script>

<template>
  <div class="form">
    <template v-if="section.type === 'hero'">
      <AdminField v-slot="{ id, invalid }" label="Celulares no palco" path="productIds" hint="Aparecem na ordem em que você escolher. O primeiro abre a página.">
        <MultiSelect v-model="section.content.productIds" :input-id="id" :options="products" option-label="name" option-value="id" :selection-limit="6" :invalid="invalid" display="chip" :show-toggle-all="false" fluid />
      </AdminField>
      <TextField v-model="section.content.text" label="Texto" path="text" :rows="2" />
      <TextField v-model="section.content.cta" label="Botão" path="cta" />
    </template>

    <template v-else-if="section.type === 'products'">
      <TextField v-model="section.content.title" label="Título" path="title" />
      <TextField v-model="section.content.text" label="Texto" path="text" :rows="2" />
      <AdminField label="Quais celulares"><SelectButton v-model="section.content.mode" :options="modes" option-label="label" option-value="value" :allow-empty="false" size="small" /></AdminField>
      <AdminField v-if="section.content.mode === 'manual'" v-slot="{ id }" label="Escolhidos" path="productIds">
        <MultiSelect v-model="section.content.productIds" :input-id="id" :options="products" option-label="name" option-value="id" display="chip" filter fluid />
      </AdminField>
      <AdminField v-slot="{ id }" label="Máximo de cards" path="limit"><InputNumber v-model="section.content.limit" :input-id="id" :min="1" :max="24" show-buttons fluid /></AdminField>
    </template>

    <template v-else-if="section.type === 'showcase'">
      <AdminField v-slot="{ id }" label="Celular" path="productId"><Select v-model="section.content.productId" :label-id="id" :options="products" option-label="name" option-value="id" fluid /></AdminField>
      <ToneField v-model="section.content.tone" label="Cor de fundo" />
      <ItemList v-slot="{ item, i }" v-model="section.content.steps" label="Etapas, na ordem da rolagem" add="Adicionar etapa" path="steps" :max="6" :create="() => ({ title: blank(), text: blank(), view: 'front' as const })">
        <TextField v-model="item.title" label="Título" :path="`steps.${i}.title`" />
        <TextField v-model="item.text" label="Texto" :path="`steps.${i}.text`" :rows="2" />
        <AdminField v-slot="{ id }" label="O aparelho mostra"><Select v-model="item.view" :label-id="id" :options="views" option-label="label" option-value="value" fluid /></AdminField>
      </ItemList>
    </template>

    <template v-else-if="section.type === 'cards'">
      <TextField v-model="section.content.title" label="Título" path="title" />
      <ItemList v-slot="{ item, i }" v-model="section.content.cards" label="Cards" add="Adicionar card" path="cards" :max="12" :create="() => ({ icon: 'pi pi-star', title: blank(), text: blank(), image: '', link: '', tone: 'broto' as const })">
        <TextField v-model="item.title" label="Título" :path="`cards.${i}.title`" />
        <TextField v-model="item.text" label="Texto" :path="`cards.${i}.text`" :rows="2" />
        <IconField v-model="item.icon" label="Ícone" :path="`cards.${i}.icon`" />
        <MediaField v-model="item.image" label="Imagem no lugar do ícone" :path="`cards.${i}.image`" />
        <AdminField v-slot="{ id, invalid }" label="Link" :path="`cards.${i}.link`"><InputText :id="id" v-model="item.link" :invalid="invalid" placeholder="/smartphones" fluid /></AdminField>
        <ToneField v-model="item.tone" label="Cor" />
      </ItemList>
    </template>

    <template v-else-if="section.type === 'posts'">
      <TextField v-model="section.content.title" label="Título" path="title" />
      <AdminField v-slot="{ id }" label="Quantos posts" path="limit" hint="Mostra os publicados mais recentes."><InputNumber v-model="section.content.limit" :input-id="id" :min="1" :max="9" show-buttons fluid /></AdminField>
    </template>

    <template v-else-if="section.type === 'banner'">
      <TextField v-model="section.content.title" label="Título" path="title" />
      <TextField v-model="section.content.text" label="Texto" path="text" :rows="3" />
      <MediaField v-model="section.content.image" label="Imagem" path="image" />
      <TextField v-if="section.content.image" v-model="section.content.alt" label="Descrição da imagem" path="alt" hint="Lida por quem usa leitor de tela." />
      <TextField v-model="section.content.cta" label="Botão" path="cta" />
      <AdminField v-slot="{ id, invalid }" label="Link do botão" path="link"><InputText :id="id" v-model="section.content.link" :invalid="invalid" placeholder="/smartphones" fluid /></AdminField>
      <ToneField v-model="section.content.tone" label="Cor de fundo" />
    </template>

    <template v-else-if="section.type === 'faq'">
      <TextField v-model="section.content.title" label="Título" path="title" />
      <ItemList v-slot="{ item, i }" v-model="section.content.items" label="Perguntas" add="Adicionar pergunta" path="items" :max="30" :create="() => ({ q: blank(), a: blank() })">
        <TextField v-model="item.q" label="Pergunta" :path="`items.${i}.q`" />
        <TextField v-model="item.a" label="Resposta" :path="`items.${i}.a`" :rows="3" />
      </ItemList>
    </template>

    <template v-else-if="section.type === 'text'">
      <TextField v-model="section.content.title" label="Título" path="title" />
      <TextField v-model="section.content.body" label="Texto" path="body" :rows="10" hint="Aceita Markdown: ## subtítulo, **negrito**, - lista, [link](https://...)." />
    </template>
  </div>
</template>

<style scoped>
.form { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1.1rem; }
</style>

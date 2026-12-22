<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Loja e menus' })
const { store, refresh } = await useStore()
const { draft, dirty, saving, save } = useDraft<StoreSettings>(store.value)
const submit = async () => {
  if (await save(body => $fetch('/api/admin/settings', { method: 'PUT', body }), 'Loja atualizada')) await refresh()
}
const newLink = () => ({ label: blank(), to: '' })
</script>

<template>
  <form @submit.prevent="submit">
    <AdminHead title="Loja e menus">
      <LangToggle />
      <Button type="submit" :label="dirty ? 'Publicar alterações' : 'Tudo publicado'" :disabled="!dirty" :loading="saving" />
    </AdminHead>
    <div class="cols">
      <section>
        <h2>Identidade</h2>
        <AdminField v-slot="f" label="Nome da loja" path="name"><InputText :id="f.id" v-model="draft.name" :invalid="f.invalid" fluid /></AdminField>
        <MediaField v-model="draft.logo" label="Logo" path="logo" hint="Sem logo, o topo mostra o nome da loja." />
        <TextField v-model="draft.seo" label="Descrição para o Google" path="seo" :rows="2" />
      </section>
      <section>
        <h2>Aviso no alto da página</h2>
        <div class="switch"><ToggleSwitch v-model="draft.announcement.visible" input-id="notice" /><label for="notice">Mostrar o aviso</label></div>
        <TextField v-model="draft.announcement.text" label="Texto" path="announcement.text" />
        <AdminField v-slot="f" label="Link" path="announcement.link"><InputText :id="f.id" v-model="draft.announcement.link" :invalid="f.invalid" placeholder="/smartphones" fluid /></AdminField>
      </section>
      <section>
        <h2>Menu do topo</h2>
        <ItemList v-slot="{ item, i }" v-model="draft.menu" label="Links" add="Adicionar link" path="menu" :max="8" :create="newLink" inline>
          <TextField v-model="item.label" label="Nome" :path="`menu.${i}.label`" />
          <AdminField v-slot="f" label="Link" :path="`menu.${i}.to`"><InputText :id="f.id" v-model="item.to" :invalid="f.invalid" fluid /></AdminField>
        </ItemList>
      </section>
      <section>
        <h2>Rodapé</h2>
        <TextField v-model="draft.footer.text" label="Texto" path="footer.text" :rows="2" />
        <ItemList v-slot="{ item, i }" v-model="draft.footer.links" label="Links" add="Adicionar link" path="footer.links" :max="12" :create="newLink" inline>
          <TextField v-model="item.label" label="Nome" :path="`footer.links.${i}.label`" />
          <AdminField v-slot="f" label="Link" :path="`footer.links.${i}.to`"><InputText :id="f.id" v-model="item.to" :invalid="f.invalid" fluid /></AdminField>
        </ItemList>
      </section>
      <section>
        <h2>Contato</h2>
        <AdminField v-slot="f" label="E-mail" path="contact.email"><InputText :id="f.id" v-model="draft.contact.email" fluid /></AdminField>
        <AdminField v-slot="f" label="Telefone" path="contact.phone"><InputText :id="f.id" v-model="draft.contact.phone" fluid /></AdminField>
        <AdminField v-slot="f" label="Endereço" path="contact.address"><InputText :id="f.id" v-model="draft.contact.address" fluid /></AdminField>
      </section>
      <section>
        <h2>Redes sociais</h2>
        <ItemList v-slot="{ item, i }" v-model="draft.social" label="Perfis" add="Adicionar rede" path="social" :max="8" :create="() => ({ icon: 'pi pi-instagram', label: 'Instagram', url: '' })">
          <AdminField v-slot="f" label="Nome" :path="`social.${i}.label`"><InputText :id="f.id" v-model="item.label" :invalid="f.invalid" fluid /></AdminField>
          <AdminField v-slot="f" label="Endereço do perfil" :path="`social.${i}.url`"><InputText :id="f.id" v-model="item.url" :invalid="f.invalid" placeholder="https://" fluid /></AdminField>
          <IconField v-model="item.icon" label="Ícone" :path="`social.${i}.icon`" />
        </ItemList>
      </section>
    </div>
  </form>
</template>

<style scoped>
.cols { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 26rem), 1fr)); gap: 1.25rem; align-items: start; }
section { display: grid; gap: 1.1rem; padding: 1.5rem; border-radius: 18px; background: #fff; min-width: 0; }
h2 { font-size: 1.15rem; font-weight: 700; line-height: 1.2; }
.switch { display: flex; align-items: center; gap: .7rem; font-weight: 600; }
</style>

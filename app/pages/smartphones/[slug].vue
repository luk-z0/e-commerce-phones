<script setup lang="ts">
const route = useRoute()
const { t } = useI18n()
const tr = useTr()
const money = useMoney()
const cart = useCart()
const { data } = await useFetch(`/api/products/${encodeURIComponent(String(route.params.slug))}`, { key: `product-${route.params.slug}` })
if (!data.value) throw createError({ statusCode: 404, message: t('error.missing'), fatal: true })
const product = data.value

useSeoMeta({ title: product.name, description: () => tr(product.description), ogImage: product.images[0] })

const color = ref(product.colors.some(c => c.hex === product.look.body) ? product.look.body : product.colors[0]?.hex ?? '')
const storage = ref(product.storages[0]?.label ?? '')
const view = ref<View>('front')
const photo = ref(-1)
const added = ref(false)
const views: View[] = ['front', 'camera', 'side', 'back']
const price = computed(() => product.price + (product.storages.find(s => s.label === storage.value)?.extra ?? 0))
watch([color, storage], () => { added.value = false })

function show(v: View) {
  photo.value = -1
  view.value = v
}
function add() {
  const picked = product.colors.find(c => c.hex === color.value)
  cart.add({
    productId: product.id, slug: product.slug, name: product.name, image: product.images[0] ?? '',
    color: picked?.name.pt ?? '', colorLabel: picked?.name ?? { pt: '', en: '' }, storage: storage.value, price: price.value, qty: 1,
  })
  added.value = true
}
</script>

<template>
  <div>
    <section class="top">
      <div class="show" :class="`tone-${product.tone}`">
        <div class="stage">
          <PhoneViewer v-show="photo < 0" :look="product.look" :body="color" :view="view" :fallback="product.images[0]" :fill="0.82" :label="$t('viewer.label', { name: product.name })" />
          <div v-if="photo >= 0" class="photo"><img :src="product.images[photo]" :alt="$t('product.photo', { name: product.name, n: photo + 1 })"></div>
        </div>
        <div class="views" role="group" :aria-label="$t('viewer.sides')">
          <button v-for="v in views" :key="v" type="button" :aria-pressed="photo < 0 && view === v" @click="show(v)">{{ $t(`viewer.${v}`) }}</button>
          <button v-for="(src, i) in product.images" :key="src" type="button" class="thumb" :aria-pressed="photo === i" :aria-label="$t('product.photo', { name: product.name, n: i + 1 })" @click="photo = i"><img :src="src" alt=""></button>
        </div>
      </div>

      <div class="buy">
        <h1 class="display">{{ product.name }}</h1>
        <p class="lead">{{ tr(product.description) }}</p>
        <div v-if="product.colors.length" class="field tone-branco"><ColorPicks v-model="color" :colors="product.colors" :initial="product.look.body" /></div>
        <fieldset v-if="product.storages.length">
          <legend>{{ $t('product.storage') }}</legend>
          <label v-for="s in product.storages" :key="s.label"><input v-model="storage" type="radio" name="storage" :value="s.label"><span>{{ s.label }}</span></label>
        </fieldset>
        <p class="price"><s v-if="product.oldPrice"><span class="sr-only">{{ $t('product.was') }} </span>{{ money(product.oldPrice + price - product.price) }}</s>{{ money(price) }}</p>
        <div class="actions tone-branco">
          <button class="btn" type="button" :disabled="product.stock < 1" @click="add">
            <i class="pi pi-shopping-bag" aria-hidden="true" />{{ product.stock > 0 ? $t('product.add') : $t('product.soldOut') }}
          </button>
          <NuxtLink v-if="added" class="btn line" to="/carrinho">{{ $t('product.goToCart') }}</NuxtLink>
        </div>
        <p aria-live="polite" class="status">{{ added ? $t('product.added') : '' }}</p>
      </div>
    </section>

    <section v-if="product.specs.length" class="wrap block">
      <h2 class="display title">{{ $t('product.specs') }}</h2>
      <dl>
        <div v-for="(s, i) in product.specs" :key="i"><dt>{{ tr(s.label) }}</dt><dd class="display">{{ tr(s.value) }}</dd></div>
      </dl>
    </section>
  </div>
</template>

<style scoped>
.top { display: grid; grid-template-columns: 1.35fr 1fr; min-height: calc(100svh - 4.75rem); }
.show { display: flex; flex-direction: column; min-height: 36rem; }
.stage { position: relative; flex: 1; }
.photo { position: absolute; inset: 2rem; display: grid; place-items: center; background: #fff; border-radius: 28px; padding: 2rem; }
.photo img { max-height: 100%; min-height: 0; object-fit: contain; position: absolute; inset: 1.5rem; width: calc(100% - 3rem); height: calc(100% - 3rem); }
.views { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: .5rem; padding: 0 1rem 1.5rem; }
.views button { min-height: 2.75rem; padding: .4rem 1.1rem; border: 0; border-radius: 999px; background: var(--soft); color: inherit; font-weight: 600; cursor: pointer; }
.views button[aria-pressed='true'] { background: var(--btn); color: var(--btn-ink); }
.views .thumb { width: 3.25rem; height: 3.25rem; padding: .3rem; border-radius: 12px; background: #fff; }
.views .thumb[aria-pressed='true'] { background: #fff; outline: 3px solid var(--ink); }
.thumb img { width: 100%; height: 100%; object-fit: contain; }
.buy { display: grid; align-content: center; gap: 1.75rem; padding: clamp(2rem, 4vw, 4.5rem) var(--gutter); }
h1 { font-size: clamp(2.75rem, 5vw, 5rem); font-stretch: 85%; }
.field { margin-left: 0; }
fieldset { border: 0; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: .5rem; }
legend { font-weight: 600; margin-bottom: .6rem; }
label { position: relative; cursor: pointer; }
label input { position: absolute; opacity: 0; inset: 0; }
label span { display: grid; place-items: center; min-height: 3rem; padding: .4rem 1.3rem; border-radius: 14px; background: var(--menta); font-weight: 600; }
label:hover span { background: var(--broto); }
input:checked + span { background: var(--mata); color: #fff; }
input:focus-visible + span { outline: 3px solid var(--folha); outline-offset: 3px; }
.price { font-size: 2.25rem; font-weight: 700; line-height: 1.1; }
.price s { display: block; font-size: 1.1rem; font-weight: 450; }
.actions { display: flex; flex-wrap: wrap; gap: .75rem; }
.status { min-height: 1.6em; margin-top: -1rem; font-weight: 550; color: var(--folha); }
dl { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr)); gap: 2.5rem 3rem; margin-top: 3rem; }
dt { color: var(--folha); font-weight: 600; }
dd { font-size: clamp(1.5rem, 2.6vw, 2.4rem); font-stretch: 85%; margin-top: .3rem; }
@media (max-width: 900px) { .top { grid-template-columns: 1fr; } .show { min-height: 68svh; } }
</style>

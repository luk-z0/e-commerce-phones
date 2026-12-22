<script setup lang="ts">
const { t } = useI18n()
const tr = useTr()
const money = useMoney()
const { lines, total, setQty, remove, clear } = useCart()
useSeoMeta({ title: () => t('cart.title'), robots: 'noindex' })

const form = reactive({ name: '', email: '', phone: '', address: '', note: '' })
const invalid = ref<string[]>([])
const problem = ref('')
const sending = ref(false)
const done = ref<{ code: string, total: number } | null>(null)
const fields = [
  { key: 'name', type: 'text', auto: 'name' },
  { key: 'email', type: 'email', auto: 'email' },
  { key: 'phone', type: 'tel', auto: 'tel' },
  { key: 'address', type: 'text', auto: 'street-address' },
] as const

async function send() {
  if (sending.value) return
  sending.value = true
  problem.value = ''
  invalid.value = []
  try {
    done.value = await $fetch('/api/orders', { method: 'POST', body: { ...form, items: lines.value.map(({ productId, storage, color, qty }) => ({ productId, storage, color, qty })) } })
    clear()
    window.scrollTo(0, 0)
  }
  catch (e) {
    const { message, issues } = readError(e)
    invalid.value = issues.map(i => i.path)
    problem.value = issues.length ? t('cart.check') : message || t('cart.failed')
  }
  finally { sending.value = false }
}
</script>

<template>
  <section class="wrap page">
    <div v-if="done" class="done">
      <h1 class="display title">{{ $t('cart.done') }}</h1>
      <p class="lead">{{ $t('cart.doneText') }}</p>
      <p class="code display">{{ done.code }}</p>
      <p class="tone-branco"><NuxtLink class="btn" to="/smartphones">{{ $t('cart.keepLooking') }}</NuxtLink></p>
    </div>
    <template v-else>
      <h1 class="display title">{{ $t('cart.title') }}</h1>
      <div v-if="!lines.length" class="done">
        <p class="lead">{{ $t('cart.empty') }}</p>
        <p class="tone-branco"><NuxtLink class="btn" to="/smartphones">{{ $t('cart.see') }}</NuxtLink></p>
      </div>
      <div v-else class="cols">
        <ul>
          <li v-for="l in lines" :key="`${l.productId}${l.color}${l.storage}`">
            <img v-if="l.image" :src="l.image" alt="">
            <div class="what">
              <NuxtLink :to="`/smartphones/${l.slug}`" class="display">{{ l.name }}</NuxtLink>
              <p>{{ [tr(l.colorLabel), l.storage].filter(Boolean).join(', ') }}</p>
              <p class="price">{{ money(l.price * l.qty) }}</p>
            </div>
            <div class="qty">
              <InputNumber :model-value="l.qty" :min="1" :max="10" show-buttons button-layout="horizontal" :input-props="{ 'aria-label': $t('cart.qty', { name: l.name }) }" :pt="{ pcInputText: { root: { style: 'width:3rem;text-align:center' } } }" @update:model-value="setQty(l, $event)">
                <template #incrementicon><i class="pi pi-plus" /></template><template #decrementicon><i class="pi pi-minus" /></template>
              </InputNumber>
              <Button icon="pi pi-trash" severity="secondary" text :aria-label="$t('cart.remove', { name: l.name })" @click="remove(l)" />
            </div>
          </li>
        </ul>
        <form class="tone-menta" novalidate @submit.prevent="send">
          <p class="total"><span>{{ $t('cart.total') }}</span><strong class="price">{{ money(total) }}</strong></p>
          <div v-for="f in fields" :key="f.key" class="field">
            <label :for="f.key">{{ $t(`cart.${f.key}`) }}</label>
            <InputText :id="f.key" v-model="form[f.key]" :type="f.type" :autocomplete="f.auto" :invalid="invalid.includes(f.key)" fluid :aria-describedby="invalid.includes(f.key) ? `${f.key}-e` : undefined" />
            <small v-if="invalid.includes(f.key)" :id="`${f.key}-e`">{{ $t(`cart.${f.key}Error`) }}</small>
          </div>
          <div class="field"><label for="note">{{ $t('cart.note') }}</label><Textarea id="note" v-model="form.note" rows="2" maxlength="500" fluid /></div>
          <p v-if="problem" role="alert" class="problem">{{ problem }}</p>
          <button class="btn" :disabled="sending">{{ sending ? $t('cart.sending') : $t('cart.send') }}</button>
          <p>{{ $t('cart.how') }}</p>
        </form>
      </div>
    </template>
  </section>
</template>

<style scoped>
.page { padding-block: clamp(2rem, 5vw, 4rem) var(--space); min-height: 70vh; }
.cols { display: grid; grid-template-columns: 1.3fr 1fr; gap: clamp(2rem, 4vw, 4rem); margin-top: 2.5rem; align-items: start; }
li { display: grid; grid-template-columns: 7rem 1fr auto; gap: 1.25rem; align-items: center; padding-block: 1.25rem; border-bottom: 2px solid var(--menta); }
li img { width: 7rem; height: 7rem; object-fit: contain; }
.what { grid-column: 2; }
.what a { font-size: 1.6rem; text-decoration: none; }
.what .price { font-weight: 700; }
.qty { display: flex; align-items: center; }
form { display: grid; gap: 1.1rem; padding: clamp(1.25rem, 3vw, 2.5rem); border-radius: 28px; }
.total { display: flex; justify-content: space-between; align-items: baseline; }
.total strong { font-size: 2rem; }
.field { display: grid; gap: .35rem; }
.field label { font-weight: 600; }
small, .problem { color: #a11c1c; font-weight: 550; }
.done { display: grid; justify-items: start; gap: 1.5rem; margin-top: 1.5rem; }
.code { font-size: clamp(2.5rem, 8vw, 6rem); font-stretch: 130%; color: var(--folha); }
@media (max-width: 900px) { .cols { grid-template-columns: 1fr; } }
@media (max-width: 560px) { li { grid-template-columns: 5rem 1fr; } li img { width: 5rem; height: 5rem; } .qty { grid-column: 1 / -1; justify-content: space-between; } }
</style>

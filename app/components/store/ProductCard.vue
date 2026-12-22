<script setup lang="ts">
defineProps<{ product: Product }>()
const money = useMoney()
</script>

<template>
  <NuxtLink :to="`/smartphones/${product.slug}`" class="card" :class="`tone-${product.tone}`">
    <div class="photo">
      <img v-if="product.images[0]" :src="product.images[0]" :alt="product.name" loading="lazy">
      <i v-else class="pi pi-mobile" aria-hidden="true" />
    </div>
    <div class="body">
      <h3 class="display">{{ product.name }}</h3>
      <p>{{ product.brand }}</p>
      <p v-if="product.stock > 0" class="price">
        <s v-if="product.oldPrice"><span class="sr-only">{{ $t('product.was') }} </span>{{ money(product.oldPrice) }}</s> {{ money(product.price) }}
      </p>
      <p v-else class="price">{{ $t('product.soldOut') }}</p>
    </div>
  </NuxtLink>
</template>

<style scoped>
.card { display: flex; flex-direction: column; min-width: 0; border-radius: 28px; overflow: hidden; text-decoration: none; padding: .75rem; }
.photo { display: grid; place-items: center; aspect-ratio: 1; padding: 1.5rem; background: #fff; border-radius: 18px; color: var(--folha); }
.photo img { width: 100%; height: 100%; object-fit: contain; }
.photo .pi { font-size: 5rem; }
.body { display: grid; grid-template-columns: 1fr auto; align-items: baseline; gap: .35rem 1rem; padding: 1.25rem .75rem .75rem; }
h3 { grid-column: 1 / -1; font-size: clamp(1.75rem, 2.6vw, 2.6rem); font-stretch: 78%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding-bottom: .1em; transition: font-stretch .4s ease-out; }
.card:hover h3, .card:focus-visible h3 { font-stretch: 108%; }
.card:focus-visible { border-radius: 28px; outline-color: var(--folha); }
.price { font-weight: 700; font-size: 1.2rem; }
s { font-weight: 450; font-size: 1rem; margin-right: .35rem; }
</style>

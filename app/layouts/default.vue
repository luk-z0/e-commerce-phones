<template>
  <a href="#conteudo" class="skip">{{ $t('nav.skip') }}</a>
  <StoreHeader />
  <main id="conteudo"><slot /></main>
  <StoreFooter />
</template>

<style scoped>
.skip { position: fixed; z-index: 60; top: .5rem; left: .5rem; padding: .7rem 1.1rem; background: var(--tinta); color: #fff; border-radius: 999px; transform: translateY(-200%); }
.skip:focus { transform: none; }
</style>

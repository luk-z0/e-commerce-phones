// Lê o carrinho só depois de toda a página hidratar, para o HTML do servidor e o do navegador baterem.
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hooks.hookOnce('app:suspense:resolve', () => useCart().load())
})

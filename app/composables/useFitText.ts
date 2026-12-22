/**
 * Ajusta a largura variável da fonte (e, se preciso, o corpo) para o texto preencher a linha.
 * Antes do JavaScript, vale a estimativa por número de letras de fitEstimate().
 */
export const fitEstimate = (text: string) => ({ '--letters': Math.max(4, text.length) })

export function useFitText(el: Ref<HTMLElement | null>, text: () => string) {
  let observer: ResizeObserver | undefined
  function fit() {
    const node = el.value
    if (!node?.parentElement) return
    const box = getComputedStyle(node.parentElement)
    const room = node.parentElement.clientWidth - parseFloat(box.paddingLeft) - parseFloat(box.paddingRight)
    const max = Math.min(window.innerHeight * 0.36, 380)
    const width = (size: number, stretch: number) => {
      node.style.fontSize = `${size}px`
      node.style.fontStretch = `${stretch}%`
      return node.scrollWidth
    }
    node.style.width = 'max-content'
    let low = 50, high = 150
    if (width(max, 50) > room) width(Math.floor(max * room / node.scrollWidth), 50)
    else {
      for (let i = 0; i < 8; i++) {
        const mid = (low + high) / 2
        if (width(max, mid) > room) high = mid
        else low = mid
      }
      width(max, Math.floor(low))
    }
    node.style.width = ''
  }
  onMounted(() => {
    observer = new ResizeObserver(fit)
    observer.observe(el.value!.parentElement!)
    document.fonts.ready.then(fit)
  })
  onBeforeUnmount(() => observer?.disconnect())
  watch(text, () => nextTick(fit))
}

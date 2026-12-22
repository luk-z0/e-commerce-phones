/** Configurações da loja, carregadas uma vez e usadas em todas as páginas. */
export async function useStore() {
  const { data, refresh } = await useFetch('/api/store', { key: 'store' })
  return {
    store: computed(() => data.value!.settings),
    /** Cor inicial de cada página, conhecida antes de renderizar o topo. */
    pageTone: (path: string): Tone => data.value!.tones[path] ?? (path.startsWith('/blog/') ? 'menta' : 'branco'),
    googleLogin: computed(() => data.value!.googleLogin),
    refresh,
  }
}

/** tr(campo) devolve o texto no idioma atual, com o português como reserva. */
export function useTr() {
  const { locale } = useI18n()
  return (value?: L10n | null) => (locale.value === 'en' && value?.en.trim()) || value?.pt || ''
}

export function useMoney() {
  const { locale } = useI18n()
  return (value: number) => new Intl.NumberFormat(locale.value, { style: 'currency', currency: 'BRL' }).format(value)
}

export function useDate() {
  const { locale } = useI18n()
  return (iso: string | null) => iso ? new Intl.DateTimeFormat(locale.value, { dateStyle: 'long', timeZone: 'America/Sao_Paulo' }).format(new Date(iso)) : ''
}

/** Cor do topo enquanto o cliente troca de celular no palco. Sem valor, vale a cor da página. */
export const useHeaderTone = () => useState<Tone | null>('header-tone', () => null)

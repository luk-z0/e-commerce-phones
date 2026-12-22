import type { InjectionKey, MaybeRefOrGetter } from 'vue'

export type AdminLang = 'pt' | 'en'
/** Idioma que os campos de texto do painel estão editando. */
export const useAdminLang = () => useState<AdminLang>('admin-lang', () => 'pt')

export const blank = (): L10n => ({ pt: '', en: '' })
export const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value))

const ISSUES: InjectionKey<Ref<FieldIssue[]>> = Symbol('issues')
export const useIssues = () => inject(ISSUES, ref([]))

/**
 * Rascunho de um formulário: guarda alterações, avisa antes de sair sem salvar,
 * envia e distribui os erros de validação pelos campos.
 */
export function useDraft<T extends object>(initial: T) {
  const draft = ref(clone(initial)) as Ref<T>
  const saved = ref(JSON.stringify(initial))
  const issues = ref<FieldIssue[]>([])
  const saving = ref(false)
  const dirty = computed(() => JSON.stringify(draft.value) !== saved.value)
  const toast = useToast()
  provide(ISSUES, issues)

  const reset = (value: T) => {
    draft.value = clone(value)
    saved.value = JSON.stringify(value)
    issues.value = []
  }
  async function save<R>(send: (body: T) => Promise<R>, done: string): Promise<R | undefined> {
    saving.value = true
    issues.value = []
    try {
      const result = await send(clone(draft.value))
      saved.value = JSON.stringify(draft.value)
      toast.add({ severity: 'success', summary: done, life: 3000 })
      return result
    }
    catch (e) {
      const { message, issues: found } = readError(e)
      issues.value = found
      toast.add({ severity: 'error', summary: 'Não foi salvo', detail: message || 'Verifique sua conexão e tente de novo.', life: 7000 })
    }
    finally { saving.value = false }
  }
  const leave = () => !dirty.value || window.confirm('Há alterações não salvas. Sair e descartar?')
  onBeforeRouteLeave(leave)
  const warn = (e: BeforeUnloadEvent) => { if (dirty.value) e.preventDefault() }
  onMounted(() => window.addEventListener('beforeunload', warn))
  onBeforeUnmount(() => window.removeEventListener('beforeunload', warn))
  return { draft, dirty, issues, saving, save, reset, leave }
}

/** Pede confirmação e executa uma ação que não dá para desfazer. */
export function useDestroy() {
  const confirm = useConfirm()
  const toast = useToast()
  return (what: string, run: () => Promise<unknown>, done: string) => confirm.require({
    header: `Apagar ${what}?`,
    message: 'Não dá para desfazer.',
    acceptProps: { label: 'Apagar', severity: 'danger' },
    rejectProps: { label: 'Cancelar', severity: 'secondary', text: true },
    accept: async () => {
      try {
        await run()
        toast.add({ severity: 'success', summary: done, life: 3000 })
      }
      catch (e) {
        toast.add({ severity: 'error', summary: 'Não foi apagado', detail: readError(e).message || 'Tente de novo.', life: 9000 })
      }
    },
  })
}

export const toneOptions = TONES.map(value => ({ value, label: TONE_LABELS[value] }))
export type Path = MaybeRefOrGetter<string>

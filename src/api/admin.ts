import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { pedir } from './cliente'
import { CHAVE_CONTA } from './consultas'
import type { Admin, Conta, DadosDaQuestao, Equipe, PaginaDeQuestoes, QuestaoReportada } from './tipos'

const CHAVE_QUESTOES = ['admin', 'questoes']
const CHAVE_REPORTES = ['admin', 'reportes']
const CHAVE_EQUIPE = ['admin', 'equipe']

export const useQuestoes = (pagina: number, topico: string) =>
  useQuery({
    queryKey: [...CHAVE_QUESTOES, pagina, topico],
    queryFn: () => {
      const filtro = new URLSearchParams({ pagina: String(pagina) })
      if (topico) filtro.set('topico', topico)
      return pedir<PaginaDeQuestoes>(`/admin/questoes?${filtro}`)
    },
    placeholderData: keepPreviousData,
    // Outra pessoa da equipe pode ter mudado a lista
    staleTime: 0,
  })

/** Os que uma questão pode ter, mesmo sem nenhuma ainda. A lista é fixa e fica no backend. */
export const useTopicosPermitidos = () =>
  useQuery({
    queryKey: ['admin', 'topicos'],
    queryFn: async () => (await pedir<{ topicos: string[] }>('/admin/questoes/topicos')).topicos,
    staleTime: Infinity,
  })

/** Toda mudança nas questões também muda os tópicos que o aluno vê e pode encerrar reportes. */
function useMudancaNasQuestoes<Entrada, Saida>(mutationFn: (entrada: Entrada) => Promise<Saida>) {
  const consultas = useQueryClient()
  return useMutation({
    mutationFn,
    // Deu certo com a conta marcada como sem acesso: a pessoa entrou de novo em outra aba
    onSuccess: () => {
      if (!consultas.getQueryData<Conta>(CHAVE_CONTA)?.admin) consultas.invalidateQueries({ queryKey: CHAVE_CONTA })
    },
    onSettled: () => {
      consultas.invalidateQueries({ queryKey: CHAVE_QUESTOES })
      consultas.invalidateQueries({ queryKey: CHAVE_REPORTES })
      consultas.invalidateQueries({ queryKey: ['topicos'] })
    },
  })
}

/** Sem `id`, cria. Com `id`, edita: a questão antiga é desativada e a resposta traz o id da nova. */
export const useSalvarQuestao = (id?: number) =>
  useMudancaNasQuestoes((dados: DadosDaQuestao) =>
    pedir<{ id: number }>(id ? `/admin/questoes/${id}` : '/admin/questoes', { metodo: id ? 'PUT' : 'POST', corpo: dados }),
  )

export const useDesativarQuestao = () =>
  useMudancaNasQuestoes((id: number) => pedir<void>(`/admin/questoes/${id}`, { metodo: 'DELETE' }))

export const useImportarQuestoes = () =>
  useMudancaNasQuestoes(({ texto, tipo }: { texto: string; tipo: 'text/csv' | 'application/json' }) =>
    pedir<{ importadas: number }>('/admin/questoes/importar', { metodo: 'POST', corpo: texto, tipo }),
  )

export const useReportes = (pagina: number) =>
  useQuery({
    queryKey: [...CHAVE_REPORTES, pagina],
    queryFn: () => pedir<PaginaDeQuestoes<QuestaoReportada>>(`/admin/reportes?pagina=${pagina}`),
    placeholderData: keepPreviousData,
    // Pode chegar um reporte novo a qualquer momento
    staleTime: 0,
  })

export function useEncerrarReportes() {
  const consultas = useQueryClient()
  return useMutation({
    mutationFn: (reportes: number[]) => pedir<void>('/admin/reportes/encerrar', { metodo: 'POST', corpo: { reportes } }),
    onSettled: () => consultas.invalidateQueries({ queryKey: CHAVE_REPORTES }),
  })
}

export const useEquipe = () =>
  useQuery({ queryKey: CHAVE_EQUIPE, queryFn: () => pedir<Equipe>('/admin/equipe'), staleTime: 0 })

function useMudancaNaEquipe<Entrada, Saida>(mutationFn: (entrada: Entrada) => Promise<Saida>) {
  const consultas = useQueryClient()
  return useMutation({ mutationFn, onSettled: () => consultas.invalidateQueries({ queryKey: CHAVE_EQUIPE }) })
}

export const useAdicionarAdmin = () =>
  useMudancaNaEquipe((email: string) => pedir<Admin>('/admin/equipe', { metodo: 'POST', corpo: { email } }))

export const useRemoverAdmin = () =>
  useMudancaNaEquipe((id: number) => pedir<void>(`/admin/equipe/${id}`, { metodo: 'DELETE' }))

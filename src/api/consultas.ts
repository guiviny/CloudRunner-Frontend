import { MutationCache, type Query, QueryCache, QueryClient, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { ErroDaApi, pedir, pedirComResposta } from './cliente'
import type { Conta, PosicaoRanking, ProvaIniciada, Resposta, Resultado, ResumoProva, Topico } from './tipos'

export const CHAVE_CONTA = ['eu']
export const LINK_DE_LOGIN = '/api/auth/google'

/**
 * A sessão pode vencer, ou a pessoa pode sair da equipe, com a tela aberta: confere a conta de novo.
 * Só a conta: refazer também o que é do aluno receberia outro 401 e voltaria aqui, em laço.
 */
const aoFalhar = (e: Error) => {
  if (e instanceof ErroDaApi && (e.status === 401 || e.status === 403))
    clienteDeConsultas.invalidateQueries({ queryKey: CHAVE_CONTA, exact: true })
}

export const clienteDeConsultas: QueryClient = new QueryClient({
  queryCache: new QueryCache({ onError: aoFalhar }),
  mutationCache: new MutationCache({ onError: aoFalhar }),
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      // Só vale repetir quando a falha é de conexão ou do servidor
      retry: (tentativas, e) => tentativas < 2 && (!(e instanceof ErroDaApi) || e.status === 0 || e.status >= 500),
    },
  },
})

/** Sair, a sessão vencer ou entrar com outra conta em outra aba: o que era do aluno anterior sai do cache. */
let ultimoEmail: string | null | undefined
clienteDeConsultas.getQueryCache().subscribe(evento => {
  if (evento.type !== 'updated' || evento.action.type !== 'success') return
  if (evento.query.queryKey.length !== 1 || evento.query.queryKey[0] !== CHAVE_CONTA[0]) return
  const email = (evento.query.state.data as Conta | null)?.email ?? null
  if (ultimoEmail !== undefined && email !== ultimoEmail) esquecerDadosDoAluno(email !== null)
  ultimoEmail = email
})

function esquecerDadosDoAluno(outraContaEntrou: boolean) {
  const doAluno = { queryKey: CHAVE_CONTA, predicate: (q: Query) => q.queryKey.length > CHAVE_CONTA.length }
  // O que está na tela é buscado de novo, já para a conta nova. Sem conta, a tela some e não há o que buscar
  if (outraContaEntrou) clienteDeConsultas.resetQueries({ ...doAluno, type: 'active' })
  clienteDeConsultas.removeQueries(outraContaEntrou ? { ...doAluno, type: 'inactive' } : doAluno)
  // O painel aberto continua: a pessoa pode estar no meio de uma questão
  clienteDeConsultas.removeQueries({ queryKey: ['admin'], type: 'inactive' })
}

const CONSULTA_DA_CONTA = {
  queryKey: CHAVE_CONTA,
  queryFn: () =>
    pedir<Conta>('/eu').catch(e => {
      if (e instanceof ErroDaApi && e.status === 401) return null
      throw e
    }),
}

/** `data` é null para visitantes. */
export const useConta = () => useQuery(CONSULTA_DA_CONTA)

/** Pergunta à API agora. Sem resposta, vale o que já se sabia; undefined se não se sabia nada. */
export const conferirConta = (): Promise<Conta | null | undefined> =>
  clienteDeConsultas
    .fetchQuery({ ...CONSULTA_DA_CONTA, staleTime: 0, retry: false, networkMode: 'always' })
    .catch(() => clienteDeConsultas.getQueryData<Conta | null>(CHAVE_CONTA))

/**
 * Para telas que só podem aparecer para o dono: `conferindo` fica ligado até a primeira resposta sobre a conta.
 * Uma falha também o desliga, para a falta de conexão não esconder a prova do próprio aluno.
 */
export function useContaConferida() {
  const { data: conta, isPending, fetchStatus, failureCount } = useConta()
  const esperando = isPending && fetchStatus === 'fetching' && failureCount === 0
  const [conferida, setConferida] = useState(false)
  if (!esperando && !conferida) setConferida(true)
  return { conta, conferindo: esperando && !conferida }
}

// A API deixa o navegador guardar estas duas por 1 minuto. Sem isto, atualizar logo depois de uma prova traria a cópia antiga
const SEM_COPIA_DO_NAVEGADOR = { cache: 'no-cache' } as const

export const useTopicos = () =>
  useQuery({ queryKey: ['topicos'], queryFn: async () => (await pedir<{ topicos: Topico[] }>('/topicos', SEM_COPIA_DO_NAVEGADOR)).topicos })

export const useRanking = () =>
  useQuery({ queryKey: ['ranking'], queryFn: async () => (await pedir<{ ranking: PosicaoRanking[] }>('/ranking', SEM_COPIA_DO_NAVEGADOR)).ranking })

export const useHistorico = () =>
  useQuery({
    queryKey: ['eu', 'provas'],
    queryFn: async () => (await pedir<{ provas: ResumoProva[] }>('/eu/provas')).provas,
  })

export const iniciarProva = (quantidade: number, topicos: string[]) =>
  pedirComResposta<ProvaIniciada>('/provas', { metodo: 'POST', corpo: { quantidade, topicos } })

export const finalizarProva = (id: string, respostas: Resposta[]) =>
  pedir<Resultado>(`/provas/${encodeURIComponent(id)}/finalizar`, { metodo: 'POST', corpo: { respostas } })

export const mudarApelido = (apelido: string) =>
  pedir<{ apelido: string }>('/eu', { metodo: 'PATCH', corpo: { apelido } })

export const sair = () => pedir<void>('/auth/sair', { metodo: 'POST' })
export const excluirConta = () => pedir<void>('/eu', { metodo: 'DELETE' })

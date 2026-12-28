import type { Dificuldade } from '../../api/tipos'

/** Relação do aluno com a questão. Só existe para quem está logado. */
export const SITUACOES = ['ineditas', 'erradas', 'favoritas'] as const
export type Situacao = (typeof SITUACOES)[number]

/** Listas vazias e situação ausente não filtram nada. */
export interface FiltroDeTreino {
  topicos: string[]
  dificuldades: Dificuldade[]
  situacao?: Situacao
}

export interface PedidoDeTreino extends FiltroDeTreino {
  quantidade: number
}

/** Tamanho do treino iniciado direto de uma lista, sem passar pelo formulário. */
const MAXIMO_POR_TREINO = 10

export const tamanhoDoTreino = (questoesNaLista: number) => Math.min(questoesNaLista, MAXIMO_POR_TREINO)

export const alternarDificuldade = (escolhidas: Dificuldade[], dificuldade: Dificuldade): Dificuldade[] =>
  escolhidas.includes(dificuldade) ? escolhidas.filter(d => d !== dificuldade) : [...escolhidas, dificuldade]

const SEM_QUESTOES_NA_SITUACAO: Record<Situacao, string> = {
  ineditas: 'Você já respondeu a todas as questões.',
  erradas: 'Você não tem erros pendentes.',
  favoritas: 'Você ainda não tem questões favoritas.',
}

/** Explica por que o sorteio voltou vazio. */
export function motivoDeNaoHaverQuestoes({ topicos, dificuldades, situacao }: FiltroDeTreino): string {
  if (!situacao && !dificuldades.length) return 'Não há questões para os tópicos escolhidos.'
  if (situacao && !dificuldades.length && !topicos.length) return SEM_QUESTOES_NA_SITUACAO[situacao]
  return 'Nenhuma questão atende a todos os filtros. Tire algum e tente de novo.'
}

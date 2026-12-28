import type { DiaDeAtividade } from './atividade'

export interface Ofensiva {
  /** Hoje em Brasília, em AAAA-MM-DD. */
  hoje: string
  /** Dias seguidos até hoje ou, se hoje ainda não houve atividade, até ontem. */
  atual: number
  recorde: number
  respondeuHoje: boolean
  dias: DiaDeAtividade[]
}

export type EstadoDaOfensiva = 'nunca' | 'garantida' | 'em-risco' | 'perdida'

export function estadoDaOfensiva({ atual, recorde, respondeuHoje }: Ofensiva): EstadoDaOfensiva {
  if (respondeuHoje) return 'garantida'
  if (atual > 0) return 'em-risco'
  return recorde > 0 ? 'perdida' : 'nunca'
}

export const FRASES: Record<EstadoDaOfensiva, string> = {
  nunca: 'Responda uma questão para começar sua ofensiva.',
  garantida: 'Você já estudou hoje. Volte amanhã para continuar.',
  'em-risco': 'Responda uma questão hoje para não perder a sequência.',
  perdida: 'Sua sequência terminou. Responda uma questão hoje para começar outra.',
}

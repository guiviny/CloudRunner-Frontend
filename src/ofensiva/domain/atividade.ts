import { contar } from './textos'

export interface DiaDeAtividade {
  /** Em AAAA-MM-DD. */
  dia: string
  /** Questões respondidas no dia, no treino e em provas entregues. */
  respostas: number
}

export const NIVEIS = [0, 1, 2, 3, 4] as const
export type Nivel = (typeof NIVEIS)[number]

export function nivelDeAtividade(respostas: number): Nivel {
  if (respostas >= 40) return 4
  if (respostas >= 20) return 3
  if (respostas >= 10) return 2
  return respostas >= 1 ? 1 : 0
}

const DATA = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeZone: 'UTC' })

/** "12 questões em 25 de dezembro de 2026". */
export function descreverDia({ dia, respostas }: DiaDeAtividade): string {
  const questoes = respostas ? contar(respostas, 'questão', 'questões') : 'Nenhuma questão'
  return `${questoes} em ${DATA.format(new Date(dia))}`
}

export function resumirAno(dias: DiaDeAtividade[]): string {
  const ativos = dias.filter(d => d.respostas > 0)
  if (!ativos.length) return 'Nenhuma questão respondida no último ano.'
  const total = ativos.reduce((soma, d) => soma + d.respostas, 0)
  return `${contar(total, 'questão respondida', 'questões respondidas')} em ${contar(ativos.length, 'dia', 'dias')} no último ano.`
}

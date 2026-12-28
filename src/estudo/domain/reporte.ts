import type { Motivo } from '../../api/tipos'

export interface Reporte {
  motivo: Motivo
  comentario: string
}

export const MAXIMO_DO_COMENTARIO = 1000

/** Na ordem em que aparecem para o aluno. */
export const NOME_DO_MOTIVO: Record<Motivo, string> = {
  gabarito: 'Gabarito errado',
  enunciado: 'Enunciado confuso',
  escrita: 'Erro de escrita',
  desatualizada: 'Conteúdo desatualizado',
  outro: 'Outro',
}
export const MOTIVOS = Object.keys(NOME_DO_MOTIVO) as Motivo[]
/** Durante a prova, o aluno ainda não viu o gabarito. */
export const MOTIVOS_NA_PROVA = MOTIVOS.filter(m => m !== 'gabarito')

/** Repete as regras do backend para avisar antes de enviar. Quem decide continua sendo ele. */
export function problemaDoReporte({ motivo, comentario }: { motivo?: Motivo; comentario: string }): string | null {
  if (!motivo) return 'Escolha o motivo.'
  if (motivo === 'outro' && !comentario.trim()) return 'Conte no comentário qual é o problema.'
  return null
}

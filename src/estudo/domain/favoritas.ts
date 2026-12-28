import type { Questao } from '../../api/tipos'

export type QuestaoFavorita = Pick<Questao, 'id' | 'topico' | 'enunciado'>

export const ehFavorita = (favoritas: QuestaoFavorita[], id: number) => favoritas.some(f => f.id === id)

/** A marcada por último vem primeiro, como na API. */
export const incluirFavorita = (favoritas: QuestaoFavorita[], { id, topico, enunciado }: QuestaoFavorita): QuestaoFavorita[] =>
  ehFavorita(favoritas, id) ? favoritas : [{ id, topico, enunciado }, ...favoritas]

export const retirarFavorita = (favoritas: QuestaoFavorita[], id: number) => favoritas.filter(f => f.id !== id)

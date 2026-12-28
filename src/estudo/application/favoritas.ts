import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { incluirFavorita, type QuestaoFavorita, retirarFavorita } from '../domain/favoritas'
import { useRepositorioDeEstudo } from './repositorio'

const CHAVE = ['eu', 'favoritas']

export function useFavoritas() {
  const repositorio = useRepositorioDeEstudo()
  return useQuery({ queryKey: CHAVE, queryFn: () => repositorio.listarFavoritas() })
}

interface Mudanca {
  questao: QuestaoFavorita
  favorita: boolean
}

/** Mostra a mudança na hora e a desfaz se a API recusar. */
export function useMudarFavorita() {
  const repositorio = useRepositorioDeEstudo()
  const consultas = useQueryClient()
  return useMutation({
    mutationFn: ({ questao, favorita }: Mudanca) =>
      favorita ? repositorio.marcarFavorita(questao.id) : repositorio.desmarcarFavorita(questao.id),
    onMutate: async ({ questao, favorita }) => {
      await consultas.cancelQueries({ queryKey: CHAVE })
      const anteriores = consultas.getQueryData<QuestaoFavorita[]>(CHAVE)
      if (anteriores)
        consultas.setQueryData(CHAVE, favorita ? incluirFavorita(anteriores, questao) : retirarFavorita(anteriores, questao.id))
      return { anteriores }
    },
    onError: (_erro, _mudanca, contexto) => consultas.setQueryData(CHAVE, contexto?.anteriores),
    onSettled: () => consultas.invalidateQueries({ queryKey: CHAVE }),
  })
}

import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import type { Resposta } from '../../api/tipos'
import type { PedidoDeTreino } from '../domain/treino'
import { useRepositorioDeEstudo } from './repositorio'

export function useTreino() {
  const repositorio = useRepositorioDeEstudo()
  return useMutation({ mutationFn: (pedido: PedidoDeTreino) => repositorio.sortear(pedido) })
}

/** Corrige uma resposta por vez e conta os acertos da sessão. */
export function useCorrecao() {
  const repositorio = useRepositorioDeEstudo()
  const [acertos, setAcertos] = useState(0)
  const correcao = useMutation({
    mutationFn: (resposta: Resposta) => repositorio.responder(resposta),
    onSuccess: ({ acertou }) => setAcertos(n => n + (acertou ? 1 : 0)),
  })
  return { correcao, acertos }
}

/** Questões que o aluno errou na última vez que respondeu. */
export function useErradas(pagina: number, topico: string) {
  const repositorio = useRepositorioDeEstudo()
  return useQuery({
    queryKey: ['eu', 'erradas', pagina, topico],
    queryFn: () => repositorio.listarErradas(pagina, topico),
    placeholderData: keepPreviousData,
    // Muda a cada resposta no estudo ou na prova
    staleTime: 0,
  })
}

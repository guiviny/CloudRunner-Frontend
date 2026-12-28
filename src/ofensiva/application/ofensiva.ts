import { useQuery } from '@tanstack/react-query'
import { useRepositorioDaOfensiva } from './repositorio'

export function useOfensiva() {
  const repositorio = useRepositorioDaOfensiva()
  return useQuery({
    // Dentro de 'eu', sai do cache junto com a conta
    queryKey: ['eu', 'ofensiva'],
    queryFn: () => repositorio.consultar(),
    // Muda a cada resposta no estudo ou na prova
    staleTime: 0,
  })
}

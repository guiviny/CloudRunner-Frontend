import { useQuery } from '@tanstack/react-query'
import { useRepositorioDeEstudo } from './repositorio'

export function useAcertoPorTopico() {
  const repositorio = useRepositorioDeEstudo()
  return useQuery({
    // Dentro de 'eu', sai do cache junto com a conta
    queryKey: ['eu', 'desempenho'],
    queryFn: () => repositorio.consultarAcertoPorTopico(),
    // Muda a cada resposta no estudo ou na prova
    staleTime: 0,
  })
}

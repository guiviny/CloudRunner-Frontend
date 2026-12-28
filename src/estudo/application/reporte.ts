import { useMutation } from '@tanstack/react-query'
import type { Reporte } from '../domain/reporte'
import { useRepositorioDeEstudo } from './repositorio'

export function useReportar(questaoId: number) {
  const repositorio = useRepositorioDeEstudo()
  return useMutation({ mutationFn: (reporte: Reporte) => repositorio.reportar(questaoId, reporte) })
}

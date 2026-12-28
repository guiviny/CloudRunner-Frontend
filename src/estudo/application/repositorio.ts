import { createContext, useContext } from 'react'
import type { RepositorioDeEstudo } from './portas'

/** Recebe a implementação em main.tsx, para as telas e os casos de uso não dependerem dela. */
export const ContextoDoEstudo = createContext<RepositorioDeEstudo | null>(null)

export function useRepositorioDeEstudo(): RepositorioDeEstudo {
  const repositorio = useContext(ContextoDoEstudo)
  if (!repositorio) throw new Error('Falta o ContextoDoEstudo em volta desta tela')
  return repositorio
}

import { createContext, useContext } from 'react'
import type { RepositorioDaOfensiva } from './portas'

/** Recebe a implementação em main.tsx, para as telas e os casos de uso não dependerem dela. */
export const ContextoDaOfensiva = createContext<RepositorioDaOfensiva | null>(null)

export function useRepositorioDaOfensiva(): RepositorioDaOfensiva {
  const repositorio = useContext(ContextoDaOfensiva)
  if (!repositorio) throw new Error('Falta o ContextoDaOfensiva em volta desta tela')
  return repositorio
}

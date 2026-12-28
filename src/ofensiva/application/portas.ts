import type { Ofensiva } from '../domain/ofensiva'

/** O que o caso de uso precisa de fora. Quem implementa é a pasta infrastructure. */
export interface RepositorioDaOfensiva {
  consultar(): Promise<Ofensiva>
}

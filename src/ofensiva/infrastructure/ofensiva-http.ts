import { pedir } from '../../api/cliente'
import type { RepositorioDaOfensiva } from '../application/portas'
import type { Ofensiva } from '../domain/ofensiva'

export const ofensivaHttp: RepositorioDaOfensiva = {
  consultar: () => pedir<Ofensiva>('/ofensiva'),
}

import type { ReactNode } from 'react'
import { LINK_DE_LOGIN, useConta } from '../../api/consultas'
import { Pagina } from '../../componentes/Layout'
import { Aviso, Carregando, Erro } from '../../componentes/Painel'

/** `motivo` completa a frase "Entre com sua conta Google ...". */
export function ExigeLogin({ titulo, motivo, children }: { titulo: string; motivo: string; children: ReactNode }) {
  const conta = useConta()
  if (conta.data) return children
  return (
    <Pagina titulo={titulo}>
      {conta.isPending && <Carregando />}
      {conta.isError && <Erro erro={conta.error} tentarDeNovo={() => conta.refetch()} />}
      {conta.data === null && (
        <Aviso>
          <p>
            <a href={LINK_DE_LOGIN}>Entre com sua conta Google</a> {motivo}
          </p>
        </Aviso>
      )}
    </Pagina>
  )
}

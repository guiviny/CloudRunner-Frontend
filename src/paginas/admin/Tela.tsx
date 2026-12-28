import type { ReactNode } from 'react'
import estilos from './Admin.module.css'

/** Cabeçalho comum das telas do painel, com a ação principal à direita. */
export function Tela({ titulo, descricao, acao, children }: { titulo: string; descricao?: ReactNode; acao?: ReactNode; children: ReactNode }) {
  return (
    <div className={estilos.tela}>
      <title>{`${titulo} | Admin CloudRunner`}</title>
      <header className={estilos.cabecalho}>
        <div>
          <h1>{titulo}</h1>
          {descricao && <p>{descricao}</p>}
        </div>
        {acao}
      </header>
      {children}
    </div>
  )
}

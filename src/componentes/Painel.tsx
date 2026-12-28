import type { ReactNode } from 'react'
import { ErroDaApi } from '../api/cliente'
import { Botao } from './Botao'
import estilos from './Painel.module.css'

export function Painel({ titulo, children }: { titulo?: string; children: ReactNode }) {
  return (
    <section className={estilos.painel}>
      {titulo && <h2>{titulo}</h2>}
      {children}
    </section>
  )
}

export function Aviso({ children }: { children: ReactNode }) {
  return <div className={`${estilos.painel} ${estilos.aviso} ${estilos.info}`}>{children}</div>
}

export function Erro({ erro, tentarDeNovo }: { erro: unknown; tentarDeNovo?: () => void }) {
  const conhecido = erro instanceof ErroDaApi ? erro : null
  return (
    <div className={`${estilos.painel} ${estilos.aviso} ${estilos.erro}`} role="alert">
      <strong>{conhecido?.message ?? 'Algo deu errado nesta tela'}</strong>
      {!!conhecido?.detalhes.length && (
        <ul>
          {conhecido.detalhes.map(d => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      )}
      {tentarDeNovo && (
        <Botao variante="contorno" onClick={tentarDeNovo}>
          Tentar de novo
        </Botao>
      )}
    </div>
  )
}

export function Carregando({ children = 'Carregando' }: { children?: ReactNode }) {
  return (
    <p className={estilos.carregando} role="status">
      {children}
    </p>
  )
}

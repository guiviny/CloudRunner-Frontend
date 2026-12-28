import { useState } from 'react'
import estilos from './Torre.module.css'

export interface Janela {
  id: number
  respondida: boolean
  revisar: boolean
}

interface Props {
  janelas: Janela[]
  atual: number
  aoEscolher: (indice: number) => void
}

const classe = ({ respondida, revisar }: Janela) =>
  `${respondida ? estilos.respondida : ''} ${revisar ? estilos.revisar : ''}`

function Botoes({ janelas, atual, aoEscolher, inicio = 0 }: Props & { inicio?: number }) {
  return janelas.map((janela, i) => {
    const indice = inicio + i
    const { id, respondida, revisar } = janela
    return (
      <button
        key={id}
        type="button"
        className={`${estilos.janela} ${classe(janela)}`}
        aria-current={indice === atual ? 'step' : undefined}
        aria-label={`Questão ${indice + 1}, ${respondida ? 'respondida' : 'em branco'}${revisar ? ', para revisar' : ''}`}
        onClick={() => aoEscolher(indice)}
      >
        {indice + 1}
      </button>
    )
  })
}

const POR_ANDAR = 5

/** Mapa da prova: cada questão é uma janela, e a torre acende da rua até a nuvem. */
export function Torre({ janelas, atual, aoEscolher }: Props) {
  const andares = Array.from({ length: Math.ceil(janelas.length / POR_ANDAR) }, (_, i) => i * POR_ANDAR)
  return (
    <nav className={estilos.torre} aria-label="Questões da prova">
      <svg className={estilos.nuvem} viewBox="29 25 216 134" aria-hidden="true" focusable="false">
        <path d="M196 158H72A42 42 0 0 1 71.3 74.01A56 56 0 0 1 178.1 65.46A48 48 0 0 1 196 158Z" />
      </svg>
      <div className={estilos.cabo} />
      {/* Na tela, o CSS empilha os andares de baixo para cima; na leitura, a ordem segue de 1 em diante */}
      <div className={estilos.predio}>
        {andares.map(inicio => (
          <div key={inicio} className={estilos.andar}>
            <Botoes janelas={janelas.slice(inicio, inicio + POR_ANDAR)} atual={atual} aoEscolher={aoEscolher} inicio={inicio} />
          </div>
        ))}
      </div>
    </nav>
  )
}

/** O menor mapa possível: uma linha de progresso, com as questões a um clique. */
export function Faixa({ janelas, atual, aoEscolher }: Props) {
  const [aberta, setAberta] = useState(false)
  return (
    <nav className={estilos.faixa} aria-label="Questões da prova">
      <button type="button" className={estilos.linha} aria-expanded={aberta} onClick={() => setAberta(!aberta)}>
        <span className={estilos.tracos} aria-hidden="true">
          {janelas.map((janela, i) => (
            <span key={janela.id} className={classe(janela)} data-atual={i === atual || undefined} />
          ))}
        </span>
        <span className={estilos.verTodas}>{aberta ? 'Fechar' : 'Ver todas'}</span>
      </button>
      {aberta && (
        <div className={estilos.todas}>
          <Botoes
            janelas={janelas}
            atual={atual}
            aoEscolher={indice => {
              setAberta(false)
              aoEscolher(indice)
            }}
          />
        </div>
      )}
    </nav>
  )
}

import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { Corredor } from './Logo'
import estilos from './PistaDeQuestoes.module.css'

interface Props {
  id: string
  valor: number
  maximo: number
  /** Valor lido em voz alta, como "10 questões". */
  descricao: string
  aoMudar: (valor: number) => void
}

/** Tempo da corrida até a nova quantidade; o mesmo da transição no CSS. */
const CORRIDA_MS = 450

/** Barra de quantidade: cada questão é um trecho da pista, e a nuvem corre até a escolhida. */
export function PistaDeQuestoes({ id, valor, maximo, descricao, aoMudar }: Props) {
  const anterior = useRef(valor)
  const [corrida, setCorrida] = useState<'ida' | 'volta'>()

  useEffect(() => {
    if (anterior.current === valor) return
    setCorrida(valor > anterior.current ? 'ida' : 'volta')
    anterior.current = valor
    const parar = setTimeout(() => setCorrida(undefined), CORRIDA_MS)
    return () => clearTimeout(parar)
  }, [valor])

  return (
    <div className={estilos.pista} style={{ '--trechos': maximo, '--valor': valor } as CSSProperties}>
      <div className={estilos.trechos} aria-hidden="true">
        {Array.from({ length: maximo }, (_, i) => (
          <span key={i} className={i < valor ? estilos.percorrido : undefined} />
        ))}
      </div>
      <span className={`${estilos.corredor} ${corrida ? estilos.correndo : ''} ${corrida === 'volta' ? estilos.volta : ''}`} aria-hidden="true">
        <Corredor />
      </span>
      {/* O controle de verdade fica por cima, transparente: mouse, toque e teclado funcionam como em qualquer barra */}
      <input
        id={id}
        type="range"
        min={1}
        max={maximo}
        value={valor}
        disabled={maximo === 1}
        aria-valuetext={descricao}
        onChange={e => aoMudar(Number(e.target.value))}
      />
    </div>
  )
}

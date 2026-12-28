import estilos from './TorreDeEscolha.module.css'

const COLUNAS = 5
const TOTAL = 65

/** Ordem em que as janelas acendem: espalhada pelo prédio, mas sempre a mesma. */
const ORDEM = Array.from({ length: TOTAL }, (_, i) => (i * 37 + 11) % TOTAL)

/** Enfeite da escolha: o prédio tem 65 janelas, e cada questão da prova acende uma. */
export function TorreDeEscolha({ acesas }: { acesas: number }) {
  return (
    <svg className={estilos.torre} viewBox="0 0 360 700" aria-hidden="true" focusable="false">
      {/* Lateral, sempre apagada */}
      <g transform="matrix(1 -0.2 0 1 0 28)">
        <path className={estilos.lateral} d="M0 0H110V760H0Z" />
        {Array.from({ length: 48 }, (_, i) => (
          <rect key={i} className={estilos.apagada} x={13 + (i % 3) * 30} y={24 + Math.floor(i / 3) * 40} width="22" height="26" />
        ))}
      </g>
      <g transform="matrix(1 0.06 0 1 110 6)">
        <path className={estilos.frente} d="M0 0H248V760H0Z" />
        {ORDEM.map((ordem, i) => (
          <rect
            key={i}
            className={`${estilos.janela} ${ordem < acesas ? (ordem % 5 === 2 ? estilos.clara : estilos.acesa) : ''}`}
            x={16 + (i % COLUNAS) * 45}
            y={24 + Math.floor(i / COLUNAS) * 40}
            width="35"
            height="26"
          />
        ))}
      </g>
      <path className={estilos.aresta} d="M0 28L110 6L358 20.9M110 6V760" />
    </svg>
  )
}

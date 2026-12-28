import estilos from './Logo.module.css'

/** Corpo da nuvem, com os dois olhos vazados */
const NUVEM =
  'M196 158H72A42 42 0 0 1 71.3 74.01A56 56 0 0 1 178.1 65.46A48 48 0 0 1 196 158ZM146 84a9 14 0 0 0 0 28a9 14 0 0 0 0 -28ZM182 84a9 14 0 0 0 0 28a9 14 0 0 0 0 -28Z'

/**
 * Pernas em passada, atrás da nuvem. Os pés pisam na linha de base das letras.
 * Coxa e canela são separadas para girar no quadril e no joelho; os eixos estão em Logo.module.css.
 */
const PERNA_DE_TRAS = {
  coxa: 'M114.39 150L88.39 195.03A12 12 0 0 1 67.61 183.03L93.61 138A12 12 0 0 1 114.39 150Z',
  canela: 'M78 201.03L36 201.03A12 12 0 0 1 36 177.03L78 177.03A12 12 0 0 1 78 201.03Z',
}
const PERNA_DA_FRENTE = {
  coxa: 'M170 133.61L215.03 159.61A12 12 0 0 1 203.03 180.39L158 154.39A12 12 0 0 1 170 133.61Z',
  canela:
    'M220.62 173.11L207.68 221.4A12 12 0 0 1 184.5 215.19L197.44 166.89A12 12 0 0 1 220.62 173.11ZM196.09 206.3L220.09 206.3A12 12 0 0 1 220.09 230.3L196.09 230.3A12 12 0 0 1 196.09 206.3Z',
}

const U = 'M0 38V78Q0 94 16 94H28Q44 94 44 78V38'
const N = 'M0 94V38M0 54Q0 38 16 38H28Q44 38 44 54V94'
const R = 'M0 94V38M0 58Q2 38 26 38'

/**
 * Letras em traço único de pontas redondas: [posição x, desenho].
 * A linha de base fica em 94 e as letras baixas começam em 38.
 */
const CLOUD: [number, string][] = [
  [0, 'M43 50Q39 38 26 38H16Q0 38 0 54V78Q0 94 16 94H26Q39 94 43 82'],
  [74, 'M0 -8V80Q0 94 14 94'],
  [116, 'M16 38H28Q44 38 44 54V78Q44 94 28 94H16Q0 94 0 78V54Q0 38 16 38Z'],
  [190, U],
  [264, 'M44 -8V94H16Q0 94 0 78V54Q0 38 16 38H44'],
]
const RUNNER: [number, string][] = [
  [340, R],
  [392, U],
  [466, N],
  [540, N],
  [614, 'M0 66H44V54Q44 38 28 38H16Q0 38 0 54V78Q0 94 16 94H38'],
  [688, R],
]

function Letras({ letras }: { letras: [number, string][] }) {
  return (
    <g>
      {letras.map(([x, d]) => (
        <path key={x} d={d} transform={`translate(${x})`} />
      ))}
    </g>
  )
}

function Perna({ perna, className }: { perna: typeof PERNA_DE_TRAS; className?: string }) {
  return (
    <g className={className}>
      <path d={perna.coxa} />
      <path className={estilos.canela} d={perna.canela} />
    </g>
  )
}

function Corpo() {
  return (
    <g className={estilos.corpo}>
      <Perna perna={PERNA_DE_TRAS} className={estilos.tras} />
      <Perna perna={PERNA_DA_FRENTE} className={estilos.frente} />
      <path className={estilos.nuvem} d={NUVEM} />
    </g>
  )
}

/** Só o personagem. Corre enquanto quem o contém definir `--correr` (duração e repetições). */
export function Corredor() {
  return (
    <svg className={estilos.corredor} viewBox="20 6 230 226" aria-hidden="true" focusable="false">
      <Corpo />
    </svg>
  )
}

export function Logo() {
  return (
    <svg className={estilos.logo} viewBox="0 -62 936 170" role="img" aria-label="CloudRunner" focusable="false">
      <g className={estilos.simbolo} transform="translate(-17.6 -81.74) scale(0.8)">
        <Corpo />
      </g>
      <g strokeWidth="17" transform="translate(208)">
        <Letras letras={CLOUD} />
        <Letras letras={RUNNER} />
      </g>
    </svg>
  )
}

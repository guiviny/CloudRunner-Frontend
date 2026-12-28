/** Peças para desenhar a nuvem do CloudRunner em poses diferentes. O chão fica em y = 230. */
export const CORES = {
  corpo: 'var(--realce)',
  membro: 'var(--texto)',
  azul: 'var(--azul)',
  medio: '#5c8dff',
  claro: 'var(--revisar)',
  apagado: 'var(--linha)',
  olho: 'var(--superficie)',
}

const NUVEM = 'M196 158H72A42 42 0 0 1 71.3 74.01A56 56 0 0 1 178.1 65.46A48 48 0 0 1 196 158Z'

export type Olhar = 'normal' | 'baixo' | 'feliz' | 'bravo' | 'preocupado' | 'dormindo'

/** Olhos em traço: fechados ou, em `bravo` e `preocupado`, as sobrancelhas. */
const TRACOS: Partial<Record<Olhar, string>> = {
  feliz: 'M134 103q11 -17 22 0M171 103q11 -17 22 0',
  dormindo: 'M134 98q11 11 22 0M171 98q11 11 22 0',
  bravo: 'M134 78l22 8M196 78l-22 8',
  preocupado: 'M134 92l20 -8M194 92l-20 -8',
}

export function Nuvem({ olhar = 'normal' }: { olhar?: Olhar }) {
  const traco = TRACOS[olhar]
  const y = olhar === 'baixo' ? 106 : 98
  return (
    <>
      <path fill={CORES.corpo} d={NUVEM} />
      {traco && <Traco d={traco} cor={CORES.olho} />}
      {olhar !== 'feliz' && olhar !== 'dormindo' && (
        <g fill={CORES.olho}>
          <ellipse cx="146" cy={y} rx="9" ry={olhar === 'baixo' ? 11 : 14} />
          <ellipse cx="182" cy={y} rx="9" ry={olhar === 'baixo' ? 11 : 14} />
        </g>
      )}
    </>
  )
}

export function Traco({ d, cor = CORES.claro, largura = 8, className }: { d: string; cor?: string; largura?: number; className?: string }) {
  return <path className={className} d={d} fill="none" stroke={cor} strokeWidth={largura} strokeLinecap="round" strokeLinejoin="round" />
}

/** Braços e pernas. */
export const Membro = ({ d }: { d: string }) => <Traco d={d} cor={CORES.membro} largura={22} />

import type { ReactNode } from 'react'
import { CORES, Membro, Nuvem, Traco } from '../../componentes/Mascote'
import type { EstadoDaOfensiva } from '../domain/ofensiva'
import estilos from './Fogueira.module.css'

const Lenha = () => <Traco d="M276 230L348 212M348 230L276 212" cor={CORES.medio} largura={14} />

function Fogo({ tamanho }: { tamanho: number }) {
  return (
    <g transform={`translate(312 216) scale(${tamanho})`}>
      <g className={estilos.chama}>
        <path fill={CORES.azul} d="M0 0C-34 0 -44 -26 -34 -48C-28 -60 -20 -64 -20 -84C0 -76 6 -62 6 -50C14 -54 16 -62 15 -70C34 -54 46 0 0 0Z" />
        <path fill={CORES.membro} d="M0 0C-18 0 -22 -16 -14 -28C-8 -36 -4 -40 -4 -48C10 -40 24 -4 0 0Z" />
      </g>
    </g>
  )
}

function ComFosforo() {
  return (
    <>
      <g transform="translate(-34)">
        <Membro d="M104 150V219H118M168 150V219H182" />
        <Nuvem olhar="baixo" />
        <Membro d="M44 120L20 150L44 172M236 122L268 146" />
      </g>
      <Traco d="M246 140L286 112" largura={7} />
      <circle cx="288" cy="110" r="9" fill={CORES.membro} />
      <Lenha />
    </>
  )
}

function AssandoMarshmallow() {
  return (
    <>
      <g transform="translate(-34)">
        <Membro d="M96 156L84 219H112M160 156L156 219H184" />
        <Nuvem olhar="feliz" />
        <Membro d="M44 120L20 150L46 172M234 118L262 140" />
      </g>
      <Lenha />
      <Fogo tamanho={1.25} />
      <Traco d="M222 148L292 84" cor={CORES.medio} largura={7} />
      <rect x="280" y="66" width="34" height="28" rx="9" fill={CORES.membro} transform="rotate(-42 296 80)" />
      <Traco d="M352 96L362 84M362 130H376M264 50L256 38" largura={7} />
    </>
  )
}

function SoprandoABrasa() {
  return (
    <>
      <g transform="translate(-34)">
        <Membro d="M96 156L84 219H112M160 156L156 219H184" />
        <g transform="rotate(8 145 100)">
          <Nuvem olhar="preocupado" />
          <ellipse cx="206" cy="122" rx="8" ry="10" fill={CORES.olho} />
        </g>
        <Membro d="M44 120L20 150L46 172" />
      </g>
      <Traco className={estilos.sopro} d="M212 150L244 164M210 170L238 182M222 130L250 146" largura={7} />
      <Lenha />
      <Fogo tamanho={0.55} />
      <Traco d="M306 152Q296 138 308 126Q320 112 308 98" cor={CORES.apagado} />
    </>
  )
}

function NaChuva() {
  return (
    <>
      <g transform="translate(-34)">
        <Membro d="M104 150V219H118M168 150V219H182" />
        <Nuvem olhar="preocupado" />
        <Membro d="M236 122L262 104L256 80" />
      </g>
      <Traco d="M222 98V-20" cor={CORES.medio} />
      <path fill={CORES.azul} d="M80 -14Q92 -88 160 -92Q250 -96 272 -14Q240 -32 208 -14Q176 -32 144 -14Q112 -32 80 -14Z" />
      <path fill={CORES.medio} d="M144 -14Q150 -70 172 -92Q200 -70 208 -14Q176 -32 144 -14Z" />
      <Traco
        className={estilos.chuva}
        d="M298 -70L290 -44M340 -56L332 -30M306 0L298 26M350 14L342 40M312 70L304 96M356 86L348 112M48 -66L40 -40M34 6L26 32M20 -30L12 -4"
        largura={7}
      />
      <Lenha />
      <Traco d="M302 190Q292 178 304 166Q314 154 304 142" cor={CORES.apagado} />
    </>
  )
}

const CENAS: Record<EstadoDaOfensiva, () => ReactNode> = {
  nunca: ComFosforo,
  garantida: AssandoMarshmallow,
  'em-risco': SoprandoABrasa,
  perdida: NaChuva,
}

/** A sequência de dias é o fogo que a nuvem mantém aceso. Só enfeite: a frase ao lado diz o mesmo. */
export function Fogueira({ estado }: { estado: EstadoDaOfensiva }) {
  const Cena = CENAS[estado]
  // O guarda-chuva é a única parte que passa do alto da nuvem
  const viewBox = estado === 'perdida' ? '-48 -104 438 346' : '-48 12 438 230'
  return (
    <svg className={estilos.fogueira} viewBox={viewBox} aria-hidden="true" focusable="false">
      <Cena />
    </svg>
  )
}

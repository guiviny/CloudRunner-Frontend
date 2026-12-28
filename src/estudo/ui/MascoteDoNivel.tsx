import type { ReactNode } from 'react'
import { CORES, Membro, Nuvem, Traco } from '../../componentes/Mascote'
import type { Nivel } from '../domain/desempenho'
import estilos from './MascoteDoNivel.module.css'

function Dormindo() {
  return (
    <>
      <Membro d="M70 210H34M196 214H254" />
      <g transform="translate(0 66)">
        <Nuvem olhar="dormindo" />
      </g>
      <g className={estilos.sono}>
        <Traco d="M196 40H222L196 70H222" />
        <Traco d="M242 -8H278L242 32H278" largura={9} />
      </g>
    </>
  )
}

function LevantandoPeso() {
  return (
    <g className={estilos.esforco}>
      <Membro d="M104 150L78 184L88 219H102M172 150L198 184L188 219H202" />
      <Nuvem olhar="bravo" />
      <Traco d="M4 -6H286" largura={12} />
      <g fill={CORES.azul}>
        <rect x="-10" y="-46" width="22" height="80" rx="6" />
        <rect x="278" y="-46" width="22" height="80" rx="6" />
      </g>
      <g fill={CORES.medio}>
        <rect x="16" y="-34" width="16" height="56" rx="6" />
        <rect x="258" y="-34" width="16" height="56" rx="6" />
      </g>
      <Membro d="M44 116L30 56L62 -4M234 116L256 56L226 -4" />
    </g>
  )
}

function DeSkate() {
  return (
    <>
      <Traco className={estilos.vento} d="M-30 96H4M-44 128H-6M-26 160H0" />
      <Traco d="M52 212L34 200M52 213H240L258 200" cor={CORES.azul} largura={14} />
      <g fill={CORES.claro}>
        <circle cx="88" cy="232" r="12" />
        <circle cx="204" cy="232" r="12" />
      </g>
      <g transform="translate(0 -14) rotate(-5 145 150)">
        <Membro d="M104 150L82 180L96 212M168 150L196 180L188 206" />
        <Nuvem />
        <Membro d="M44 116L8 96M238 112L272 134" />
      </g>
    </>
  )
}

function DeFoguete() {
  return (
    <>
      <g className={estilos.propulsor}>
        <path fill={CORES.claro} d="M34 170L-34 160L-10 182L-52 196L-10 208L-34 232L34 222Z" />
        <path fill={CORES.membro} d="M34 180L0 184L12 196L0 208L34 212Z" />
      </g>
      <path fill={CORES.azul} d="M28 158H214V234H28Z" />
      <path fill={CORES.medio} d="M214 158Q270 168 292 196Q270 226 214 234ZM28 158L4 126H66L88 158Z" />
      <circle cx="188" cy="196" r="15" fill={CORES.claro} />
      <g transform="translate(-6 -14)">
        <Nuvem olhar="feliz" />
        <Membro d="M120 156L132 196H148M236 104L268 70" />
      </g>
    </>
  )
}

function ComTrofeu() {
  return (
    <>
      <Traco d="M90 230H200" cor={CORES.apagado} />
      <g className={estilos.salto}>
        <Membro d="M104 150L74 176L46 164M172 150L198 180L228 170" />
        <g transform="translate(140 6)">
          <Traco d="M-34 -62H-54V-48Q-52 -30 -26 -26M34 -62H54V-48Q52 -30 26 -26" cor={CORES.medio} largura={9} />
          <path fill={CORES.claro} d="M-38 -74H38V-46Q36 -12 8 -10V2H-8V-10Q-36 -12 -38 -46Z" />
          <rect x="-26" y="0" width="52" height="13" rx="4" fill={CORES.membro} />
        </g>
        <Nuvem olhar="feliz" />
        <Membro d="M44 116L30 54L106 8M234 116L252 54L176 8" />
        <Traco d="M14 -40L28 -28M0 0H18M264 -40L250 -28M280 0H262" largura={7} />
      </g>
    </>
  )
}

const POSES: Record<Nivel, () => ReactNode> = {
  largada: Dormindo,
  aquecendo: LevantandoPeso,
  ritmo: DeSkate,
  disparando: DeFoguete,
  conquistado: ComTrofeu,
}

/** A nuvem muda de atividade conforme o nível do aluno no tópico. Só enfeite: o nível aparece em texto ao lado. */
export function MascoteDoNivel({ nivel }: { nivel: Nivel }) {
  const Pose = POSES[nivel]
  return (
    <svg className={estilos.mascote} viewBox="-56 -100 380 346" aria-hidden="true" focusable="false">
      <Pose />
    </svg>
  )
}

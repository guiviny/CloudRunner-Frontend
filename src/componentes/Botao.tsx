import type { ComponentProps } from 'react'
import { Link } from 'react-router'
import estilos from './Botao.module.css'

type Variante = 'cheio' | 'contorno' | 'perigo'

const classe = (variante: Variante) => `${estilos.botao} ${variante === 'cheio' ? '' : estilos[variante]}`

export function Botao({ variante = 'cheio', className = '', ...resto }: ComponentProps<'button'> & { variante?: Variante }) {
  return <button type="button" {...resto} className={`${classe(variante)} ${className}`} />
}

export function BotaoLink({ variante = 'cheio', ...resto }: ComponentProps<typeof Link> & { variante?: Variante }) {
  return <Link {...resto} className={classe(variante)} />
}

import { type ReactNode, useId, useLayoutEffect, useRef } from 'react'
import { Botao } from './Botao'
import estilos from './Dialogo.module.css'

interface Props {
  titulo: string
  children: ReactNode
  confirmar: string
  cancelar: string
  perigo?: boolean
  ocupado?: boolean
  aoConfirmar: () => void
  aoFechar: () => void
}

/** Renderize só enquanto estiver aberto. */
export function Dialogo({ titulo, children, confirmar, cancelar, perigo, ocupado, aoConfirmar, aoFechar }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()

  // A limpeza do useEffect roda depois de o diálogo sair da página, tarde demais para o navegador devolver o foco
  useLayoutEffect(() => {
    const dialogo = ref.current!
    const quemAbriu = document.activeElement
    dialogo.showModal()
    return () => {
      dialogo.close()
      // O botão que abriu pode estar desativado até o fim desta atualização e não aceitar o foco ainda
      queueMicrotask(() => {
        if (document.activeElement === document.body && quemAbriu instanceof HTMLElement) quemAbriu.focus({ preventScroll: true })
      })
    }
  }, [])

  /** O navegador pode fechar sem passar por onCancel, como o Chromium no segundo Esc seguido. */
  function aoFecharPeloNavegador() {
    const dialogo = ref.current
    // O aviso chega atrasado: ignora o da limpeza acima, com o diálogo já fora da página ou aberto de novo
    if (!dialogo?.isConnected || dialogo.open) return
    if (ocupado) dialogo.showModal()
    else aoFechar()
  }

  return (
    <dialog
      ref={ref}
      className={estilos.dialogo}
      aria-labelledby={id}
      onCancel={e => {
        e.preventDefault()
        if (!ocupado) aoFechar()
      }}
      onClose={aoFecharPeloNavegador}
    >
      <div className={estilos.corpo}>
        <h2 id={id}>{titulo}</h2>
        {children}
        <div className={estilos.acoes}>
          <Botao variante="contorno" disabled={ocupado} onClick={aoFechar}>
            {cancelar}
          </Botao>
          <Botao variante={perigo ? 'perigo' : 'cheio'} disabled={ocupado} onClick={aoConfirmar}>
            {confirmar}
          </Botao>
        </div>
      </div>
    </dialog>
  )
}

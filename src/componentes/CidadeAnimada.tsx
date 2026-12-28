import { useEffect, useRef, useState } from 'react'
import cidadeCelular from '../imagens/cidade-celular.mp4'
import cidade from '../imagens/cidade.mp4'
import imagem from '../imagens/cidade.webp'
import estilos from './CidadeAnimada.module.css'

/**
 * A cidade acima das nuvens. A imagem é o primeiro quadro do vídeo: aparece na hora e
 * continua no lugar se o vídeo não carregar ou se a pessoa preferir menos movimento.
 */
export function CidadeAnimada() {
  const video = useRef<HTMLVideoElement>(null)
  const [endereco, setEndereco] = useState<string>()
  const [tocando, setTocando] = useState(false)

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const controle = new AbortController()
    let local: string | undefined
    // Baixa o arquivo inteiro antes de tocar: o Safari só toca direto do servidor se ele aceitar pedidos em partes
    fetch(matchMedia('(max-width: 760px)').matches ? cidadeCelular : cidade, { signal: controle.signal })
      .then(r => (r.ok ? r.blob() : Promise.reject(r.status)))
      .then(arquivo => {
        if (controle.signal.aborted) return
        local = URL.createObjectURL(arquivo)
        setEndereco(local)
      })
      .catch(() => {}) // Fica a imagem parada
    return () => {
      controle.abort()
      if (local) URL.revokeObjectURL(local)
    }
  }, [])

  return (
    <>
      <img className={estilos.cena} src={imagem} alt="" width="1920" height="1200" fetchPriority="high" />
      {endereco && (
        <>
          <video
            ref={video}
            className={estilos.cena}
            src={endereco}
            autoPlay
            muted
            loop
            playsInline
            disablePictureInPicture
            aria-hidden="true"
            tabIndex={-1}
            onPlay={() => setTocando(true)}
            onPause={() => setTocando(false)}
          />
          <button
            type="button"
            className={estilos.pausar}
            aria-label={tocando ? 'Pausar animação' : 'Continuar animação'}
            title={tocando ? 'Pausar animação' : 'Continuar animação'}
            onClick={() => (tocando ? video.current?.pause() : void video.current?.play().catch(() => {}))}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path d={tocando ? 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z' : 'M8 5l11 7-11 7z'} fill="currentColor" />
            </svg>
          </button>
        </>
      )}
    </>
  )
}

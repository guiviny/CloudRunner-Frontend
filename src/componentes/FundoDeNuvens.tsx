import imagem from '../imagens/mar-de-nuvens.webp'
import estilos from './FundoDeNuvens.module.css'

/** Preenche a janela atrás da página. Use `escuro` onde há texto direto sobre o fundo, como nas questões. */
export function FundoDeNuvens({ escuro }: { escuro?: boolean }) {
  return (
    <div className={`${estilos.fundo} ${escuro ? estilos.escuro : ''}`}>
      <img src={imagem} alt="" />
    </div>
  )
}

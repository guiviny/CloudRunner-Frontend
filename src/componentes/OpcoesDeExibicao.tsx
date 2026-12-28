import { useId, useState } from 'react'
import type { Exibicao } from '../prova/exibicao'
import estilos from './OpcoesDeExibicao.module.css'

const NOMES: [Exibicao['mapa'], string][] = [
  ['torre', 'Torre'],
  ['faixa', 'Faixa fina'],
  ['oculto', 'Ocultar'],
]

/** Botão que abre as opções logo abaixo, para o aluno ver o efeito enquanto escolhe. */
export function OpcoesDeExibicao({ exibicao, aoMudar }: { exibicao: Exibicao; aoMudar: (exibicao: Exibicao) => void }) {
  const [aberto, setAberto] = useState(false)
  const id = useId()
  return (
    <>
      <button type="button" className={estilos.abrir} aria-expanded={aberto} aria-controls={id} onClick={() => setAberto(!aberto)}>
        {aberto ? 'Fechar opções' : 'Opções de exibição'}
      </button>
      <div id={id} className={estilos.opcoes} hidden={!aberto}>
        <fieldset className={estilos.grupo}>
          <legend>Mapa das questões</legend>
          {NOMES.map(([mapa, nome]) => (
            <label key={mapa}>
              <input type="radio" name={id} checked={exibicao.mapa === mapa} onChange={() => aoMudar({ ...exibicao, mapa })} />
              {nome}
            </label>
          ))}
        </fieldset>
        <fieldset className={estilos.grupo}>
          <legend>Tempo</legend>
          <label>
            <input type="checkbox" checked={exibicao.tempo} onChange={e => aoMudar({ ...exibicao, tempo: e.target.checked })} />
            Mostrar o tempo
          </label>
        </fieldset>
        {!exibicao.tempo && <p>O tempo continua correndo. Avisamos quando faltarem 5 minutos.</p>}
      </div>
    </>
  )
}

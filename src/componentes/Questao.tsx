import { useId } from 'react'
import type { Correcao, Questao as DadosQuestao } from '../api/tipos'
import { alternar, NOME_DA_DIFICULDADE } from '../prova/regras'
import estilos from './Questao.module.css'

interface Props {
  questao: DadosQuestao
  marcadas: string[]
  aoMarcar?: (marcadas: string[]) => void
  correcao?: Correcao
}

/** Sem `aoMarcar` ou já corrigida, a questão fica só para leitura. */
export function Questao({ questao, marcadas, aoMarcar, correcao }: Props) {
  const nome = useId()
  const unica = questao.quantidadeCorretas === 1
  const travada = !aoMarcar || !!correcao
  const completa = !unica && marcadas.length >= questao.quantidadeCorretas

  return (
    <div className={estilos.questao}>
      <p className={estilos.topico}>
        <span>{questao.topico}</span>
        {questao.dificuldade && <span className={estilos.dificuldade}>Dificuldade: {NOME_DA_DIFICULDADE[questao.dificuldade].toLowerCase()}</span>}
      </p>
      <fieldset>
        <legend className={estilos.enunciado}>{questao.enunciado}</legend>
        <p className={estilos.instrucao}>
          {unica ? 'Escolha uma alternativa.' : `Escolha ${questao.quantidadeCorretas} alternativas.`}
        </p>
        <div className={estilos.alternativas}>
          {questao.alternativas.map(({ id, texto }, i) => {
            const marcada = marcadas.includes(id)
            const certa = correcao?.corretas.includes(id)
            const errada = !!correcao && marcada && !certa
            return (
              <label key={id} className={`${estilos.alternativa} ${certa ? estilos.certa : ''} ${errada ? estilos.errada : ''}`}>
                <input
                  type={unica ? 'radio' : 'checkbox'}
                  name={nome}
                  checked={marcada}
                  disabled={travada || (completa && !marcada)}
                  onChange={() => aoMarcar?.(alternar(questao, marcadas, id))}
                />
                {/* As alternativas chegam embaralhadas, então a letra segue a posição na tela */}
                <span className={estilos.letra} aria-hidden="true">
                  {String.fromCharCode(65 + i)}
                </span>
                <span className={estilos.texto}>{texto}</span>
                {certa && <span className={estilos.marca}>{marcada ? 'Correta, você marcou' : 'Correta'}</span>}
                {errada && <span className={estilos.marca}>Incorreta, você marcou</span>}
              </label>
            )
          })}
        </div>
      </fieldset>
      {correcao && (
        <div className={`${estilos.correcao} ${correcao.acertou ? estilos.acerto : estilos.falha}`} role={aoMarcar && 'status'}>
          <strong>{correcao.acertou ? 'Você acertou' : marcadas.length ? 'Você errou' : 'Sem resposta'}</strong>
          {correcao.explicacao && <p>{correcao.explicacao}</p>}
        </div>
      )}
    </div>
  )
}

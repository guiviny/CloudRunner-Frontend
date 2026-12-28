import { useState } from 'react'
import type { Questao as DadosQuestao } from '../../api/tipos'
import { Botao, BotaoLink } from '../../componentes/Botao'
import { FundoDeNuvens } from '../../componentes/FundoDeNuvens'
import { Pagina } from '../../componentes/Layout'
import { Erro } from '../../componentes/Painel'
import { Questao } from '../../componentes/Questao'
import { useCorrecao } from '../application/treino'
import { AcoesDaQuestao } from './AcoesDaQuestao'
import estilos from './Sessao.module.css'

export function Sessao({ questoes, aoSair }: { questoes: DadosQuestao[]; aoSair: () => void }) {
  const [indice, setIndice] = useState(0)
  const [marcadas, setMarcadas] = useState<string[]>([])
  const { correcao, acertos } = useCorrecao()
  const questao = questoes[indice]

  if (!questao) return <Conclusao acertos={acertos} total={questoes.length} aoSair={aoSair} />

  const avancar = () => {
    setIndice(indice + 1)
    setMarcadas([])
    correcao.reset()
    window.scrollTo(0, 0)
  }

  return (
    <Pagina titulo="Estudo">
      <FundoDeNuvens escuro />
      <div className={estilos.sessao}>
        <p className={estilos.progresso}>
          <span>
            Questão {indice + 1} de {questoes.length}
          </span>
          <span>
            {acertos} {acertos === 1 ? 'acerto' : 'acertos'}
          </span>
        </p>
        <Questao
          key={questao.id}
          questao={questao}
          marcadas={marcadas}
          aoMarcar={correcao.isPending ? undefined : setMarcadas}
          correcao={correcao.data}
        />
        <AcoesDaQuestao key={`acoes-${questao.id}`} questao={questao} />
        {correcao.isError && <Erro erro={correcao.error} />}
        <div className={estilos.acoes}>
          {correcao.data ? (
            <Botao onClick={avancar}>{indice + 1 < questoes.length ? 'Próxima questão' : 'Ver resultado'}</Botao>
          ) : (
            <Botao
              disabled={marcadas.length !== questao.quantidadeCorretas || correcao.isPending}
              onClick={() => correcao.mutate({ questaoId: questao.id, alternativas: marcadas })}
            >
              Responder
            </Botao>
          )}
          <Botao variante="contorno" onClick={aoSair}>
            Encerrar sessão
          </Botao>
        </div>
      </div>
    </Pagina>
  )
}

function Conclusao({ acertos, total, aoSair }: { acertos: number; total: number; aoSair: () => void }) {
  return (
    <Pagina titulo="Sessão concluída">
      <FundoDeNuvens escuro />
      <p className={estilos.placar}>
        {acertos} de {total}
      </p>
      <p>{acertos === total ? 'Você acertou todas.' : 'Revise os tópicos em que errou e tente outra sessão.'}</p>
      <div className={estilos.acoes}>
        <Botao onClick={aoSair}>Estudar mais</Botao>
        <BotaoLink to="/prova" variante="contorno">
          Fazer uma prova
        </BotaoLink>
      </div>
    </Pagina>
  )
}

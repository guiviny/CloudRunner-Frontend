import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { BotaoLink } from '../../componentes/Botao'
import { EscolhaDeQuestoes } from '../../componentes/EscolhaDeQuestoes'
import { FundoDeNuvens } from '../../componentes/FundoDeNuvens'
import { Pagina } from '../../componentes/Layout'
import { Aviso } from '../../componentes/Painel'
import { useTreino } from '../application/treino'
import { motivoDeNaoHaverQuestoes } from '../domain/treino'
import { ExigeLogin } from './ExigeLogin'
import { OpcoesDeFiltro, type OpcoesEscolhidas } from './OpcoesDeFiltro'
import { Sessao } from './Sessao'
import estilos from './Sessao.module.css'

export function Estudo() {
  return (
    <ExigeLogin titulo="Estudo" motivo="para responder às questões e ver a explicação de cada uma.">
      <Treino />
    </ExigeLogin>
  )
}

function Treino() {
  const [parametros] = useSearchParams()
  const [opcoes, setOpcoes] = useState<OpcoesEscolhidas>({ dificuldades: [] })
  const treino = useTreino()
  const filtrando = !!opcoes.situacao || opcoes.dificuldades.length > 0

  if (treino.data?.length) return <Sessao questoes={treino.data} aoSair={treino.reset} />
  return (
    <Pagina titulo="Estudo" descricao="Questões da AWS Cloud Practitioner. Responda sem limite de tempo e veja a explicação a cada questão. Não vale pontos.">
      <FundoDeNuvens />
      <div className={estilos.acoes}>
        <BotaoLink to="/estudo/erradas" variante="contorno">
          Questões que errei
        </BotaoLink>
        <BotaoLink to="/estudo/favoritas" variante="contorno">
          Favoritas
        </BotaoLink>
      </div>
      <EscolhaDeQuestoes
        acao="Começar a estudar"
        topicosIniciais={parametros.getAll('topico')}
        enviando={treino.isPending}
        erro={treino.error}
        aoEscolher={(quantidade, topicos) => treino.mutate({ quantidade, topicos, ...opcoes })}
        filtros={<OpcoesDeFiltro opcoes={opcoes} aoMudar={setOpcoes} />}
        resumo={() => (
          <>
            {filtrando && <p>Se houver menos questões com esses filtros, a sessão fica menor.</p>}
            {treino.data && (
              <Aviso>
                <p role="status">{motivoDeNaoHaverQuestoes(treino.variables)}</p>
              </Aviso>
            )}
          </>
        )}
      />
    </Pagina>
  )
}

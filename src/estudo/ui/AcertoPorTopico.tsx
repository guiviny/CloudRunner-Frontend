import { type CSSProperties, useState } from 'react'
import { Botao, BotaoLink } from '../../componentes/Botao'
import { Carregando, Erro } from '../../componentes/Painel'
import { TrofeuPequeno } from '../../componentes/Trofeu'
import { useAcertoPorTopico } from '../application/desempenho'
import {
  type AcertoNoTopico,
  conquistados,
  enderecoDoEstudo,
  nivelDe,
  NOME_DO_NIVEL,
  proximaCorrida,
  proximaMeta,
  resumoDasRespostas,
} from '../domain/desempenho'
import { MascoteDoNivel } from './MascoteDoNivel'
import estilos from './AcertoPorTopico.module.css'

/** Quantos aparecem antes de pedir para ver todos. A API já traz antes os que mais pedem estudo. */
const RESUMO = 5

/** Uma corrida: cada tópico é uma raia, e a nuvem avança até a porcentagem de acerto. */
export function AcertoPorTopico() {
  const { data, isPending, isError, error, refetch } = useAcertoPorTopico()
  const [todos, setTodos] = useState(false)
  if (isPending) return <Carregando />
  if (isError) return <Erro erro={error} tentarDeNovo={() => refetch()} />
  if (!data.length) return <p className={estilos.nota}>Ainda não há questões cadastradas. Volte em breve.</p>
  return (
    <div className={estilos.acerto}>
      <Placar topicos={data} />
      <ul className={estilos.raias}>
        {(todos ? data : data.slice(0, RESUMO)).map(t => (
          <Raia key={t.topico} acerto={t} />
        ))}
      </ul>
      {data.length > RESUMO && (
        <div>
          <Botao variante="contorno" aria-expanded={todos} onClick={() => setTodos(!todos)}>
            {todos ? 'Ver menos tópicos' : `Ver todos os ${data.length} tópicos`}
          </Botao>
        </div>
      )}
      <p className={estilos.nota}>Vale sua resposta mais recente a cada questão, no estudo ou na prova.</p>
    </div>
  )
}

function Placar({ topicos }: { topicos: AcertoNoTopico[] }) {
  const proxima = proximaCorrida(topicos)
  const trofeus = conquistados(topicos)
  return (
    <div className={estilos.placar}>
      <p className={estilos.trofeus}>
        <strong>{trofeus}</strong> de {topicos.length} {topicos.length === 1 ? 'tópico conquistado' : 'tópicos conquistados'}
      </p>
      {proxima ? (
        <>
          <div className={estilos.proxima}>
            <p>
              Próxima corrida: <strong>{proxima.topico}</strong>
            </p>
            <p className={estilos.nota}>{proximaMeta(proxima)}</p>
          </div>
          <BotaoLink to={enderecoDoEstudo(proxima.topico)}>Correr agora</BotaoLink>
        </>
      ) : (
        <p className={estilos.proxima}>Você conquistou todos os tópicos. Continue treinando para não perder nenhum troféu.</p>
      )}
    </div>
  )
}

function Raia({ acerto }: { acerto: AcertoNoTopico }) {
  const { topico, percentual } = acerto
  const nivel = nivelDe(acerto)
  return (
    <li className={`${estilos.raia} ${estilos[nivel] ?? ''}`} style={{ '--percentual': percentual ?? 0 } as CSSProperties}>
      <strong className={estilos.topico}>
        {topico}
        {nivel === 'conquistado' && <TrofeuPequeno />}
      </strong>
      <p className={estilos.resumo}>
        <span className={estilos.nivel}>{NOME_DO_NIVEL[nivel]}</span>
        <span>{resumoDasRespostas(acerto)}</span>
      </p>
      <div className={estilos.pista} aria-hidden="true">
        <div className={estilos.percurso}>
          <div className={estilos.mascote}>
            <MascoteDoNivel nivel={nivel} />
          </div>
          <div className={estilos.trechos}>
            <div />
          </div>
        </div>
      </div>
      {percentual !== null && <span className={estilos.percentual}>{percentual}%</span>}
      <BotaoLink to={enderecoDoEstudo(topico)} variante="contorno" aria-label={`Estudar ${topico}`}>
        Estudar
      </BotaoLink>
    </li>
  )
}

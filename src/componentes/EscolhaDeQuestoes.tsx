import { type ReactNode, useId, useState } from 'react'
import { useTopicos } from '../api/consultas'
import type { Topico } from '../api/tipos'
import { MAXIMO_QUESTOES } from '../prova/regras'
import { Botao } from './Botao'
import estilos from './EscolhaDeQuestoes.module.css'
import { Aviso, Carregando, Erro } from './Painel'
import { PistaDeQuestoes } from './PistaDeQuestoes'

interface Props {
  acao: string
  enviando: boolean
  erro: unknown
  aoEscolher: (quantidade: number, topicos: string[]) => void
  /** Tópicos que já vêm marcados. Os que não existem são ignorados. */
  topicosIniciais?: string[]
  /** Outras perguntas do formulário, depois dos tópicos. */
  filtros?: ReactNode
  /** Recebe quantas questões virão de fato, já limitadas ao que existe. */
  resumo?: (questoes: number) => ReactNode
}

export function EscolhaDeQuestoes(props: Props) {
  const topicos = useTopicos()
  if (topicos.isPending) return <Carregando>Carregando tópicos</Carregando>
  if (topicos.isError) return <Erro erro={topicos.error} tentarDeNovo={() => topicos.refetch()} />
  if (!topicos.data.length)
    return (
      <Aviso>
        <p>Ainda não há questões cadastradas. Volte em breve.</p>
      </Aviso>
    )
  return <Formulario {...props} topicos={topicos.data} />
}

const ATALHOS = [10, 20, 40]
const contar = (n: number) => `${n} ${n === 1 ? 'questão' : 'questões'}`

function Formulario({ topicos, topicosIniciais = [], acao, enviando, erro, aoEscolher, filtros, resumo }: Props & { topicos: Topico[] }) {
  const id = useId()
  const [pedidas, setPedidas] = useState(10)
  const [escolhidos, setEscolhidos] = useState(() => topicosIniciais.filter(inicial => topicos.some(t => t.topico === inicial)))

  const somar = (lista: Topico[]) => lista.reduce((soma, t) => soma + t.questoes, 0)
  const total = somar(topicos)
  const disponiveis = escolhidos.length ? somar(topicos.filter(t => escolhidos.includes(t.topico))) : total
  const maximo = Math.min(MAXIMO_QUESTOES, disponiveis)
  // O pedido fica guardado: ao voltar a marcar mais tópicos, a quantidade volta também
  const questoes = Math.min(pedidas, maximo)

  const atalhos = [...ATALHOS.filter(n => n < maximo), maximo]

  return (
    <form
      className={estilos.formulario}
      onSubmit={e => {
        e.preventDefault()
        aoEscolher(questoes, escolhidos)
      }}
    >
      <div className={estilos.grupo}>
        <div className={estilos.titulo}>
          <label htmlFor={id}>Quantas questões?</label>
          <div className={estilos.ajuste}>
            <button type="button" aria-label="Tirar uma questão" disabled={questoes === 1} onClick={() => setPedidas(questoes - 1)}>
              −
            </button>
            <output htmlFor={id} className={estilos.numero}>
              {questoes}
            </output>
            <button type="button" aria-label="Adicionar uma questão" disabled={questoes === maximo} onClick={() => setPedidas(questoes + 1)}>
              +
            </button>
          </div>
        </div>
        <PistaDeQuestoes id={id} valor={questoes} maximo={maximo} descricao={contar(questoes)} aoMudar={setPedidas} />
        {atalhos.length > 1 && (
          <div className={estilos.atalhos}>
            {atalhos.map(n => (
              <button key={n} type="button" className={estilos.atalho} aria-pressed={questoes === n} onClick={() => setPedidas(n)}>
                {n === disponiveis ? `Todas (${n})` : n}
              </button>
            ))}
          </div>
        )}
      </div>

      <fieldset className={estilos.grupo}>
        <legend>Quais tópicos?</legend>
        <div className={estilos.topicos}>
          <label className={`${estilos.topico} ${estilos.todos}`}>
            <input type="checkbox" checked={!escolhidos.length} onChange={() => setEscolhidos([])} />
            <span>Todos os tópicos</span>
            <span className={estilos.total}>{contar(total)}</span>
          </label>
          {topicos.map(({ topico, peso, questoes: quantas }) => (
            <label key={topico} className={`${estilos.topico} ${estilos.cartao}`}>
              <input
                type="checkbox"
                checked={escolhidos.includes(topico)}
                onChange={e => setEscolhidos(e.target.checked ? [...escolhidos, topico] : escolhidos.filter(t => t !== topico))}
              />
              <span>{topico}</span>
              <span className={estilos.peso} aria-hidden="true">
                <span style={{ width: `${peso}%` }} />
              </span>
              <span className={estilos.detalhes}>
                <span>{contar(quantas)}</span>
                <span>{peso}% da prova</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {filtros}

      <div className={estilos.acao}>
        {resumo?.(questoes)}
        {!!erro && <Erro erro={erro} />}
        <Botao type="submit" className={estilos.enviar} disabled={enviando}>
          {enviando ? 'Sorteando questões' : acao}
        </Botao>
      </div>
    </form>
  )
}

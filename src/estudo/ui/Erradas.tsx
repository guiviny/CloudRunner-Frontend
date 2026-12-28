import { Link, Navigate, useSearchParams } from 'react-router'
import { useTopicos } from '../../api/consultas'
import { BotaoLink } from '../../componentes/Botao'
import { Pagina } from '../../componentes/Layout'
import { Aviso, Carregando, Erro } from '../../componentes/Painel'
import { useErradas, useTreino } from '../application/treino'
import { tamanhoDoTreino } from '../domain/treino'
import { BotaoDeTreino } from './BotaoDeTreino'
import { CartaoDeQuestao } from './CartaoDeQuestao'
import { ExigeLogin } from './ExigeLogin'
import estilos from './Lista.module.css'
import { Sessao } from './Sessao'

const TITULO = 'Questões que errei'

const endereco = (topico: string, pagina = 1) => {
  const filtro = new URLSearchParams()
  if (topico) filtro.set('topico', topico)
  if (pagina > 1) filtro.set('pagina', String(pagina))
  return `/estudo/erradas?${filtro}`
}

export function Erradas() {
  return (
    <ExigeLogin titulo={TITULO} motivo="para guardar e refazer as questões que você errar.">
      <Lista />
    </ExigeLogin>
  )
}

function Lista() {
  const [parametros, setParametros] = useSearchParams()
  const topico = parametros.get('topico') ?? ''
  const pagina = Math.max(1, Math.trunc(Number(parametros.get('pagina'))) || 1)
  const erradas = useErradas(pagina, topico)
  const treino = useTreino()

  // As que o aluno acertou no treino saem da lista
  const encerrar = () => {
    treino.reset()
    erradas.refetch()
  }
  if (treino.data?.length) return <Sessao questoes={treino.data} aoSair={encerrar} />

  // Ao acertar as últimas questões de uma página, ela deixa de existir
  const paginas = erradas.data?.paginas ?? 0
  if (erradas.data && !erradas.isFetching && pagina > Math.max(1, paginas)) return <Navigate to={endereco(topico, paginas)} replace />

  const total = erradas.data?.total ?? 0
  const refazer = () =>
    treino.mutate({ quantidade: tamanhoDoTreino(total), topicos: topico ? [topico] : [], dificuldades: [], situacao: 'erradas' })
  return (
    <Pagina titulo={TITULO} descricao="Do estudo e das provas. Quando você acerta uma delas, ela sai desta lista.">
      <div className={estilos.barra}>
        <EscolhaDeTopico topico={topico} aoMudar={t => setParametros(t ? { topico: t } : {})} />
        {total > 0 && <BotaoDeTreino verbo="Refazer" questoesNaLista={total} enviando={treino.isPending} aoClicar={refazer} />}
      </div>

      {treino.isError && <Erro erro={treino.error} />}
      {erradas.isPending && <Carregando>Carregando questões</Carregando>}
      {erradas.isError && <Erro erro={erradas.error} tentarDeNovo={() => erradas.refetch()} />}

      {erradas.data && total === 0 && (
        <Aviso>
          <p>{topico ? 'Você não tem erros pendentes neste tópico.' : 'Você não tem erros pendentes.'}</p>
          <BotaoLink to="/estudo">Estudar</BotaoLink>
        </Aviso>
      )}
      {total > 0 && (
        <>
          <p className={estilos.nota} role="status">
            {total} {total === 1 ? 'questão' : 'questões'}
          </p>
          <ul className={estilos.lista} aria-busy={erradas.isPlaceholderData}>
            {erradas.data?.questoes.map(q => (
              <CartaoDeQuestao key={q.id} questao={q} />
            ))}
          </ul>
        </>
      )}
      {paginas > 1 && <Paginacao topico={topico} pagina={pagina} paginas={paginas} />}
    </Pagina>
  )
}

function EscolhaDeTopico({ topico, aoMudar }: { topico: string; aoMudar: (topico: string) => void }) {
  const topicos = useTopicos()
  const nomes = topicos.data?.map(t => t.topico) ?? []
  if (topico && !nomes.includes(topico)) nomes.unshift(topico)
  return (
    <label className={estilos.campo}>
      <span>Tópico</span>
      <select value={topico} onChange={e => aoMudar(e.target.value)}>
        <option value="">Todos os tópicos</option>
        {nomes.map(t => (
          <option key={t}>{t}</option>
        ))}
      </select>
    </label>
  )
}

function Paginacao({ topico, pagina, paginas }: { topico: string; pagina: number; paginas: number }) {
  return (
    <nav className={estilos.paginas} aria-label="Páginas">
      {pagina > 1 ? <Link to={endereco(topico, pagina - 1)}>Anterior</Link> : <span />}
      <span>
        Página {pagina} de {paginas}
      </span>
      {pagina < paginas ? <Link to={endereco(topico, pagina + 1)}>Próxima</Link> : <span />}
    </nav>
  )
}

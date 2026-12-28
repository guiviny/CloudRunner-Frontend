import { Link } from 'react-router'
import { useEquipe, useQuestoes, useReportes } from '../../api/admin'
import { useTopicos } from '../../api/consultas'
import { BotaoLink } from '../../componentes/Botao'
import { Carregando, Erro } from '../../componentes/Painel'
import { MAXIMO_QUESTOES } from '../../prova/regras'
import estilos from './Admin.module.css'
import { enderecoDaLista } from './Questoes'
import { Tela } from './Tela'

const RECENTES = 5

export function VisaoGeral({ dono }: { dono: boolean }) {
  const topicos = useTopicos()
  const lista = useQuestoes(1, '')
  const reportadas = useReportes(1).data?.total
  const total = lista.data?.total

  return (
    <Tela titulo="Visão geral" acao={<BotaoLink to="/admin/questoes/nova">Nova questão</BotaoLink>}>
      <dl className={estilos.numeros}>
        <div>
          <dt>Questões ativas</dt>
          <dd>{total ?? '–'}</dd>
          {total !== undefined && (
            <dd className={estilos.nota}>
              {total < MAXIMO_QUESTOES ? `Faltam ${MAXIMO_QUESTOES - total} para uma prova completa` : `Completam uma prova de ${MAXIMO_QUESTOES}`}
            </dd>
          )}
        </div>
        <div>
          <dt>Tópicos</dt>
          <dd>{topicos.data?.length ?? '–'}</dd>
        </div>
        <div>
          <dt>Questões reportadas</dt>
          <dd>{reportadas ?? '–'}</dd>
          {!!reportadas && (
            <dd className={estilos.nota}>
              <Link to="/admin/reportes">Ver reportes</Link>
            </dd>
          )}
        </div>
        {dono && <NumeroDaEquipe />}
      </dl>

      <div className={estilos.colunas}>
        <section className={estilos.bloco}>
          <h2>Questões por tópico</h2>
          {topicos.isPending && <Carregando />}
          {topicos.isError && <Erro erro={topicos.error} tentarDeNovo={() => topicos.refetch()} />}
          {topicos.data?.length === 0 && <p className={estilos.nota}>Os tópicos aparecem com a primeira questão.</p>}
          {!!topicos.data?.length && <Topicos topicos={topicos.data} />}
        </section>

        <section className={estilos.bloco}>
          <h2>Últimas cadastradas</h2>
          {lista.isPending && <Carregando />}
          {lista.isError && <Erro erro={lista.error} tentarDeNovo={() => lista.refetch()} />}
          {lista.data?.total === 0 && (
            <p className={estilos.nota}>
              Ainda não há questões. Cadastre a primeira ou <Link to="/admin/importar">importe um arquivo</Link>.
            </p>
          )}
          {!!lista.data?.total && (
            <>
              <ul className={estilos.recentes}>
                {lista.data.questoes.slice(0, RECENTES).map(q => (
                  <li key={q.id}>
                    <Link to={`/admin/questoes/${q.id}`} state={{ questao: q }}>
                      {q.enunciado}
                    </Link>
                    <span className={estilos.nota}>
                      {q.topico}
                      {q.autor && `, por ${q.autor}`}
                    </span>
                  </li>
                ))}
              </ul>
              <Link to="/admin/questoes">Ver todas</Link>
            </>
          )}
        </section>
      </div>
    </Tela>
  )
}

function NumeroDaEquipe() {
  const { data } = useEquipe()
  const pendentes = data?.admins.filter(a => a.apelido === null).length
  return (
    <div>
      <dt>Pessoas na equipe</dt>
      <dd>{data ? data.donos.length + data.admins.length : '–'}</dd>
      {!!pendentes && <dd className={estilos.nota}>{pendentes === 1 ? '1 ainda não entrou' : `${pendentes} ainda não entraram`}</dd>}
    </div>
  )
}

function Topicos({ topicos }: { topicos: { topico: string; questoes: number }[] }) {
  const maior = Math.max(...topicos.map(t => t.questoes))
  return (
    <ul className={estilos.barras}>
      {topicos
        .toSorted((a, b) => b.questoes - a.questoes)
        .map(t => (
          <li key={t.topico}>
            <Link to={enderecoDaLista(t.topico)}>
              <span>{t.topico}</span>
              <span className={estilos.quantidade}>
                {t.questoes}
                <span className="so-leitor"> {t.questoes === 1 ? 'questão' : 'questões'}</span>
              </span>
              <span className={estilos.barraDoTopico} style={{ width: `${(t.questoes / maior) * 100}%` }} />
            </Link>
          </li>
        ))}
    </ul>
  )
}

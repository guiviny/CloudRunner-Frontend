import { useState } from 'react'
import { Link, Navigate, useLocation, useSearchParams } from 'react-router'
import { textoDaDificuldade } from '../../admin/regras'
import { useDesativarQuestao, useQuestoes } from '../../api/admin'
import { useTopicos } from '../../api/consultas'
import type { QuestaoDoAdmin } from '../../api/tipos'
import { BotaoLink } from '../../componentes/Botao'
import { Aviso, Carregando, Erro } from '../../componentes/Painel'
import estilos from './Admin.module.css'
import { DialogoDeDesativar } from './DialogoDeDesativar'
import { Tela } from './Tela'

/** O que o formulário manda de volta para a lista depois de salvar. */
export interface EstadoDaLista {
  salva?: { id: number; edicao: boolean }
}

const endereco = (topico: string, pagina = 1) => {
  const filtro = new URLSearchParams()
  if (topico) filtro.set('topico', topico)
  if (pagina > 1) filtro.set('pagina', String(pagina))
  return `/admin/questoes?${filtro}`
}
export const enderecoDaLista = endereco

export function Questoes() {
  const [parametros, setParametros] = useSearchParams()
  const { salva } = (useLocation().state ?? {}) as EstadoDaLista
  const [desativando, setDesativando] = useState<QuestaoDoAdmin>()
  const topico = parametros.get('topico') ?? ''
  const pagina = Math.max(1, Math.trunc(Number(parametros.get('pagina'))) || 1)

  const lista = useQuestoes(pagina, topico)
  const topicos = useTopicos()
  const desativacao = useDesativarQuestao()
  const nomes = topicos.data?.map(t => t.topico) ?? []
  if (topico && !nomes.includes(topico)) nomes.unshift(topico)

  // Ao desativar a última questão de uma página, ela deixa de existir
  if (lista.data && !lista.isPlaceholderData && pagina > Math.max(1, lista.data.paginas))
    return <Navigate to={endereco(topico, lista.data.paginas)} replace />

  return (
    <Tela
      titulo="Questões"
      descricao="Toda questão começa média. A dificuldade passa a seguir os acertos quando 3 alunos com login respondem a ela."
      acao={
        <BotaoLink to="/admin/questoes/nova" state={{ filtro: topico }}>
          Nova questão
        </BotaoLink>
      }
    >
      <div className={estilos.barra}>
        <label className={estilos.campo}>
          <span>Tópico</span>
          <select value={topico} onChange={e => setParametros(e.target.value ? { topico: e.target.value } : {})}>
            <option value="">Todos os tópicos</option>
            {nomes.map(t => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        {lista.data && (
          <p className={estilos.nota} role="status">
            {lista.data.total} {lista.data.total === 1 ? 'questão ativa' : 'questões ativas'}
          </p>
        )}
      </div>

      {salva && !desativacao.isSuccess && (
        <Aviso>
          <p role="status">
            {salva.edicao ? `Alterações salvas. A questão agora tem o número ${salva.id}.` : `Questão ${salva.id} cadastrada.`}
          </p>
        </Aviso>
      )}
      {desativacao.isSuccess && !desativando && (
        <p role="status" className={estilos.nota}>
          Questão {desativacao.variables} desativada.
        </p>
      )}
      {lista.isPending && <Carregando>Carregando questões</Carregando>}
      {lista.isError && <Erro erro={lista.error} tentarDeNovo={() => lista.refetch()} />}

      {lista.data && (
        <>
          {lista.data.total === 0 && (
            <p className={estilos.nota}>
              {topico ? 'Nenhuma questão ativa neste tópico.' : 'Ainda não há questões. Cadastre a primeira ou importe um arquivo.'}
            </p>
          )}
          {lista.data.total > 0 && (
            <div className={`${estilos.titulos} ${estilos.deQuestoes}`} aria-hidden="true">
              <span>Nº</span>
              <span>Questão</span>
              <span>Tópico</span>
              <span>Autor</span>
            </div>
          )}
          <ul className={`${estilos.lista} ${estilos.deQuestoes}`} aria-busy={lista.isPlaceholderData}>
            {lista.data.questoes.map(q => (
              <li key={q.id} className={q.id === salva?.id ? estilos.destaque : undefined}>
                <span className={estilos.numero}>
                  <span className="so-leitor">Questão </span>
                  {q.id}
                </span>
                <div className={estilos.resumo}>
                  <h2>{q.enunciado}</h2>
                  <p className={estilos.nota}>{textoDaDificuldade(q)}</p>
                  <details>
                    <summary>Ver respostas</summary>
                    <ul className={estilos.gabarito}>
                      {q.alternativas.map(a => (
                        <li key={a.id}>
                          {a.texto}
                          {q.corretas.includes(a.id) && <strong> (correta)</strong>}
                        </li>
                      ))}
                    </ul>
                    {q.explicacao && <p className={estilos.explicacao}>{q.explicacao}</p>}
                  </details>
                </div>
                <span>{q.topico}</span>
                <span className={estilos.nota}>{q.autor ?? 'Desconhecido'}</span>
                <div className={estilos.acoes}>
                  <Link to={`/admin/questoes/${q.id}`} state={{ questao: q, filtro: topico }}>
                    Editar<span className="so-leitor"> questão {q.id}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      desativacao.reset()
                      setDesativando(q)
                    }}
                  >
                    Desativar<span className="so-leitor"> questão {q.id}</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
          {lista.data.paginas > 1 && (
            <nav className={estilos.paginas} aria-label="Páginas">
              {pagina > 1 ? <Link to={endereco(topico, pagina - 1)}>Anterior</Link> : <span />}
              <span>
                Página {pagina} de {lista.data.paginas}
              </span>
              {pagina < lista.data.paginas ? <Link to={endereco(topico, pagina + 1)}>Próxima</Link> : <span />}
            </nav>
          )}
        </>
      )}

      {desativando && <DialogoDeDesativar questao={desativando} desativacao={desativacao} aoFechar={() => setDesativando(undefined)} />}
    </Tela>
  )
}

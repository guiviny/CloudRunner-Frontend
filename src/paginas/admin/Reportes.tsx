import { useState } from 'react'
import { Link, Navigate, useLocation, useSearchParams } from 'react-router'
import { useDesativarQuestao, useEncerrarReportes, useReportes } from '../../api/admin'
import type { QuestaoReportada, ReporteDoAdmin } from '../../api/tipos'
import { Dialogo } from '../../componentes/Dialogo'
import { Aviso, Carregando, Erro } from '../../componentes/Painel'
import { NOME_DO_MOTIVO } from '../../estudo/domain/reporte'
import estilos from './Admin.module.css'
import { DialogoDeDesativar } from './DialogoDeDesativar'
import type { EstadoDoFormulario } from './FormularioDeQuestao'
import type { EstadoDaLista } from './Questoes'
import { Tela } from './Tela'

const DATA = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' })

const endereco = (pagina: number) => (pagina > 1 ? `/admin/reportes?pagina=${pagina}` : '/admin/reportes')

export function Reportes() {
  const [parametros] = useSearchParams()
  const estado = (useLocation().state ?? {}) as EstadoDaLista
  const [aberto, setAberto] = useState<{ acao: 'encerrar' | 'desativar'; item: QuestaoReportada }>()
  const pagina = Math.max(1, Math.trunc(Number(parametros.get('pagina'))) || 1)

  const lista = useReportes(pagina)
  const encerramento = useEncerrarReportes()
  const desativacao = useDesativarQuestao()

  // Ao tratar a última questão de uma página, ela deixa de existir
  if (lista.data && !lista.isPlaceholderData && pagina > Math.max(1, lista.data.paginas))
    return <Navigate to={endereco(lista.data.paginas)} state={estado} replace />

  const abrir = (acao: 'encerrar' | 'desativar', item: QuestaoReportada) => {
    encerramento.reset()
    desativacao.reset()
    setAberto({ acao, item })
  }
  const fechar = () => setAberto(undefined)

  return (
    <Tela titulo="Reportes" descricao="Problemas que os alunos apontaram. Editar ou desativar a questão também encerra os reportes dela.">
      {estado.salva && !encerramento.isSuccess && !desativacao.isSuccess && (
        <Aviso>
          <p role="status">Alterações salvas e reportes encerrados. A questão agora tem o número {estado.salva.id}.</p>
        </Aviso>
      )}
      {!aberto && encerramento.isSuccess && (
        <p role="status" className={estilos.nota}>
          Reportes encerrados.
        </p>
      )}
      {!aberto && desativacao.isSuccess && (
        <p role="status" className={estilos.nota}>
          Questão {desativacao.variables} desativada.
        </p>
      )}
      {lista.isPending && <Carregando>Carregando reportes</Carregando>}
      {lista.isError && <Erro erro={lista.error} tentarDeNovo={() => lista.refetch()} />}

      {lista.data && (
        <>
          <p className={estilos.nota}>
            {lista.data.total === 0
              ? 'Nenhum reporte aberto.'
              : `${lista.data.total} ${lista.data.total === 1 ? 'questão reportada' : 'questões reportadas'}`}
          </p>
          <ul className={`${estilos.lista} ${estilos.deReportes}`} aria-busy={lista.isPlaceholderData}>
            {lista.data.questoes.map(item => {
              const { questao, reportes } = item
              const formulario: EstadoDoFormulario = { questao, origem: { reportes, voltar: endereco(pagina) } }
              return (
                <li key={questao.id}>
                  <span className={estilos.numero}>
                    <span className="so-leitor">Questão </span>
                    {questao.id}
                  </span>
                  <div className={estilos.resumo}>
                    <h2>{questao.enunciado}</h2>
                    <ListaDeReportes reportes={reportes} />
                    <details>
                      <summary>Ver respostas</summary>
                      <ul className={estilos.gabarito}>
                        {questao.alternativas.map(a => (
                          <li key={a.id}>
                            {a.texto}
                            {questao.corretas.includes(a.id) && <strong> (correta)</strong>}
                          </li>
                        ))}
                      </ul>
                      {questao.explicacao && <p className={estilos.explicacao}>{questao.explicacao}</p>}
                    </details>
                  </div>
                  <span>{questao.topico}</span>
                  <div className={estilos.acoes}>
                    <Link to={`/admin/questoes/${questao.id}`} state={formulario}>
                      Editar<span className="so-leitor"> questão {questao.id}</span>
                    </Link>
                    <button type="button" className={estilos.neutra} onClick={() => abrir('encerrar', item)}>
                      Encerrar reportes<span className="so-leitor"> da questão {questao.id}</span>
                    </button>
                    <button type="button" onClick={() => abrir('desativar', item)}>
                      Desativar<span className="so-leitor"> questão {questao.id}</span>
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
          {lista.data.paginas > 1 && (
            <nav className={estilos.paginas} aria-label="Páginas">
              {pagina > 1 ? <Link to={endereco(pagina - 1)}>Anterior</Link> : <span />}
              <span>
                Página {pagina} de {lista.data.paginas}
              </span>
              {pagina < lista.data.paginas ? <Link to={endereco(pagina + 1)}>Próxima</Link> : <span />}
            </nav>
          )}
        </>
      )}

      {aberto?.acao === 'desativar' && <DialogoDeDesativar questao={aberto.item.questao} desativacao={desativacao} aoFechar={fechar} />}
      {aberto?.acao === 'encerrar' && (
        <Dialogo
          titulo={`Encerrar os reportes da questão ${aberto.item.questao.id}?`}
          confirmar={encerramento.isPending ? 'Encerrando' : 'Encerrar reportes'}
          cancelar="Manter abertos"
          ocupado={encerramento.isPending}
          aoConfirmar={() => encerramento.mutate(aberto.item.reportes.map(r => r.id), { onSuccess: fechar })}
          aoFechar={fechar}
        >
          <p className={estilos.trecho}>{aberto.item.questao.enunciado}</p>
          <p>A questão continua como está, e quem já reportou esta versão não pode reportar de novo.</p>
          {encerramento.isError && <Erro erro={encerramento.error} />}
        </Dialogo>
      )}
    </Tela>
  )
}

export function ListaDeReportes({ reportes }: { reportes: ReporteDoAdmin[] }) {
  return (
    <ul className={estilos.reportes} aria-label="Reportes">
      {reportes.map(r => (
        <li key={r.id}>
          <p>
            <strong>{NOME_DO_MOTIVO[r.motivo]}</strong>{' '}
            <span className={estilos.nota}>
              por {r.autor}, em {DATA.format(r.criadoEm)}
            </span>
          </p>
          {r.comentario && <p className={estilos.comentario}>{r.comentario}</p>}
        </li>
      ))}
    </ul>
  )
}

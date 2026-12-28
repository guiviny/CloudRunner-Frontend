import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { ErroDaApi } from '../api/cliente'
import { CHAVE_CONTA, conferirConta, finalizarProva, LINK_DE_LOGIN, useContaConferida } from '../api/consultas'
import type { Conta } from '../api/tipos'
import { Botao, BotaoLink } from '../componentes/Botao'
import { Cronometro } from '../componentes/Cronometro'
import { Dialogo } from '../componentes/Dialogo'
import { Pagina } from '../componentes/Layout'
import { Logo } from '../componentes/Logo'
import { Aviso, Carregando, Erro } from '../componentes/Painel'
import { OpcoesDeExibicao } from '../componentes/OpcoesDeExibicao'
import { Questao } from '../componentes/Questao'
import { Faixa, Torre } from '../componentes/Torre'
import { BotaoReportar } from '../estudo/ui/BotaoReportar'
import { ehDeOutraConta, guardar, ler, type ProvaGuardada } from '../prova/armazenamento'
import { continuaSemResposta, ehJaEntregue, motivoDaFalha } from '../prova/entrega'
import { guardarExibicao, lerExibicao } from '../prova/exibicao'
import { tempoRestante } from '../prova/regras'
import estilos from './Prova.module.css'

export function Prova() {
  const { id = '' } = useParams()
  const { conta, conferindo } = useContaConferida()
  const prova = ler(id)
  // A tela de resultado também explica quando a prova não está nesta aba
  if (!prova || prova.resultado || prova.jaEntregue) return <Navigate to={`/prova/${id}/resultado`} replace />
  if (prova.dono && conferindo) return <Carregando />
  if (ehDeOutraConta(prova, conta)) return <ProvaDeOutraConta />
  return <EmAndamento key={id} inicial={prova} conta={conta} />
}

export function ProvaDeOutraConta() {
  return (
    <Pagina titulo="Prova de outra conta" descricao="Esta prova foi iniciada com outra conta Google. Entre com ela para abrir a prova.">
      <div>
        <BotaoLink to="/prova">Iniciar outra prova</BotaoLink>
      </div>
    </Pagina>
  )
}

export function ProvaJaEntregue({ deVisitante, logado }: { deVisitante: boolean; logado: boolean }) {
  return (
    <Pagina titulo="Prova já entregue" descricao="Suas respostas foram recebidas, mas a nota não chegou a esta aba.">
      <Aviso>
        {deVisitante ? (
          <p>Provas feitas sem login não ficam no histórico, por isso não dá para ver a nota de novo.</p>
        ) : logado ? (
          <p>
            Veja a nota no <Link to="/conta">histórico da sua conta</Link>.
          </p>
        ) : (
          <p>
            Se você iniciou a prova com login, <a href={LINK_DE_LOGIN}>entre com a mesma conta Google</a> e veja a nota no histórico, em Conta.
          </p>
        )}
      </Aviso>
      <div>
        <BotaoLink to="/prova">Fazer outra prova</BotaoLink>
      </div>
    </Pagina>
  )
}

export function ProvaPerdida() {
  return (
    <Pagina titulo="Prova não encontrada" descricao="As questões ficam guardadas só na aba em que a prova foi iniciada, e esta aba não tem os dados dela.">
      <div>
        <BotaoLink to="/prova">Iniciar outra prova</BotaoLink>
      </div>
    </Pagina>
  )
}

function EmAndamento({ inicial, conta }: { inicial: ProvaGuardada; conta: Conta | null | undefined }) {
  const [prova, setProva] = useState(inicial)
  const [indice, setIndice] = useState(0)
  const [confirmando, setConfirmando] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<unknown>(null)
  const [esgotado, setEsgotado] = useState(() => tempoRestante(inicial.expiraEm, inicial.desvio, Date.now()) === 0)
  const [exibicao, setExibicao] = useState(lerExibicao)
  const envioEmCurso = useRef(false)
  const titulo = useRef<HTMLHeadingElement>(null)
  const navegar = useNavigate()
  const consultas = useQueryClient()

  useEffect(() => guardar(prova), [prova])
  useEffect(() => guardarExibicao(exibicao), [exibicao])

  const { questoes, respostas, revisar } = prova
  const questao = questoes[indice]!
  const respondidas = questoes.filter(q => respostas[q.id]?.length).length
  const paraRevisar = revisar.includes(questao.id)

  async function entregar() {
    // O fim do tempo pode coincidir com o clique em entregar
    if (envioEmCurso.current) return
    envioEmCurso.current = true
    setEnviando(true)
    setErro(null)
    const haviaDuvida = !!prova.entregaSemResposta
    // Antes de enviar: se a página fechar no meio, não dá para saber se a entrega chegou
    setProva(p => ({ ...p, entregaSemResposta: true }))
    try {
      const resultado = await finalizarProva(
        prova.id,
        questoes.map(q => ({ questaoId: q.id, alternativas: respostas[q.id] ?? [] })),
      )
      encerrar({ ...prova, resultado })
    } catch (e) {
      if (ehJaEntregue(e)) return encerrar({ ...prova, jaEntregue: true })
      // Com a sessão vencida, a API responde que a prova não existe
      if (e instanceof ErroDaApi && e.status === 404) await conferirConta()
      setProva(p => ({ ...p, entregaSemResposta: continuaSemResposta(e, haviaDuvida) }))
      setErro(e)
      setConfirmando(false)
      setEnviando(false)
      envioEmCurso.current = false
    }
  }

  function encerrar(entregue: ProvaGuardada) {
    guardar(entregue)
    consultas.invalidateQueries({ queryKey: ['ranking'] })
    // Inclui o histórico e o nível, que muda a cada prova que vale para o ranking
    consultas.invalidateQueries({ queryKey: CHAVE_CONTA })
    navegar(`/prova/${prova.id}/resultado`, { replace: true })
  }

  function irPara(novo: number) {
    setIndice(novo)
    window.scrollTo(0, 0)
    titulo.current?.focus({ preventScroll: true })
  }

  const motivo = motivoDaFalha(erro, prova, conta)
  const semLogin = motivo === 'sem_login' || (motivo === 'outro' && !!prova.dono && conta === null)
  const semResposta = !!prova.entregaSemResposta && !enviando
  const faltam = questoes.length - respondidas

  const mapa = {
    janelas: questoes.map(q => ({ id: q.id, respondida: !!respostas[q.id]?.length, revisar: revisar.includes(q.id) })),
    atual: indice,
    aoEscolher: irPara,
  }

  return (
    <div className={`${estilos.prova} ${exibicao.mapa === 'torre' ? estilos.comTorre : ''}`}>
      <title>Prova em andamento | CloudRunner</title>
      <div className={estilos.lado}>
        <header className={estilos.barra}>
          <Link to="/" className={estilos.marca}>
            <Logo />
          </Link>
          <div className={estilos.tempo}>
            <Cronometro
              expiraEm={prova.expiraEm}
              desvio={prova.desvio}
              questoes={questoes.length}
              respondidas={respondidas}
              visivel={exibicao.tempo}
              aoMedir={desvio => {
                setProva(p => ({ ...p, desvio }))
                // O relógio do aluno estava adiantado: a prova continua
                if (tempoRestante(prova.expiraEm, desvio, Date.now()) > 0) setEsgotado(false)
              }}
              aoZerar={() => {
                setEsgotado(true)
                void entregar()
              }}
            />
          </div>
        </header>
        {exibicao.mapa === 'faixa' && <Faixa {...mapa} />}

        <div className={estilos.principal}>
          {semLogin && (
            <Aviso>
              <p role="alert">
                <strong>Sua sessão terminou.</strong> Suas respostas continuam guardadas nesta aba.{' '}
                <a href={LINK_DE_LOGIN}>Entre de novo com a mesma conta Google</a> e depois abra Prova para continuar e entregar.
              </p>
            </Aviso>
          )}
          {motivo === 'fora_do_prazo' && (
            <Aviso>
              <p role="alert">
                Não dá mais para entregar esta prova. O limite é de 24 horas depois do fim do tempo. <Link to="/prova">Fazer outra prova</Link>
              </p>
            </Aviso>
          )}
          {!!erro && motivo === 'outro' && (
            <>
              <Erro erro={erro} tentarDeNovo={entregar} />
              {!semLogin && <p>Suas respostas continuam guardadas nesta aba.</p>}
            </>
          )}
          {semResposta && motivo !== 'fora_do_prazo' && (!esgotado || !!erro) && (
            <Aviso>
              <p role="status">
                Não recebemos a confirmação da entrega, e ela pode ter chegado. Por isso, as respostas não podem mais mudar. Entregue de novo
                para ver a nota.
              </p>
              {!erro && !semLogin && (
                <Botao variante="contorno" onClick={entregar}>
                  Entregar de novo
                </Botao>
              )}
            </Aviso>
          )}
          {esgotado && !erro && !semLogin && <p role="status">O tempo acabou. Entregando suas respostas.</p>}

          <div className={estilos.situacao}>
            <h1 className={estilos.contagem} ref={titulo} tabIndex={-1}>
              Questão {indice + 1} de {questoes.length}
            </h1>
            <span>
              {respondidas} {respondidas === 1 ? 'respondida' : 'respondidas'}
            </span>
            <OpcoesDeExibicao exibicao={exibicao} aoMudar={setExibicao} />
          </div>
          <Questao
            key={questao.id}
            questao={questao}
            marcadas={respostas[questao.id] ?? []}
            aoMarcar={
              esgotado || enviando || prova.entregaSemResposta
                ? undefined
                : marcadas => setProva(p => ({ ...p, respostas: { ...p.respostas, [questao.id]: marcadas } }))
            }
          />
          <div className={estilos.acoes}>
            <Botao variante="contorno" disabled={indice === 0} onClick={() => irPara(indice - 1)}>
              Anterior
            </Botao>
            <Botao
              variante="contorno"
              onClick={() =>
                setProva(p => ({
                  ...p,
                  revisar: paraRevisar ? p.revisar.filter(r => r !== questao.id) : [...p.revisar, questao.id],
                }))
              }
            >
              {paraRevisar ? 'Tirar da revisão' : 'Marcar para revisar'}
            </Botao>
            {/* No fim da prova, entregar é o próximo passo e fica onde o aluno já vinha clicando */}
            {indice === questoes.length - 1 ? (
              <Botao key="entregar" disabled={enviando} onClick={() => (esgotado || prova.entregaSemResposta ? entregar() : setConfirmando(true))}>
                {enviando ? 'Entregando' : 'Entregar prova'}
              </Botao>
            ) : (
              <Botao key="proxima" onClick={() => irPara(indice + 1)}>
                Próxima
              </Botao>
            )}
          </div>
          {conta && (
            <div>
              <BotaoReportar key={questao.id} questaoId={questao.id} emProva />
            </div>
          )}
          {exibicao.mapa !== 'oculto' && (
            <p className={estilos.legenda}>No mapa: azul, respondida; azul-claro, para revisar; branco, a questão atual.</p>
          )}
        </div>
      </div>

      {exibicao.mapa === 'torre' && (
        <div className={estilos.mapa}>
          <Torre {...mapa} />
        </div>
      )}

      {confirmando && (
        <Dialogo
          titulo="Entregar a prova?"
          confirmar={enviando ? 'Entregando' : 'Entregar prova'}
          cancelar="Continuar respondendo"
          ocupado={enviando}
          aoConfirmar={entregar}
          aoFechar={() => setConfirmando(false)}
        >
          <p>
            {faltam === 0
              ? 'Você respondeu todas as questões.'
              : `${faltam === 1 ? 'Falta 1 questão' : `Faltam ${faltam} questões`} em branco, que ${faltam === 1 ? 'conta' : 'contam'} como erro.`}{' '}
            Depois de entregar, não dá para mudar as respostas.
          </p>
        </Dialogo>
      )}
    </div>
  )
}

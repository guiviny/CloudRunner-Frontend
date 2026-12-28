import { useEffect, useRef, useState } from 'react'
import { useBlocker, useLocation, useNavigate, useParams } from 'react-router'
import { MAXIMO_ALTERNATIVAS, MINIMO_ALTERNATIVAS, problemasDaQuestao } from '../../admin/regras'
import { useSalvarQuestao, useTopicosPermitidos } from '../../api/admin'
import { ErroDaApi } from '../../api/cliente'
import type { DadosDaQuestao, QuestaoDoAdmin, ReporteDoAdmin } from '../../api/tipos'
import { Botao, BotaoLink } from '../../componentes/Botao'
import { Dialogo } from '../../componentes/Dialogo'
import { Aviso, Erro } from '../../componentes/Painel'
import { Questao } from '../../componentes/Questao'
import estilos from './Admin.module.css'
import { enderecoDaLista, type EstadoDaLista } from './Questoes'
import { ListaDeReportes } from './Reportes'
import { Tela } from './Tela'

export interface EstadoDoFormulario {
  questao?: Omit<QuestaoDoAdmin, 'autor'>
  /** Tópico que estava filtrado na lista. */
  filtro?: string
  /** Quando a questão foi aberta pela tela de reportes. */
  origem?: { reportes: ReporteDoAdmin[]; voltar: string }
}

const useEstado = () => (useLocation().state ?? {}) as EstadoDoFormulario

const VAZIA: DadosDaQuestao = {
  topico: '',
  enunciado: '',
  alternativas: Array.from({ length: 4 }, () => ({ texto: '', correta: false })),
  explicacao: '',
}

export function NovaQuestao() {
  const { filtro = '' } = useEstado()
  return (
    <Tela titulo="Nova questão">
      <Formulario inicial={{ ...VAZIA, topico: filtro }} filtro={filtro} />
    </Tela>
  )
}

export function EditarQuestao() {
  const { id } = useParams()
  const { questao, filtro = '', origem } = useEstado()

  // A API não busca uma questão pelo número: os dados vêm da lista e sobrevivem ao recarregar
  if (!questao || String(questao.id) !== id)
    return (
      <Tela titulo="Editar questão">
        <Aviso>
          <p>Abra a questão pelo botão Editar da lista. O número dela muda a cada edição, então links antigos deixam de valer.</p>
          <BotaoLink to="/admin/questoes">Ver questões</BotaoLink>
        </Aviso>
      </Tela>
    )
  const { topico, enunciado, explicacao, alternativas, corretas } = questao
  return (
    <Tela titulo={`Editar questão ${questao.id}`} descricao="Ao salvar, a questão recebe um número novo. Quem já está com ela numa prova termina com a versão atual.">
      {origem && (
        <section className={estilos.bloco} aria-labelledby="reportes-da-questao">
          <h2 id="reportes-da-questao">Reportes desta questão</h2>
          <ListaDeReportes reportes={origem.reportes} />
          <p className={estilos.nota}>Ao salvar, eles são encerrados.</p>
        </section>
      )}
      <Formulario
        key={questao.id}
        id={questao.id}
        filtro={filtro}
        voltar={origem?.voltar}
        inicial={{ topico, enunciado, explicacao, alternativas: alternativas.map(a => ({ texto: a.texto, correta: corretas.includes(a.id) })) }}
      />
    </Tela>
  )
}

interface PropsDoFormulario {
  id?: number
  inicial: DadosDaQuestao
  filtro: string
  /** Sem ele, volta para a lista de questões. */
  voltar?: string
}

function Formulario({ id, inicial, filtro, voltar }: PropsDoFormulario) {
  const navegar = useNavigate()
  const topicos = useTopicosPermitidos()
  const salvamento = useSalvarQuestao(id)
  const [preenchidos, setDados] = useState(inicial)
  const [original] = useState(() => JSON.stringify(inicial))
  const [tentou, setTentou] = useState(false)
  const salvo = useRef(false)
  const avisos = useRef<HTMLDivElement>(null)

  // Um tópico que não está mais na lista volta a "Escolha o tópico"
  const conhecido = !topicos.data || topicos.data.includes(preenchidos.topico)
  const dados = conhecido ? preenchidos : { ...preenchidos, topico: '' }
  const problemas = problemasDaQuestao(dados)
  const mudou = JSON.stringify(dados) !== original
  const mudar = (parte: Partial<DadosDaQuestao>) => setDados(d => ({ ...d, ...parte }))
  const mudarAlternativa = (i: number, parte: Partial<DadosDaQuestao['alternativas'][number]>) =>
    mudar({ alternativas: dados.alternativas.map((a, j) => (j === i ? { ...a, ...parte } : a)) })

  // Não perder o que foi escrito ao sair sem querer
  const saida = useBlocker(({ currentLocation, nextLocation }) => mudou && !salvo.current && currentLocation.pathname !== nextLocation.pathname)
  useEffect(() => {
    if (!mudou) return
    const segurar = (e: BeforeUnloadEvent) => e.preventDefault()
    addEventListener('beforeunload', segurar)
    return () => removeEventListener('beforeunload', segurar)
  }, [mudou])

  const salvar = () => {
    setTentou(true)
    if (problemas.length) {
      requestAnimationFrame(() => avisos.current?.focus())
      return
    }
    salvamento.mutate(dados, {
      onSuccess: nova => {
        salvo.current = true
        const estado: EstadoDaLista = { salva: { id: nova.id, edicao: id !== undefined } }
        // A questão salva é a mais nova, então está na primeira página do tópico dela
        navegar(voltar ?? enderecoDaLista(filtro && dados.topico.trim()), { replace: true, state: estado })
      },
    })
  }

  return (
    <div className={estilos.edicao}>
      <form
        className={estilos.formulario}
        noValidate
        onSubmit={e => {
          e.preventDefault()
          salvar()
        }}
      >
        <label className={estilos.campo}>
          <span>Tópico</span>
          <select value={dados.topico} disabled={!topicos.data} onChange={e => mudar({ topico: e.target.value })}>
            <option value="" disabled>
              {topicos.isPending ? 'Carregando tópicos' : 'Escolha o tópico'}
            </option>
            {(topicos.data ?? [dados.topico].filter(Boolean)).map(t => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        {topicos.isError && <Erro erro={topicos.error} tentarDeNovo={() => topicos.refetch()} />}
        <label className={estilos.campo}>
          <span>Enunciado</span>
          <textarea rows={5} value={dados.enunciado} maxLength={5000} onChange={e => mudar({ enunciado: e.target.value })} />
        </label>

        <fieldset className={estilos.campo}>
          <legend>Alternativas</legend>
          <p className={estilos.nota}>Marque as corretas. O aluno vê as alternativas em ordem sorteada.</p>
          <ul className={estilos.alternativas}>
            {dados.alternativas.map((a, i) => (
              <li key={i}>
                <label className={estilos.correta}>
                  <input type="checkbox" checked={a.correta} onChange={e => mudarAlternativa(i, { correta: e.target.checked })} />
                  Correta<span className="so-leitor">: alternativa {i + 1}</span>
                </label>
                <textarea
                  rows={1}
                  aria-label={`Texto da alternativa ${i + 1}`}
                  value={a.texto}
                  maxLength={1000}
                  onChange={e => mudarAlternativa(i, { texto: e.target.value })}
                />
                <button
                  type="button"
                  className={estilos.remover}
                  disabled={dados.alternativas.length <= MINIMO_ALTERNATIVAS}
                  onClick={() => mudar({ alternativas: dados.alternativas.filter((_, j) => j !== i) })}
                >
                  Remover<span className="so-leitor"> alternativa {i + 1}</span>
                </button>
              </li>
            ))}
          </ul>
          <div>
            <Botao
              variante="contorno"
              disabled={dados.alternativas.length >= MAXIMO_ALTERNATIVAS}
              onClick={() => mudar({ alternativas: [...dados.alternativas, { texto: '', correta: false }] })}
            >
              Adicionar alternativa
            </Botao>
          </div>
        </fieldset>

        <label className={estilos.campo}>
          <span>Explicação (opcional)</span>
          <textarea rows={4} value={dados.explicacao} maxLength={5000} onChange={e => mudar({ explicacao: e.target.value })} />
        </label>

        <div ref={avisos} tabIndex={-1} className={estilos.avisos} role="group" aria-label="Problemas para salvar">
          {tentou && problemas.length > 0 && (
            <ul className={estilos.problemas} role="alert">
              {problemas.map(p => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          )}
          {salvamento.isError && <Erro erro={salvamento.error} />}
          {salvamento.error instanceof ErroDaApi && salvamento.error.status === 404 && (
            <p className={estilos.nota}>Alguém da equipe pode ter editado ou desativado esta questão. Copie o que mudou e abra a versão atual pela lista.</p>
          )}
        </div>
        <div className={estilos.acoes}>
          <Botao type="submit" disabled={salvamento.isPending || (id !== undefined && !mudou)}>
            {salvamento.isPending ? 'Salvando' : id ? 'Salvar alterações' : 'Cadastrar questão'}
          </Botao>
          <BotaoLink to={voltar ?? enderecoDaLista(filtro)} variante="contorno">
            Cancelar
          </BotaoLink>
        </div>
      </form>

      <Previa dados={dados} />

      {saida.state === 'blocked' && (
        <Dialogo titulo="Sair sem salvar?" confirmar="Descartar" cancelar="Continuar editando" perigo aoConfirmar={() => saida.proceed()} aoFechar={() => saida.reset()}>
          <p>O que você escreveu nesta questão será perdido.</p>
        </Dialogo>
      )}
    </div>
  )
}

/** Usa o mesmo componente da prova, então o que aparece aqui é o que o aluno vê. */
function Previa({ dados }: { dados: DadosDaQuestao }) {
  const [respondida, setRespondida] = useState(false)
  const alternativas = dados.alternativas.map((a, i) => ({ id: String(i), texto: a.texto.trim() || `Alternativa ${i + 1}` }))
  const corretas = alternativas.filter((_, i) => dados.alternativas[i]!.correta).map(a => a.id)
  return (
    <section className={estilos.previa} aria-label="Prévia">
      <div className={estilos.cabecalhoDaPrevia}>
        <h2>Prévia</h2>
        <label className={estilos.correta}>
          <input type="checkbox" checked={respondida} onChange={e => setRespondida(e.target.checked)} />
          Mostrar respondida
        </label>
      </div>
      <Questao
        questao={{
          id: 0,
          topico: dados.topico.trim() || 'Tópico',
          enunciado: dados.enunciado.trim() || 'O enunciado aparece aqui.',
          alternativas,
          quantidadeCorretas: corretas.length || 1,
        }}
        marcadas={respondida ? corretas : []}
        correcao={respondida && corretas.length ? { acertou: true, corretas, explicacao: dados.explicacao.trim() } : undefined}
      />
      {respondida && !corretas.length && <p className={estilos.nota}>Marque a alternativa correta para ver a correção.</p>}
    </section>
  )
}

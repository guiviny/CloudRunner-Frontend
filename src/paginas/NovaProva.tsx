import { useMutation } from '@tanstack/react-query'
import { useMemo } from 'react'
import { useNavigate } from 'react-router'
import { conferirConta, iniciarProva, LINK_DE_LOGIN, useContaConferida } from '../api/consultas'
import { BotaoLink } from '../componentes/Botao'
import { EscolhaDeQuestoes } from '../componentes/EscolhaDeQuestoes'
import { FundoDeNuvens } from '../componentes/FundoDeNuvens'
import { Pagina } from '../componentes/Layout'
import { Aviso } from '../componentes/Painel'
import { TorreDeEscolha } from '../componentes/TorreDeEscolha'
import { buscarPendente, guardar } from '../prova/armazenamento'
import { calcularDesvio, MINIMO_PARA_RANKING, minutosDeProva, NOME_DO_NIVEL } from '../prova/regras'
import estilos from './NovaProva.module.css'

export function NovaProva() {
  const navegar = useNavigate()
  const { conta, conferindo } = useContaConferida()
  const pendente = useMemo(() => (conferindo ? null : buscarPendente(conta)), [conta, conferindo])
  const inicio = useMutation({
    mutationFn: async ({ quantidade, topicos }: { quantidade: number; topicos: string[] }) => {
      // A conta em cache pode ter mudado em outra aba, e a prova precisa guardar o dono certo
      const [prova, dona] = await Promise.all([iniciarProva(quantidade, topicos), conferirConta()])
      return { ...prova, dono: dona === undefined ? undefined : (dona?.email ?? null) }
    },
    onSuccess: ({ dados, resposta, dono }) => {
      guardar({ ...dados, dono, desvio: calcularDesvio(resposta.headers.get('date'), Date.now()), respostas: {}, revisar: [] })
      navegar(`/prova/${dados.id}`)
    },
  })

  return (
    <Pagina titulo="Nova prova" descricao="Questões da AWS Cloud Practitioner. O tempo começa ao iniciar, no ritmo da prova real. Com todos os tópicos, elas seguem os pesos oficiais.">
      <FundoDeNuvens />
      {pendente && (
        <Aviso>
          {pendente.vencida ? (
            <p>
              <strong>O tempo desta prova acabou.</strong> Você ainda pode entregá-la até 24 horas depois do fim do prazo, sem valer para o
              ranking.
            </p>
          ) : (
            <p>Você tem uma prova em andamento, e o tempo dela continua correndo.</p>
          )}
          <BotaoLink to={`/prova/${pendente.prova.id}`} variante="contorno">
            {pendente.vencida ? 'Entregar prova' : 'Continuar prova'}
          </BotaoLink>
        </Aviso>
      )}
      <EscolhaDeQuestoes
        acao="Iniciar prova"
        enviando={inicio.isPending}
        erro={inicio.error}
        aoEscolher={(quantidade, topicos) => inicio.mutate({ quantidade, topicos })}
        resumo={questoes => (
          <div className={estilos.resumo}>
            <TorreDeEscolha acesas={questoes} />
            <p className={estilos.tempo}>
              Você terá <strong>{minutosDeProva(questoes)} minutos</strong> de prova.
            </p>
            {conta && (
              <p className={estilos.ranking}>
                {conta.nivel ? (
                  <>
                    Seu nível: <strong>{NOME_DO_NIVEL[conta.nivel]}</strong>. Quanto mais você acerta nas provas do ranking, mais questões
                    difíceis recebe.
                  </>
                ) : (
                  `Seu nível aparece depois da primeira prova que valer para o ranking, com ${MINIMO_PARA_RANKING} questões ou mais.`
                )}
              </p>
            )}
            <p className={estilos.ranking}>
              {questoes < MINIMO_PARA_RANKING
                ? `Provas com menos de ${MINIMO_PARA_RANKING} questões não contam para o ranking.`
                : conta && 'Entregue no prazo para pontuar no ranking.'}
              {!conta && (
                <>
                  {' '}
                  <a href={LINK_DE_LOGIN}>Entre com sua conta Google</a> antes de iniciar para ver o gabarito no fim
                  {questoes >= MINIMO_PARA_RANKING && ' e pontuar no ranking'}. Sem login, são até 3 provas a cada 24 horas.
                </>
              )}
            </p>
          </div>
        )}
      />
    </Pagina>
  )
}

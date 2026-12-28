import { useState } from 'react'
import { useParams } from 'react-router'
import { LINK_DE_LOGIN, useContaConferida } from '../api/consultas'
import { BotaoLink } from '../componentes/Botao'
import { Pagina } from '../componentes/Layout'
import { Aviso, Carregando, Painel } from '../componentes/Painel'
import { Questao } from '../componentes/Questao'
import { AcoesDaQuestao } from '../estudo/ui/AcoesDaQuestao'
import { ehDeOutraConta, ler } from '../prova/armazenamento'
import { combinar, desempenhoDosAlunos, MINIMO_PARA_RANKING } from '../prova/regras'
import { ProvaDeOutraConta, ProvaJaEntregue, ProvaPerdida } from './Prova'
import estilos from './Resultado.module.css'

export function Resultado() {
  const { id = '' } = useParams()
  const { conta, conferindo } = useContaConferida()
  const [soErros, setSoErros] = useState(false)
  const prova = ler(id)
  const resultado = prova?.resultado
  if (!prova) return <ProvaPerdida />
  if (prova.dono && conferindo) return <Carregando />
  if (ehDeOutraConta(prova, conta)) return <ProvaDeOutraConta />
  if (!resultado) return prova.jaEntregue ? <ProvaJaEntregue deVisitante={prova.dono === null} logado={!!conta} /> : <ProvaPerdida />

  const itens = combinar(prova.questoes, resultado.questoes).map((item, i) => ({ ...item, numero: i + 1 }))
  const erros = itens.filter(i => !i.correcao.acertou)

  return (
    <Pagina titulo="Resultado">
      <div className={estilos.placar}>
        <p className={estilos.percentual}>{resultado.percentual}%</p>
        <div className={estilos.detalhe}>
          <strong>
            {resultado.acertos} de {resultado.total} certas
          </strong>
          <span>{resultado.pontos} pontos: 10 por acerto fácil, 15 por médio e 20 por difícil</span>
          <span>
            {resultado.valeRanking
              ? 'Valeu para o ranking. Conta a sua melhor prova de cada dia.'
              : resultado.total < MINIMO_PARA_RANKING
                ? `Não vale para o ranking: a prova teve menos de ${MINIMO_PARA_RANKING} questões.`
                : conta
                  ? 'Não vale para o ranking: a prova foi iniciada sem login, entregue fora do prazo ou outra prova já tinha mostrado o gabarito.'
                  : 'Não vale para o ranking: a prova foi feita sem login.'}
          </span>
        </div>
      </div>
      <div className={estilos.acoes}>
        <BotaoLink to="/prova">Fazer outra prova</BotaoLink>
        <BotaoLink to="/ranking" variante="contorno">
          Ver ranking
        </BotaoLink>
      </div>

      <Painel titulo="Desempenho por tópico">
        <ul className={estilos.topicos}>
          {resultado.topicos.map(t => (
            <li key={t.topico} className={estilos.topico}>
              <span>{t.topico}</span>
              <span>
                {t.acertos} de {t.total}
              </span>
              <div className={estilos.trilho} aria-hidden="true">
                <div style={{ width: `${(t.acertos / t.total) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </Painel>

      {itens.length === 0 ? (
        <Aviso>
          <p>
            O gabarito só aparece em provas iniciadas com login.{' '}
            {conta ? 'Faça outra prova para ver a correção.' : <><a href={LINK_DE_LOGIN}>Entre com sua conta Google</a> antes da próxima.</>}
          </p>
        </Aviso>
      ) : (
        <>
          <h2>Revisão das questões</h2>
          {erros.length > 0 && erros.length < itens.length && (
            <label className={estilos.filtro}>
              <input type="checkbox" checked={soErros} onChange={e => setSoErros(e.target.checked)} />
              Mostrar só as que errei ({erros.length})
            </label>
          )}
          <ol className={estilos.revisao}>
            {(soErros ? erros : itens).map(({ questao, correcao, numero }) => {
              const alunos = desempenhoDosAlunos(correcao.percentualDeAcerto)
              return (
                <li key={questao.id}>
                  <h3>Questão {numero}</h3>
                  <Questao questao={questao} marcadas={correcao.marcadas} correcao={correcao} />
                  {alunos && <p className={estilos.alunos}>{alunos}</p>}
                  <AcoesDaQuestao questao={questao} />
                </li>
              )
            })}
          </ol>
        </>
      )}
    </Pagina>
  )
}

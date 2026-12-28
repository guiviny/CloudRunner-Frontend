import { Botao, BotaoLink } from '../../componentes/Botao'
import { Pagina } from '../../componentes/Layout'
import { Aviso, Carregando, Erro } from '../../componentes/Painel'
import { useFavoritas, useMudarFavorita } from '../application/favoritas'
import { useTreino } from '../application/treino'
import { tamanhoDoTreino } from '../domain/treino'
import { BotaoDeTreino } from './BotaoDeTreino'
import { CartaoDeQuestao } from './CartaoDeQuestao'
import { ExigeLogin } from './ExigeLogin'
import estilos from './Lista.module.css'
import { Sessao } from './Sessao'

const TITULO = 'Questões favoritas'

export function Favoritas() {
  return (
    <ExigeLogin titulo={TITULO} motivo="para guardar as questões que você quer rever.">
      <Lista />
    </ExigeLogin>
  )
}

function Lista() {
  const favoritas = useFavoritas()
  const mudanca = useMudarFavorita()
  const treino = useTreino()
  if (treino.data?.length) return <Sessao questoes={treino.data} aoSair={treino.reset} />

  const total = favoritas.data?.length ?? 0
  const treinar = () => treino.mutate({ quantidade: tamanhoDoTreino(total), topicos: [], dificuldades: [], situacao: 'favoritas' })
  return (
    <Pagina titulo={TITULO} descricao="As que você marcou para rever, da mais recente para a mais antiga.">
      {favoritas.isPending && <Carregando>Carregando questões</Carregando>}
      {favoritas.isError && <Erro erro={favoritas.error} tentarDeNovo={() => favoritas.refetch()} />}
      {treino.isError && <Erro erro={treino.error} />}
      {mudanca.isError && <Erro erro={mudanca.error} />}

      {favoritas.data && total === 0 && (
        <Aviso>
          <p>Você ainda não tem favoritas. Durante o estudo, use “Adicionar às favoritas” na questão.</p>
          <BotaoLink to="/estudo">Estudar</BotaoLink>
        </Aviso>
      )}
      {total > 0 && (
        <>
          <div className={estilos.barra}>
            <p className={estilos.nota} role="status">
              {total} {total === 1 ? 'questão' : 'questões'}
            </p>
            <BotaoDeTreino verbo="Treinar" questoesNaLista={total} enviando={treino.isPending} aoClicar={treinar} />
          </div>
          <ul className={estilos.lista}>
            {favoritas.data?.map(questao => (
              <CartaoDeQuestao key={questao.id} questao={questao}>
                <div>
                  <Botao variante="contorno" onClick={() => mudanca.mutate({ questao, favorita: false })}>
                    Remover<span className="so-leitor"> das favoritas: {questao.enunciado}</span>
                  </Botao>
                </div>
              </CartaoDeQuestao>
            ))}
          </ul>
        </>
      )}
    </Pagina>
  )
}

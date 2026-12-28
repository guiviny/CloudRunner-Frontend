import { LINK_DE_LOGIN, useConta, useRanking } from '../api/consultas'
import { BotaoLink } from '../componentes/Botao'
import { Pagina } from '../componentes/Layout'
import { Aviso, Carregando, Erro } from '../componentes/Painel'
import { TabelaRanking } from '../componentes/TabelaRanking'
import { Trofeu } from '../componentes/Trofeu'
import estilos from './Ranking.module.css'

export function Ranking() {
  const { data, isPending, isError, error, refetch } = useRanking()
  const { data: conta } = useConta()
  return (
    <Pagina titulo="Ranking" descricao="Os 100 primeiros. Conta a melhor prova de cada dia, com 10 questões ou mais e entregue no prazo. Cada acerto vale 10 pontos na questão fácil, 15 na média e 20 na difícil.">
      <div className={estilos.quadro}>
        <Trofeu className={estilos.trofeu} />
        <div className={estilos.lista}>
          {conta === null && (
            <Aviso>
              <p>
                <strong>Só aparece no ranking quem está logado.</strong> <a href={LINK_DE_LOGIN}>Entre com sua conta Google</a> antes de
                iniciar a prova. Provas feitas como visitante não contam.
              </p>
            </Aviso>
          )}
          {isPending && <Carregando />}
          {isError && <Erro erro={error} tentarDeNovo={() => refetch()} />}
          {data?.length === 0 && (
            <Aviso>
              <p>Ninguém pontuou ainda. O primeiro lugar está livre.</p>
              <BotaoLink to="/prova">Fazer uma prova</BotaoLink>
            </Aviso>
          )}
          {!!data?.length && <TabelaRanking posicoes={data} />}
        </div>
      </div>
    </Pagina>
  )
}

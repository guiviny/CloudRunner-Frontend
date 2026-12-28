import { Link, useSearchParams } from 'react-router'
import { useRanking } from '../api/consultas'
import { BotaoLink } from '../componentes/Botao'
import { CidadeAnimada } from '../componentes/CidadeAnimada'
import { Aviso, Carregando, Erro } from '../componentes/Painel'
import { TabelaRanking } from '../componentes/TabelaRanking'
import estilos from './Inicio.module.css'

// Amostra de uma prova pela metade: a janela branca é a questão atual
const JANELAS = Array.from({ length: 65 }, (_, i) => (i === 23 ? estilos.atual : i > 23 || i === 8 || i === 16 ? '' : estilos.acesa))

/** A API volta para cá com ?login= quando a entrada não dá certo. */
const AVISO_DO_LOGIN: Record<string, string> = {
  cancelado: 'O login foi cancelado. Você pode continuar como visitante.',
  limite: 'Houve muitos pedidos da sua rede em pouco tempo. Espere um minuto e entre de novo.',
  falhou: 'Não foi possível entrar. Tente de novo e confira se o e-mail da sua conta Google está verificado.',
}

export function Inicio() {
  const [parametros] = useSearchParams()
  const ranking = useRanking()
  const avisoDoLogin = AVISO_DO_LOGIN[parametros.get('login') ?? '']

  return (
    <>
      <title>CloudRunner | Simulados da AWS Cloud Practitioner</title>
      <section className={estilos.abertura}>
        <CidadeAnimada />
        <div className={estilos.chamada}>
          {avisoDoLogin && (
            <Aviso>
              <p role="status">{avisoDoLogin}</p>
            </Aviso>
          )}
          <h1>A cidade inteira roda na nuvem.</h1>
          <p>Bancos, hospitais, semáforos. Treine para a AWS Cloud Practitioner e entenda o que mantém tudo isso de pé.</p>
          <div className={estilos.acoes}>
            <BotaoLink to="/prova">Fazer uma prova</BotaoLink>
            <BotaoLink to="/estudo" variante="contorno">
              Estudar sem tempo
            </BotaoLink>
          </div>
        </div>
      </section>

      <section className={estilos.faixa}>
        <div className={estilos.texto}>
          <h2>Cada janela é uma questão.</h2>
          <p>Você responde e a luz acende. São 65 questões em 90 minutos, no ritmo da prova real, e a torre mostra o que ainda falta.</p>
          <p>Hoje, todas as questões são da certificação AWS Certified Cloud Practitioner (CLF-C02). Outras certificações podem chegar mais adiante.</p>
        </div>
        <div className={estilos.janelas} aria-hidden="true">
          {JANELAS.map((classe, i) => (
            <span key={i} className={classe} />
          ))}
        </div>
      </section>

      <section className={estilos.faixa}>
        <div className={estilos.texto}>
          <h2>Quem está na frente</h2>
          <p>Só aparece no ranking quem está logado. Entre antes de iniciar a prova, faça 10 questões ou mais e entregue no prazo.</p>
          <p>
            <Link to="/ranking">Ver ranking completo</Link>
          </p>
        </div>
        <div>
          {ranking.isPending && <Carregando />}
          {ranking.isError && <Erro erro={ranking.error} tentarDeNovo={() => ranking.refetch()} />}
          {ranking.data?.length === 0 && (
            <Aviso>
              <p>Ninguém pontuou ainda. O primeiro lugar está livre.</p>
            </Aviso>
          )}
          {!!ranking.data?.length && <TabelaRanking posicoes={ranking.data.slice(0, 5)} />}
        </div>
      </section>
    </>
  )
}

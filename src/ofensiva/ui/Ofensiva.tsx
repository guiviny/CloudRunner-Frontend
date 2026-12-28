import { BotaoLink } from '../../componentes/Botao'
import { Carregando, Erro } from '../../componentes/Painel'
import { useOfensiva } from '../application/ofensiva'
import { estadoDaOfensiva, FRASES, type Ofensiva as DadosDaOfensiva } from '../domain/ofensiva'
import { contar } from '../domain/textos'
import { Fogueira } from './Fogueira'
import { MapaDeAtividade } from './MapaDeAtividade'
import estilos from './Ofensiva.module.css'

export function Ofensiva() {
  const { data, isPending, isError, error, refetch } = useOfensiva()
  if (isPending) return <Carregando />
  if (isError) return <Erro erro={error} tentarDeNovo={() => refetch()} />
  return (
    <div className={estilos.ofensiva}>
      <Sequencia ofensiva={data} />
      <MapaDeAtividade hoje={data.hoje} dias={data.dias} />
    </div>
  )
}

function Sequencia({ ofensiva }: { ofensiva: DadosDaOfensiva }) {
  const { atual, recorde } = ofensiva
  const estado = estadoDaOfensiva(ofensiva)
  return (
    <div className={estilos.sequencia}>
      <div className={estilos.cena}>
        <Fogueira estado={estado} />
      </div>
      <div className={estilos.texto}>
        <p className={estilos.atual}>
          <strong>{atual}</strong> {atual === 1 ? 'dia seguido' : 'dias seguidos'}
        </p>
        <p>{FRASES[estado]}</p>
        <p className={estilos.nota}>Recorde: {contar(recorde, 'dia', 'dias')}</p>
      </div>
      {estado !== 'garantida' && <BotaoLink to="/estudo">Estudar agora</BotaoLink>}
    </div>
  )
}

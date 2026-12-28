import { useConta } from '../api/consultas'
import type { PosicaoRanking } from '../api/tipos'
import estilos from './TabelaRanking.module.css'
import { TrofeuPequeno } from './Trofeu'

export function TabelaRanking({ posicoes }: { posicoes: PosicaoRanking[] }) {
  const { data: conta } = useConta()
  return (
    <table>
      <thead>
        <tr>
          <th scope="col">Posição</th>
          <th scope="col">Apelido</th>
          <th scope="col" className="numero">
            Pontos
          </th>
        </tr>
      </thead>
      <tbody>
        {posicoes.map(({ posicao, apelido, pontos }) => {
          const ehVoce = apelido === conta?.apelido
          return (
            <tr key={apelido} className={`${posicao <= 3 ? estilos.podio : ''} ${ehVoce ? estilos.eu : ''}`}>
              <td className={estilos.posicao}>{posicao}</td>
              <td className={estilos.apelido}>
                {apelido}
                {posicao <= 3 && <TrofeuPequeno />}
                {ehVoce && <span className={estilos.voce}>você</span>}
              </td>
              <td className="numero">{pontos.toLocaleString('pt-BR')}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

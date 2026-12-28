import { useId } from 'react'
import { LINK_DE_LOGIN, useConta } from '../../api/consultas'
import type { Dificuldade } from '../../api/tipos'
import { NOME_DA_DIFICULDADE } from '../../prova/regras'
import { alternarDificuldade, type FiltroDeTreino, SITUACOES, type Situacao } from '../domain/treino'
import estilos from './OpcoesDeFiltro.module.css'

export type OpcoesEscolhidas = Omit<FiltroDeTreino, 'topicos'>

const NOME_DA_SITUACAO: Record<Situacao, string> = {
  ineditas: 'Inéditas',
  erradas: 'Que errei',
  favoritas: 'Favoritas',
}
const DIFICULDADES = Object.keys(NOME_DA_DIFICULDADE) as Dificuldade[]

interface Props {
  opcoes: OpcoesEscolhidas
  aoMudar: (opcoes: OpcoesEscolhidas) => void
}

export function OpcoesDeFiltro(props: Props) {
  return (
    <>
      <EscolhaDeSituacao {...props} />
      <EscolhaDeDificuldade {...props} />
    </>
  )
}

function EscolhaDeSituacao({ opcoes, aoMudar }: Props) {
  const nome = useId()
  const { data: conta } = useConta()
  return (
    <fieldset className={estilos.grupo}>
      <legend>Quais questões?</legend>
      <div className={estilos.opcoes}>
        <label>
          <input type="radio" name={nome} checked={!opcoes.situacao} onChange={() => aoMudar({ ...opcoes, situacao: undefined })} />
          Todas
        </label>
        {SITUACOES.map(situacao => (
          <label key={situacao}>
            <input
              type="radio"
              name={nome}
              disabled={!conta}
              checked={opcoes.situacao === situacao}
              onChange={() => aoMudar({ ...opcoes, situacao })}
            />
            {NOME_DA_SITUACAO[situacao]}
          </label>
        ))}
      </div>
      {conta === null && (
        <p className={estilos.nota}>
          <a href={LINK_DE_LOGIN}>Entre com sua conta Google</a> para usar estas opções.
        </p>
      )}
    </fieldset>
  )
}

function EscolhaDeDificuldade({ opcoes, aoMudar }: Props) {
  const { dificuldades } = opcoes
  return (
    <fieldset className={estilos.grupo}>
      <legend>Qual dificuldade?</legend>
      <div className={estilos.opcoes}>
        <label>
          <input type="checkbox" checked={!dificuldades.length} onChange={() => aoMudar({ ...opcoes, dificuldades: [] })} />
          Qualquer uma
        </label>
        {DIFICULDADES.map(dificuldade => (
          <label key={dificuldade}>
            <input
              type="checkbox"
              checked={dificuldades.includes(dificuldade)}
              onChange={() => aoMudar({ ...opcoes, dificuldades: alternarDificuldade(dificuldades, dificuldade) })}
            />
            {NOME_DA_DIFICULDADE[dificuldade]}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

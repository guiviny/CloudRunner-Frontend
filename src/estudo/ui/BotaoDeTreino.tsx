import { Botao } from '../../componentes/Botao'
import { tamanhoDoTreino } from '../domain/treino'

interface Props {
  verbo: string
  questoesNaLista: number
  enviando: boolean
  aoClicar: () => void
}

export function BotaoDeTreino({ verbo, questoesNaLista, enviando, aoClicar }: Props) {
  const quantas = tamanhoDoTreino(questoesNaLista)
  return (
    <Botao disabled={enviando} onClick={aoClicar}>
      {enviando ? 'Sorteando questões' : `${verbo} ${quantas} ${quantas === 1 ? 'questão' : 'questões'}`}
    </Botao>
  )
}

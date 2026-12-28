import type { ReactNode } from 'react'
import type { Questao } from '../../api/tipos'
import { NOME_DA_DIFICULDADE } from '../../prova/regras'
import estilos from './Lista.module.css'

type Dados = Pick<Questao, 'topico' | 'enunciado' | 'dificuldade'>

/** Item das listas de questões do aluno, sem alternativas nem resposta. */
export function CartaoDeQuestao({ questao, children }: { questao: Dados; children?: ReactNode }) {
  return (
    <li>
      <p className={estilos.topico}>
        <span>{questao.topico}</span>
        {questao.dificuldade && (
          <span className={estilos.nota}>Dificuldade: {NOME_DA_DIFICULDADE[questao.dificuldade].toLowerCase()}</span>
        )}
      </p>
      <h2>{questao.enunciado}</h2>
      {children}
    </li>
  )
}

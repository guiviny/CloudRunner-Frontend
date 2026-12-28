import type { DiaDeAtividade } from './atividade'

export const SEMANAS = 53
const DIAS_DA_SEMANA = 7
const UM_DIA = 86_400_000
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

/** Uma semana por item, de domingo a sábado. A última termina hoje e pode ter menos de sete dias. */
export type Grade = DiaDeAtividade[][]

// Só a data, sem hora, é lida em UTC: o fuso do navegador não desloca o dia
export function somarDias(dia: string, quantidade: number): string {
  return new Date(Date.parse(dia) + quantidade * UM_DIA).toISOString().slice(0, 10)
}

export function montarGrade(hoje: string, dias: DiaDeAtividade[]): Grade {
  const respostas = new Map(dias.map(d => [d.dia, d.respostas]))
  const diaDaSemana = new Date(hoje).getUTCDay()
  const inicio = somarDias(hoje, -diaDaSemana - (SEMANAS - 1) * DIAS_DA_SEMANA)
  return Array.from({ length: SEMANAS }, (_, semana) => {
    const tamanho = semana === SEMANAS - 1 ? diaDaSemana + 1 : DIAS_DA_SEMANA
    return Array.from({ length: tamanho }, (_, i) => {
      const dia = somarDias(inicio, semana * DIAS_DA_SEMANA + i)
      return { dia, respostas: respostas.get(dia) ?? 0 }
    })
  })
}

/** Colunas que o nome de um mês ocupa. */
export const COLUNAS_DO_ROTULO = 2

export interface RotuloDeMes {
  mes: string
  /** Coluna da grade, a partir de 0. */
  coluna: number
}

/** O mês começa na primeira semana cujo domingo é dele. Fica sem nome o que não tiver espaço até o seguinte ou até o fim. */
export function rotulosDosMeses(grade: Grade): RotuloDeMes[] {
  const mesDaSemana = grade.map(semana => MESES[new Date(semana[0]!.dia).getUTCMonth()]!)
  return mesDaSemana
    .map((mes, coluna) => ({ mes, coluna }))
    .filter(({ mes, coluna }) => mes !== mesDaSemana[coluna - 1])
    .filter(({ coluna }, i, inicios) => (inicios[i + 1]?.coluna ?? grade.length) - coluna >= COLUNAS_DO_ROTULO)
}

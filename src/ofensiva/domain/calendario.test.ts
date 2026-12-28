import { expect, it } from 'vitest'
import { COLUNAS_DO_ROTULO, montarGrade, rotulosDosMeses, SEMANAS, somarDias } from './calendario'

const DOMINGO = '2026-12-27'
const SABADO = '2026-12-26'

it('com hoje no domingo, a última semana só tem hoje', () => {
  const grade = montarGrade(DOMINGO, [])
  expect(grade).toHaveLength(SEMANAS)
  expect(grade.at(-1)!.map(d => d.dia)).toEqual([DOMINGO])
  expect(grade[0]![0]!.dia).toBe('2025-12-28')
})

it('com hoje no sábado, a grade fica cheia, com 371 dias', () => {
  const grade = montarGrade(SABADO, [])
  expect(grade).toHaveLength(SEMANAS)
  expect(grade.flat()).toHaveLength(371)
  expect(grade.at(-1)!.at(-1)!.dia).toBe(SABADO)
  expect(grade[0]![0]!.dia).toBe('2025-12-21')
})

it('atravessa a virada do ano e o 29 de fevereiro sem pular nem repetir dias', () => {
  const dias = montarGrade('2028-03-01', []).flat().map(d => d.dia)
  expect(dias.slice(-3)).toEqual(['2028-02-28', '2028-02-29', '2028-03-01'])
  expect(dias[dias.indexOf('2027-12-31') + 1]).toBe('2028-01-01')
  expect(new Set(dias).size).toBe(dias.length)
})

it('põe as respostas no dia certo e ignora os que estão fora da grade', () => {
  const grade = montarGrade(DOMINGO, [
    { dia: '2025-12-27', respostas: 5 },
    { dia: '2026-12-25', respostas: 12 },
  ])
  expect(grade.flat().filter(d => d.respostas)).toEqual([{ dia: '2026-12-25', respostas: 12 }])
  // Sexta-feira da penúltima semana
  expect(grade.at(-2)![5]!.respostas).toBe(12)
})

it('nomeia cada mês na primeira semana que começa nele', () => {
  // A grade começa em 28/12/2025: "dez" só tem uma coluna e fica sem nome
  expect(rotulosDosMeses(montarGrade(DOMINGO, [])).map(r => `${r.mes} ${r.coluna}`)).toEqual([
    'jan 1', 'fev 5', 'mar 9', 'abr 14', 'mai 18', 'jun 23', 'jul 27', 'ago 31', 'set 36', 'out 40', 'nov 44', 'dez 49',
  ])
})

it('nunca sobrepõe os nomes nem passa do fim, qualquer que seja o dia', () => {
  for (let i = 0; i < 1500; i++) {
    const colunas = rotulosDosMeses(montarGrade(somarDias(DOMINGO, i), [])).map(r => r.coluna)
    const folgas = colunas.map((coluna, j) => (colunas[j + 1] ?? SEMANAS) - coluna)
    expect(Math.min(...folgas)).toBeGreaterThanOrEqual(COLUNAS_DO_ROTULO)
  }
})

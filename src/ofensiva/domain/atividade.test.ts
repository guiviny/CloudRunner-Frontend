import { expect, it } from 'vitest'
import { descreverDia, nivelDeAtividade, resumirAno } from './atividade'

it('muda de nível nos limites', () => {
  expect([0, 1, 9, 10, 19, 20, 39, 40, 500].map(nivelDeAtividade)).toEqual([0, 1, 1, 2, 2, 3, 3, 4, 4])
})

it('descreve o dia no singular e no plural', () => {
  expect(descreverDia({ dia: '2026-12-25', respostas: 12 })).toBe('12 questões em 25 de dezembro de 2026')
  expect(descreverDia({ dia: '2028-02-29', respostas: 1 })).toBe('1 questão em 29 de fevereiro de 2028')
  expect(descreverDia({ dia: '2027-01-01', respostas: 0 })).toBe('Nenhuma questão em 1 de janeiro de 2027')
})

it('resume o ano contando só os dias com atividade', () => {
  const dia = (respostas: number) => ({ dia: '2026-12-25', respostas })
  expect(resumirAno([dia(0)])).toBe('Nenhuma questão respondida no último ano.')
  expect(resumirAno([dia(0), dia(1)])).toBe('1 questão respondida em 1 dia no último ano.')
  expect(resumirAno([dia(1200), dia(34)])).toBe('1.234 questões respondidas em 2 dias no último ano.')
})

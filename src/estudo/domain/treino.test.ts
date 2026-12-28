import { expect, it } from 'vitest'
import { alternarDificuldade, motivoDeNaoHaverQuestoes, tamanhoDoTreino } from './treino'

it('marca e desmarca dificuldades', () => {
  expect(alternarDificuldade([], 'facil')).toEqual(['facil'])
  expect(alternarDificuldade(['facil', 'dificil'], 'facil')).toEqual(['dificil'])
})

it('limita o treino iniciado de uma lista', () => {
  expect([1, 10, 23].map(tamanhoDoTreino)).toEqual([1, 10, 10])
})

it('explica por que não há questões', () => {
  const motivo = (filtro: Partial<Parameters<typeof motivoDeNaoHaverQuestoes>[0]>) =>
    motivoDeNaoHaverQuestoes({ topicos: [], dificuldades: [], ...filtro })
  expect(motivo({ topicos: ['S3'] })).toMatch('tópicos escolhidos')
  expect(motivo({ situacao: 'ineditas' })).toMatch('já respondeu')
  expect(motivo({ situacao: 'favoritas' })).toMatch('favoritas')
  // Com mais de um filtro, não dá para culpar só a situação
  expect(motivo({ situacao: 'ineditas', topicos: ['S3'] })).toMatch('todos os filtros')
  expect(motivo({ dificuldades: ['dificil'] })).toMatch('todos os filtros')
})

import { expect, it } from 'vitest'
import { estadoDaOfensiva, FRASES, type Ofensiva } from './ofensiva'

const frase = (dados: Partial<Ofensiva>) =>
  FRASES[estadoDaOfensiva({ hoje: '2026-12-27', atual: 0, recorde: 0, respondeuHoje: false, dias: [], ...dados })]

it('escolhe a frase de cada estado', () => {
  expect(frase({})).toMatch('começar sua ofensiva')
  expect(frase({ atual: 1, recorde: 1, respondeuHoje: true })).toMatch('já estudou hoje')
  expect(frase({ atual: 3, recorde: 8 })).toMatch('não perder a sequência')
  expect(frase({ recorde: 8 })).toMatch('sequência terminou')
})

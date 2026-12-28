import { expect, it } from 'vitest'
import { ehFavorita, incluirFavorita, retirarFavorita } from './favoritas'

const questao = (id: number) => ({ id, topico: 'S3', enunciado: `q${id}` })

it('inclui no começo, sem repetir', () => {
  expect(incluirFavorita([questao(1)], questao(2)).map(f => f.id)).toEqual([2, 1])
  expect(incluirFavorita([questao(2), questao(1)], questao(1)).map(f => f.id)).toEqual([2, 1])
})

it('guarda só o que a lista mostra', () => {
  expect(incluirFavorita([], { ...questao(1), alternativas: [] } as never)).toEqual([questao(1)])
})

it('retira e reconhece as favoritas', () => {
  const lista = retirarFavorita([questao(1), questao(2)], 1)
  expect([ehFavorita(lista, 1), ehFavorita(lista, 2)]).toEqual([false, true])
})

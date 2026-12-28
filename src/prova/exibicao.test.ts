import { beforeEach, expect, it, vi } from 'vitest'
import { guardarExibicao, lerExibicao } from './exibicao'

const itens = new Map<string, string>()
beforeEach(() => {
  itens.clear()
  vi.stubGlobal('localStorage', {
    getItem: (c: string) => itens.get(c) ?? null,
    setItem: (c: string, v: string) => void itens.set(c, v),
  })
})

it('começa com a torre e o tempo à vista', () => expect(lerExibicao()).toEqual({ mapa: 'torre', tempo: true }))

it('lembra a escolha', () => {
  guardarExibicao({ mapa: 'oculto', tempo: false })
  expect(lerExibicao()).toEqual({ mapa: 'oculto', tempo: false })
})

it.each(['{', 'null', '{"mapa":"outro","tempo":"não"}'])('volta ao padrão com %s', salvo => {
  itens.set('exibicao-da-prova', salvo)
  expect(lerExibicao()).toEqual({ mapa: 'torre', tempo: true })
})

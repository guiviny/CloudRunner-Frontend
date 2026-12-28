import { beforeEach, expect, it, vi } from 'vitest'
import type { ProvaGuardada } from './armazenamento'

/** Um módulo novo não tem nada em memória, como numa página recarregada. */
const recarregar = () => {
  vi.resetModules()
  return import('./armazenamento')
}
let { buscarPendente, esquecerProvas, guardar, ler } = await recarregar()

const prova = (id: string, extra: Partial<ProvaGuardada> = {}): ProvaGuardada => ({
  id, expiraEm: 1000, questoes: [], desvio: 0, respostas: { 7: ['b'] }, revisar: [7], ...extra,
})

/** Imita o sessionStorage: os itens são propriedades próprias; os métodos, não. */
class Memoria {
  [chave: string]: unknown
  getItem(c: string) { return Object.hasOwn(this, c) ? this[c] : null }
  setItem(c: string, v: string) { this[c] = v }
  removeItem(c: string) { delete this[c] }
}

beforeEach(async () => {
  vi.stubGlobal('sessionStorage', new Memoria())
  ;({ buscarPendente, esquecerProvas, guardar, ler } = await recarregar())
})

it('recupera as respostas depois de recarregar', async () => {
  guardar(prova('x'))
  ;({ ler } = await recarregar())
  expect(ler('x')).toEqual(prova('x'))
  expect(ler('outra')).toBeNull()
})

it('ignora conteúdo corrompido', () => {
  sessionStorage.setItem('prova:x', '{')
  expect(ler('x')).toBeNull()
})

const HORA = 60 * 60_000
const ana = { email: 'ana@exemplo.com' }
const bia = { email: 'bia@exemplo.com' }

it('oferece a prova não entregue: primeiro a do prazo, depois a vencida', () => {
  guardar(prova('entregue', { resultado: {} as never }))
  guardar(prova('recebida', { jaEntregue: true }))
  expect(buscarPendente(null, 500)).toBeNull()
  guardar(prova('vencida', { expiraEm: 10 }))
  expect(buscarPendente(null, 500)).toMatchObject({ prova: { id: 'vencida' }, vencida: true })
  guardar(prova('aberta'))
  expect(buscarPendente(null, 500)).toMatchObject({ prova: { id: 'aberta' }, vencida: false })
})

it('esquece a vencida quando a API deixa de aceitar, pela hora do servidor', () => {
  guardar(prova('x'))
  expect(buscarPendente(null, 1000 + 24 * HORA - 1)?.vencida).toBe(true)
  expect(buscarPendente(null, 1000 + 24 * HORA)).toBeNull()
  guardar(prova('x', { desvio: -HORA }))
  expect(buscarPendente(null, 1000 + 24 * HORA)?.vencida).toBe(true)
})

it('esconde a prova só de outra conta', () => {
  guardar(prova('da-ana', { dono: ana.email }))
  expect(buscarPendente(bia, 500)).toBeNull()
  expect(buscarPendente(ana, 500)?.prova.id).toBe('da-ana')
  // Sessão vencida ou API fora do ar: pode ser a própria Ana
  expect(buscarPendente(null, 500)?.prova.id).toBe('da-ana')
  expect(buscarPendente(undefined, 500)?.prova.id).toBe('da-ana')
})

it.each([null, undefined])('mostra a prova com dono %s a quem entrar depois', dono => {
  guardar(prova('x', { dono }))
  expect(buscarPendente(ana, 500)?.prova.id).toBe('x')
})

it('ao sair, apaga as provas da aba e da memória, e nada mais', async () => {
  sessionStorage.setItem('outra-coisa', '1')
  guardar(prova('x'))
  esquecerProvas()
  expect(ler('x')).toBeNull()
  expect(Object.keys(sessionStorage)).toEqual(['outra-coisa'])
})

it('uma mudança atrasada não reabre a prova entregue', () => {
  guardar(prova('x', { jaEntregue: true }))
  guardar(prova('x'))
  expect(ler('x')?.jaEntregue).toBe(true)
})

it('mantém a prova em memória quando o armazenamento está cheio', () => {
  vi.stubGlobal('sessionStorage', { setItem() { throw new Error('cheio') } })
  guardar(prova('x'))
  expect(ler('x')).toEqual(prova('x'))
  expect(buscarPendente(null, 500)?.prova.id).toBe('x')
})

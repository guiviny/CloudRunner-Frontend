import { QueryObserver } from '@tanstack/react-query'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { pedir } from './cliente'
import { CHAVE_CONTA, clienteDeConsultas, conferirConta } from './consultas'

const naoEntrou = () => Response.json({ erro: { codigo: 'nao_autenticado', mensagem: '' } }, { status: 401 })
const esperar = () => new Promise(r => setTimeout(r, 30))
const HISTORICO = ['eu', 'provas']

beforeEach(() => {
  clienteDeConsultas.setQueryData(CHAVE_CONTA, { email: 'ana@exemplo.com' })
  clienteDeConsultas.setQueryData(HISTORICO, ['prova da Ana'])
})
afterEach(() => {
  clienteDeConsultas.clear()
  vi.unstubAllGlobals()
})

it('um 401 confere a conta uma vez, sem repetir o pedido que falhou', async () => {
  const busca = vi.fn(async (_url: string) => naoEntrou())
  vi.stubGlobal('fetch', busca)
  const naTela = [
    new QueryObserver(clienteDeConsultas, { queryKey: CHAVE_CONTA, queryFn: () => pedir('/eu').catch(() => null) }),
    new QueryObserver(clienteDeConsultas, { queryKey: ['eu', 'desempenho'], queryFn: () => pedir('/estudo/desempenho') }),
  ].map(o => o.subscribe(() => {}))
  await esperar()
  naTela.forEach(sair => sair())
  expect(busca.mock.calls.map(([url]) => url)).toEqual(['/api/estudo/desempenho', '/api/eu'])
  expect(clienteDeConsultas.getQueryData(CHAVE_CONTA)).toBeNull()
})

it('a sessão que venceu leva junto os dados do aluno', async () => {
  vi.stubGlobal('fetch', async () => naoEntrou())
  expect(await conferirConta()).toBeNull()
  expect(clienteDeConsultas.getQueryData(HISTORICO)).toBeUndefined()
})

it('outra conta não vê os dados da anterior, e a tela aberta busca os dela', async () => {
  const buscar = vi.fn(async () => ['da conta atual'])
  const sair = new QueryObserver(clienteDeConsultas, { queryKey: ['eu', 'ofensiva'], queryFn: buscar, staleTime: Infinity }).subscribe(() => {})
  await esperar()
  clienteDeConsultas.setQueryData(CHAVE_CONTA, { email: 'bia@exemplo.com' })
  expect(clienteDeConsultas.getQueryData(HISTORICO)).toBeUndefined()
  await esperar()
  expect(buscar).toHaveBeenCalledTimes(2)
  sair()
})

it('mudar o apelido não apaga nada', () => {
  clienteDeConsultas.setQueryData(CHAVE_CONTA, { email: 'ana@exemplo.com', apelido: 'novo' })
  expect(clienteDeConsultas.getQueryData(HISTORICO)).toEqual(['prova da Ana'])
})

it('sem conexão, vale a conta que já se conhecia', async () => {
  vi.stubGlobal('fetch', () => Promise.reject(new TypeError('failed')))
  expect(await conferirConta()).toMatchObject({ email: 'ana@exemplo.com' })
})

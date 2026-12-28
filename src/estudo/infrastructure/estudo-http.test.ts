import { afterEach, expect, it, vi } from 'vitest'
import { estudoHttp } from './estudo-http'

const simular = (corpo: unknown, status = 200) => {
  const fetch = vi.fn(async (_url: string, _opcoes: RequestInit) => new Response(status === 204 ? null : JSON.stringify(corpo), { status }))
  vi.stubGlobal('fetch', fetch)
  return () => fetch.mock.calls.map(([url, { method }]) => `${method} ${decodeURIComponent(url)}`)
}
afterEach(() => vi.unstubAllGlobals())

it('envia só os filtros escolhidos no sorteio', async () => {
  const chamadas = simular({ questoes: [] })
  await estudoHttp.sortear({ quantidade: 5, topicos: [], dificuldades: [] })
  await estudoHttp.sortear({ quantidade: 5, topicos: ['S3', 'EC2'], dificuldades: ['facil', 'media'], situacao: 'ineditas' })
  expect(chamadas()).toEqual([
    'GET /api/estudo/questoes?quantidade=5',
    'GET /api/estudo/questoes?quantidade=5&topico=S3&topico=EC2&dificuldade=facil&dificuldade=media&apenas=ineditas',
  ])
})

it('consulta o acerto por tópico na ordem da API', async () => {
  const topicos = [
    { topico: 'S3', questoes: 9, respondidas: 4, acertos: 1, percentual: 25 },
    { topico: 'EC2', questoes: 3, respondidas: 0, acertos: 0, percentual: null },
  ]
  const chamadas = simular({ topicos })
  expect(await estudoHttp.consultarAcertoPorTopico()).toEqual(topicos)
  expect(chamadas()).toEqual(['GET /api/estudo/desempenho'])
})

it('marca e desmarca favoritas', async () => {
  const chamadas = simular(null, 204)
  await estudoHttp.marcarFavorita(7)
  await estudoHttp.desmarcarFavorita(7)
  expect(chamadas()).toEqual(['PUT /api/favoritas/7', 'DELETE /api/favoritas/7'])
})

it('reporta a questão com o motivo e o comentário', async () => {
  const chamadas = simular(null, 204)
  await estudoHttp.reportar(7, { motivo: 'escrita', comentario: 'falta um acento' })
  expect(chamadas()).toEqual(['PUT /api/reportes/7'])
  expect(vi.mocked(fetch).mock.calls[0]![1]!.body).toBe('{"motivo":"escrita","comentario":"falta um acento"}')
})

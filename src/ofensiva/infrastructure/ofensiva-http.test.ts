import { afterEach, expect, it, vi } from 'vitest'
import { ofensivaHttp } from './ofensiva-http'

const simular = (corpo: unknown, status = 200) => {
  const fetch = vi.fn(async (_url: string, _opcoes: RequestInit) => new Response(JSON.stringify(corpo), { status }))
  vi.stubGlobal('fetch', fetch)
  return fetch
}
afterEach(() => vi.unstubAllGlobals())

it('consulta a ofensiva do aluno', async () => {
  const ofensiva = { hoje: '2026-12-27', atual: 3, recorde: 8, respondeuHoje: true, dias: [{ dia: '2026-12-25', respostas: 12 }] }
  const fetch = simular(ofensiva)
  expect(await ofensivaHttp.consultar()).toEqual(ofensiva)
  expect(fetch.mock.calls.map(([url, { method }]) => `${method} ${url}`)).toEqual(['GET /api/ofensiva'])
})

it('repassa a recusa da API', async () => {
  simular({ erro: { codigo: 'nao_autenticado', mensagem: 'Entre na sua conta' } }, 401)
  await expect(ofensivaHttp.consultar()).rejects.toMatchObject({ status: 401, message: 'Entre na sua conta' })
})

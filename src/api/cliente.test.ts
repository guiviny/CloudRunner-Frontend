import { afterEach, expect, it, vi } from 'vitest'
import { pedir } from './cliente'

const responder = (r: () => Response | Promise<never>) => vi.stubGlobal('fetch', vi.fn(async () => r()))
afterEach(() => vi.unstubAllGlobals())

it('converte o erro do backend', async () => {
  responder(() => Response.json({ erro: { codigo: 'invalido', mensagem: 'Dados inválidos', detalhes: ['apelido: curto'] } }, { status: 400 }))
  await expect(pedir('/eu')).rejects.toMatchObject({ status: 400, codigo: 'invalido', message: 'Dados inválidos', detalhes: ['apelido: curto'] })
})

it('trata erro sem JSON', async () => {
  responder(() => new Response('Bad gateway', { status: 502 }))
  await expect(pedir('/eu')).rejects.toMatchObject({ status: 502, codigo: 'interno' })
})

it('trata falta de conexão', async () => {
  responder(() => Promise.reject(new TypeError('failed')))
  await expect(pedir('/eu')).rejects.toMatchObject({ status: 0, codigo: 'sem_conexao' })
})

it('aceita resposta sem conteúdo', async () => {
  responder(() => new Response(null, { status: 204 }))
  await expect(pedir('/auth/sair', { metodo: 'POST' })).resolves.toBeUndefined()
})

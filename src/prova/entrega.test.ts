import { describe, expect, it } from 'vitest'
import { ErroDaApi } from '../api/cliente'
import type { Conta } from '../api/tipos'
import { FOLGA_PARA_ENTREGAR } from './armazenamento'
import { continuaSemResposta, ehJaEntregue, motivoDaFalha } from './entrega'

const erro = (status: number, codigo = '') => new ErroDaApi(status, codigo, '')

it('reconhece a prova já entregue', () => {
  expect(ehJaEntregue(erro(409, 'conflito'))).toBe(true)
  expect(ehJaEntregue(erro(404, 'nao_encontrado'))).toBe(false)
})

describe('entrega sem resposta', () => {
  it.each([erro(0), erro(500), erro(502), new SyntaxError('resposta cortada')])('trava as respostas: %s', e =>
    expect(continuaSemResposta(e, false)).toBe(true),
  )
  it.each([400, 401, 403, 404, 413, 429])('uma recusa %i no primeiro envio libera', status =>
    expect(continuaSemResposta(erro(status), false)).toBe(false),
  )
  it.each([401, 403, 404, 429])('uma recusa %i não prova que o envio anterior falhou', status =>
    expect(continuaSemResposta(erro(status), true)).toBe(true),
  )
  it.each([400, 413])('o conteúdo recusado com %i também foi recusado antes', status =>
    expect(continuaSemResposta(erro(status), true)).toBe(false),
  )
})

describe('motivo da falha', () => {
  const conta = { email: 'ana@exemplo.com' } as Conta
  const prova = { dono: conta.email, expiraEm: 1000, desvio: 0 }
  const motivo = (extra: Partial<Parameters<typeof motivoDaFalha>[1]>, quem: Conta | null | undefined, agora = 500, e = erro(404)) =>
    motivoDaFalha(e, { ...prova, ...extra }, quem, agora)

  it('sessão vencida', () => {
    expect(motivo({}, null)).toBe('sem_login')
    expect(motivo({ dono: undefined }, null)).toBe('sem_login')
  })
  it('não culpa a sessão sem saber ou na prova de visitante', () => {
    expect(motivo({}, undefined)).toBe('outro')
    expect(motivo({}, conta)).toBe('outro')
    expect(motivo({ dono: null }, null)).toBe('outro')
    expect(motivo({}, null, 500, erro(0))).toBe('outro')
  })
  it('passou das 24 horas', () => expect(motivo({ dono: null }, null, 1001 + FOLGA_PARA_ENTREGAR)).toBe('fora_do_prazo'))
})

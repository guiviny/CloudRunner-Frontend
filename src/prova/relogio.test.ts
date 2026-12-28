import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { conferirFim, houveSalto, medirDesvio, vigiarRelogio } from './relogio'

const INICIO = Date.parse('2026-12-28T12:00:00Z')
beforeEach(() => void vi.useFakeTimers({ now: INICIO }))
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

it('nota quando os dois relógios deixam de andar juntos', () => {
  const antes = { relogio: 1_000_000, corrido: 0 }
  expect(houveSalto(antes, { relogio: 1_060_000, corrido: 60_000 })).toBe(false)
  expect(houveSalto(antes, { relogio: 4_660_000, corrido: 60_000 })).toBe(true)
  expect(houveSalto(antes, { relogio: 400_000, corrido: 60_000 })).toBe(true)
})

describe('medir', () => {
  const responder = (r: () => Response | Promise<never>) => {
    const busca = vi.fn(async (_url: string, _opcoes: RequestInit) => r())
    vi.stubGlobal('fetch', busca)
    return busca
  }

  it('usa a hora da API, sem cache', async () => {
    const busca = responder(() => Response.json({ ok: true }, { headers: { date: new Date(INICIO + 60_000).toUTCString() } }))
    expect(await medirDesvio()).toBe(60_000)
    expect(busca).toHaveBeenCalledWith('/api/saude', expect.objectContaining({ cache: 'no-store' }))
  })
  it('não inventa um desvio sem resposta ou sem a hora', async () => {
    responder(() => Promise.reject(new TypeError('failed')))
    expect(await medirDesvio()).toBeNull()
    responder(() => Response.json({ ok: true }))
    expect(await medirDesvio()).toBeNull()
  })
})

describe('vigiar', () => {
  it('mede ao começar e de novo só quando o relógio salta', async () => {
    const medir = vi.fn(async () => 0)
    const aoMedir = vi.fn()
    const parar = vigiarRelogio(aoMedir, medir)
    await vi.advanceTimersByTimeAsync(60_000)
    expect(medir).toHaveBeenCalledTimes(1)

    vi.setSystemTime(Date.now() + 3_600_000)
    medir.mockResolvedValue(-3_600_000)
    await vi.advanceTimersByTimeAsync(60_000)
    expect(medir).toHaveBeenCalledTimes(2)
    expect(aoMedir).toHaveBeenLastCalledWith(-3_600_000)
    parar()
  })
  it('sem conexão, tenta de novo de tempos em tempos e não corrige nada', async () => {
    const medir = vi.fn(async (): Promise<number | null> => null)
    const aoMedir = vi.fn()
    const parar = vigiarRelogio(aoMedir, medir)
    await vi.advanceTimersByTimeAsync(25_000)
    expect(medir).toHaveBeenCalledTimes(3)
    expect(aoMedir).not.toHaveBeenCalled()
    parar()
    await vi.advanceTimersByTimeAsync(60_000)
    expect(medir).toHaveBeenCalledTimes(3)
  })
})

describe('fim do tempo', () => {
  it('não acaba se só o relógio do aluno estava adiantado', async () =>
    expect(await conferirFim(INICIO, async () => -60_000)).toEqual({ desvio: -60_000, restante: 60_000 }))
  it('acaba pela hora do servidor', async () => expect((await conferirFim(INICIO, async () => 0)).restante).toBe(0))
  it('sem conexão, não segura a entrega', async () =>
    expect(await conferirFim(INICIO + 5000, async () => null)).toEqual({ desvio: null, restante: 0 }))
})

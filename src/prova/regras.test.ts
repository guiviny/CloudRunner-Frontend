import { describe, expect, it } from 'vitest'
import type { Questao } from '../api/tipos'
import { alternar, calcularDesvio, combinar, desempenhoDosAlunos, folgaNoRitmo, formatarTempo, minutosDeProva, tempoRestante } from './regras'

const questao = (id: number, quantidadeCorretas = 1): Questao => ({
  id,
  quantidadeCorretas,
  topico: 'S3',
  enunciado: `Questão ${id}`,
  alternativas: ['a', 'b', 'c'].map(a => ({ id: a, texto: a })),
})

describe('tempo', () => {
  it('corrige o relógio adiantado do aluno', () => {
    const servidor = Date.parse('2026-12-22T12:00:00Z')
    const aluno = servidor + 600_000
    const desvio = calcularDesvio('Tue, 22 Dec 2026 12:00:00 GMT', aluno)
    expect(tempoRestante(servidor + 60_000, desvio, aluno)).toBe(60_000)
  })
  it('sem cabeçalho Date, confia no relógio do aluno', () => expect(calcularDesvio(null, 5)).toBe(0))
  it('nunca fica negativo', () => expect(tempoRestante(10, 0, 99)).toBe(0))
  it.each([[5_400_000, '01:30:00'], [59_001, '01:00'], [9_000, '00:09'], [0, '00:00']])('formata %i ms', (ms, texto) =>
    expect(formatarTempo(ms)).toBe(texto),
  )
  it('segue o ritmo de 65 questões em 90 minutos', () => expect(minutosDeProva(65)).toBe(90))
})

describe('ritmo', () => {
  const MINUTO = 60_000
  it('começa no ritmo', () => expect(folgaNoRitmo(65, 0, 90 * MINUTO)).toBe(0))
  it('mostra a folga de quem está adiantado', () => expect(folgaNoRitmo(65, 26, 60 * MINUTO)).toBe(6))
  it('só acusa atraso depois do tempo da questão atual', () => {
    expect(folgaNoRitmo(65, 26, 53 * MINUTO)).toBe(0)
    expect(folgaNoRitmo(65, 26, 50 * MINUTO)).toBe(-2)
  })
})

describe('alternar', () => {
  it('troca a escolha quando só há uma correta', () => expect(alternar(questao(1), ['a'], 'b')).toEqual(['b']))
  it('marca, desmarca e respeita o limite', () => {
    const q = questao(1, 2)
    expect(alternar(q, ['a'], 'b')).toEqual(['a', 'b'])
    expect(alternar(q, ['a', 'b'], 'a')).toEqual(['b'])
    expect(alternar(q, ['a', 'b'], 'c')).toEqual(['a', 'b'])
  })
})

it('combina pelo id, na ordem em que o aluno viu', () => {
  const corrigida = (questaoId: number) => ({ questaoId, acertou: true, marcadas: [], corretas: ['a'], explicacao: '' })
  const itens = combinar([questao(2), questao(1)], [corrigida(1), corrigida(2)])
  expect(itens.map(i => [i.questao.id, i.correcao.questaoId])).toEqual([[2, 2], [1, 1]])
})

it('fala da maioria dos alunos, se houver dados', () => {
  expect(desempenhoDosAlunos(80)).toBe('80% dos alunos acertam esta questão')
  expect(desempenhoDosAlunos(50)).toBe('50% dos alunos acertam esta questão')
  expect(desempenhoDosAlunos(30)).toBe('70% dos alunos erram esta questão')
  expect(desempenhoDosAlunos(0)).toBe('100% dos alunos erram esta questão')
  expect(desempenhoDosAlunos(null)).toBeNull()
  expect(desempenhoDosAlunos(undefined)).toBeNull()
})

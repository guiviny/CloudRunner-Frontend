import { expect, it } from 'vitest'
import { conquistados, enderecoDoEstudo, nivelDe, proximaCorrida, proximaMeta, resumoDasRespostas } from './desempenho'

const acerto = (percentual: number | null, respondidas = 10, questoes = 20) => ({
  topico: `S3 ${percentual}`,
  questoes,
  respondidas: percentual === null ? 0 : respondidas,
  acertos: Math.round(((percentual ?? 0) * respondidas) / 100),
  percentual,
})

it('sobe de nível conforme a porcentagem', () => {
  expect([null, 0, 39, 40, 69, 70, 89, 90, 100].map(p => nivelDe(acerto(p)))).toEqual([
    'largada',
    'aquecendo',
    'aquecendo',
    'ritmo',
    'ritmo',
    'disparando',
    'disparando',
    'conquistado',
    'conquistado',
  ])
})

it('só dá o troféu com 5 respostas ou com o tópico inteiro respondido', () => {
  expect(nivelDe(acerto(100, 4))).toBe('disparando')
  expect(nivelDe(acerto(100, 5))).toBe('conquistado')
  expect(nivelDe(acerto(100, 1, 2))).toBe('disparando')
  expect(nivelDe(acerto(100, 2, 2))).toBe('conquistado')
})

it('diz o que falta para o próximo nível', () => {
  expect(proximaMeta(acerto(null))).toMatch('primeira questão')
  expect(proximaMeta(acerto(10))).toMatch('40%')
  expect(proximaMeta(acerto(50))).toMatch('70%')
  expect(proximaMeta(acerto(80))).toBe('Chegue a 90% de acerto para ganhar o troféu.')
  expect(proximaMeta(acerto(100, 4))).toBe('Responda mais 1 questão e chegue a 90% de acerto para ganhar o troféu.')
  expect(proximaMeta(acerto(100, 2))).toMatch('mais 3 questões')
})

it('escolhe a próxima corrida, sem repetir tópico conquistado', () => {
  const [fraco, forte, novo] = [acerto(20), acerto(95), acerto(null)]
  expect(proximaCorrida([fraco, forte, novo])).toBe(fraco)
  expect(proximaCorrida([forte, novo])).toBe(novo)
  expect(proximaCorrida([forte])).toBeUndefined()
  expect(conquistados([fraco, forte, novo])).toBe(1)
})

it('leva o tópico inteiro no endereço, mesmo com acento, espaço e símbolos', () => {
  for (const topico of ['Computação', 'Bancos de dados', 'Custos & preços + impostos']) {
    const endereco = new URL(enderecoDoEstudo(topico), 'https://site.test')
    expect([endereco.pathname, endereco.searchParams.get('topico')]).toEqual(['/estudo', topico])
  }
})

it('resume as respostas do tópico', () => {
  expect([acerto(40, 5), acerto(100, 1), acerto(null)].map(resumoDasRespostas)).toEqual(['2 de 5 certas', '1 de 1 certa', 'Ainda sem respostas'])
})

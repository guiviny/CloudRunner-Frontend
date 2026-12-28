import { expect, it } from 'vitest'
import { errosPorQuestao, problemasDaQuestao, textoDaDificuldade, textoDoArquivo } from './regras'

const questao = {
  topico: 'Rede',
  enunciado: 'Qual?',
  explicacao: '',
  alternativas: [
    { texto: 'A', correta: true },
    { texto: 'B', correta: false },
  ],
}

it('aceita uma questão completa', () => expect(problemasDaQuestao(questao)).toEqual([]))

it('aponta tudo o que falta de uma vez', () => {
  const vazia = { ...questao, topico: ' ', enunciado: '', alternativas: [{ texto: '', correta: false }, { texto: ' ', correta: false }] }
  expect(problemasDaQuestao(vazia)).toEqual([
    'Escolha o tópico.',
    'Escreva o enunciado.',
    'Preencha ou remova as alternativas vazias.',
    'Marque ao menos uma alternativa correta.',
  ])
})

it('recusa alternativas repetidas e todas corretas', () => {
  const alternativas = [{ texto: 'A', correta: true }, { texto: 'A ', correta: true }]
  expect(problemasDaQuestao({ ...questao, alternativas })).toEqual(['Há alternativas repetidas.', 'Deixe ao menos uma alternativa incorreta.'])
})

it('descreve a dificuldade, mesmo com 0% de acerto ou sem respostas', () => {
  expect(textoDaDificuldade({ dificuldade: 'facil', percentualDeAcerto: 80 })).toBe('Fácil: 80% dos alunos acertam')
  expect(textoDaDificuldade({ dificuldade: 'dificil', percentualDeAcerto: 0 })).toBe('Difícil: 0% dos alunos acertam')
  expect(textoDaDificuldade({ dificuldade: 'media', percentualDeAcerto: null })).toBe('Média: ainda com poucas respostas')
})

it('separa os erros do arquivo por questão', () => {
  expect(errosPorQuestao(['questão 2: informe o tópico; há alternativa vazia', 'questão 5: não existe a alternativa e, f', 'outro'])).toEqual({
    questoes: [
      { numero: 2, problemas: ['informe o tópico', 'há alternativa vazia'] },
      { numero: 5, problemas: ['não existe a alternativa e, f'] },
    ],
    gerais: ['outro'],
  })
})

it('lê o CSV em UTF-8 e no formato do Excel', () => {
  expect(textoDoArquivo(new TextEncoder().encode('questão').buffer as ArrayBuffer)).toBe('questão')
  expect(textoDoArquivo(new Uint8Array([113, 117, 101, 115, 116, 0xe3, 111]).buffer)).toBe('questão')
})

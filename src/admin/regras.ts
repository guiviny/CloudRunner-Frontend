import type { DadosDaQuestao, QuestaoDoAdmin } from '../api/tipos'
import { NOME_DA_DIFICULDADE } from '../prova/regras'

export const MINIMO_ALTERNATIVAS = 2
export const MAXIMO_ALTERNATIVAS = 6

/** Repete as regras do backend para avisar antes de enviar. Quem decide continua sendo ele. */
export function problemasDaQuestao({ topico, enunciado, alternativas }: DadosDaQuestao): string[] {
  const textos = alternativas.map(a => a.texto.trim())
  const preenchidos = textos.filter(Boolean)
  const corretas = alternativas.filter(a => a.correta).length
  return [
    !topico.trim() && 'Escolha o tópico.',
    !enunciado.trim() && 'Escreva o enunciado.',
    preenchidos.length < textos.length && 'Preencha ou remova as alternativas vazias.',
    new Set(preenchidos).size < preenchidos.length && 'Há alternativas repetidas.',
    corretas === 0 && 'Marque ao menos uma alternativa correta.',
    corretas === textos.length && 'Deixe ao menos uma alternativa incorreta.',
  ].filter(p => p !== false)
}

/** "Fácil: 80% dos alunos acertam". Quem calcula é o backend. */
export function textoDaDificuldade({ dificuldade, percentualDeAcerto }: Pick<QuestaoDoAdmin, 'dificuldade' | 'percentualDeAcerto'>): string {
  const nome = NOME_DA_DIFICULDADE[dificuldade]
  return percentualDeAcerto === null ? `${nome}: ainda com poucas respostas` : `${nome}: ${percentualDeAcerto}% dos alunos acertam`
}

/** Agrupa "questão 3: há alternativa vazia; informe o tópico" pelo número da questão. */
export function errosPorQuestao(detalhes: string[]) {
  const questoes = new Map<number, string[]>()
  const gerais: string[] = []
  for (const detalhe of detalhes) {
    const achado = /^questão (\d+): (.+)$/is.exec(detalhe)
    if (!achado) {
      gerais.push(detalhe)
      continue
    }
    const numero = Number(achado[1])
    questoes.set(numero, [...(questoes.get(numero) ?? []), ...achado[2]!.split('; ')])
  }
  return { questoes: [...questoes].map(([numero, problemas]) => ({ numero, problemas })), gerais }
}

/** O Excel no Windows costuma salvar CSV fora de UTF-8, e os acentos chegariam trocados ao backend. */
export function textoDoArquivo(bytes: ArrayBuffer): string {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    return new TextDecoder('windows-1252').decode(bytes)
  }
}

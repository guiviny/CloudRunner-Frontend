import type { Dificuldade, Nivel, Questao, QuestaoCorrigida } from '../api/tipos'

export const MAXIMO_QUESTOES = 65
export const MINIMO_PARA_RANKING = 10
const MINUTOS_POR_QUESTAO = 90 / 65

export const minutosDeProva = (questoes: number) => Math.ceil(questoes * MINUTOS_POR_QUESTAO)

/** Diferença entre o relógio do servidor e o do aluno, em ms. */
export function calcularDesvio(dataDoServidor: string | null, agora: number): number {
  const servidor = Date.parse(dataDoServidor ?? '')
  return Number.isNaN(servidor) ? 0 : servidor - agora
}

/**
 * Compara o tempo gasto com o ritmo da prova real, em minutos inteiros:
 * positivo é folga, negativo é atraso. A questão em que o aluno está ainda não conta como atraso.
 */
export function folgaNoRitmo(total: number, respondidas: number, restante: number): number {
  const gasto = total * MINUTOS_POR_QUESTAO - restante / 60_000
  const previsto = respondidas * MINUTOS_POR_QUESTAO
  if (gasto < previsto) return Math.floor(previsto - gasto)
  return -Math.floor(Math.max(0, gasto - previsto - MINUTOS_POR_QUESTAO)) || 0
}

export const tempoRestante = (expiraEm: number, desvio: number, agora: number) => Math.max(0, expiraEm - (agora + desvio))

export function formatarTempo(ms: number): string {
  const segundos = Math.ceil(ms / 1000)
  const partes = [Math.floor(segundos / 60) % 60, segundos % 60]
  if (segundos >= 3600) partes.unshift(Math.floor(segundos / 3600))
  return partes.map(p => String(p).padStart(2, '0')).join(':')
}

/** Marca ou desmarca uma alternativa, respeitando quantas a questão pede. */
export function alternar(questao: Questao, marcadas: string[], id: string): string[] {
  if (questao.quantidadeCorretas === 1) return [id]
  if (marcadas.includes(id)) return marcadas.filter(m => m !== id)
  return marcadas.length < questao.quantidadeCorretas ? [...marcadas, id] : marcadas
}

/** O resultado não traz enunciados, por isso é unido às questões guardadas. */
export function combinar(questoes: Questao[], corrigidas: QuestaoCorrigida[]) {
  const porId = new Map(corrigidas.map(c => [c.questaoId, c]))
  return questoes.flatMap(questao => {
    const correcao = porId.get(questao.id)
    return correcao ? [{ questao, correcao }] : []
  })
}

export const NOME_DA_DIFICULDADE = { facil: 'Fácil', media: 'Média', dificil: 'Difícil' } as const satisfies Record<Dificuldade, string>

export const NOME_DO_NIVEL = {
  iniciante: 'Iniciante',
  intermediario: 'Intermediário',
  avancado: 'Avançado',
  especialista: 'Especialista',
} as const satisfies Record<Nivel, string>

/** Fala da maioria: "80% dos alunos acertam" ou "70% dos alunos erram". */
export function desempenhoDosAlunos(percentualDeAcerto?: number | null): string | null {
  if (percentualDeAcerto == null) return null
  return percentualDeAcerto >= 50
    ? `${percentualDeAcerto}% dos alunos acertam esta questão`
    : `${100 - percentualDeAcerto}% dos alunos erram esta questão`
}

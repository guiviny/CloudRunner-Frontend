/** Cada questão conta uma vez, pela resposta mais recente do aluno. */
export interface AcertoNoTopico {
  topico: string
  /** Quantas questões o tópico tem, respondidas ou não. */
  questoes: number
  respondidas: number
  acertos: number
  /** De 0 a 100, ou null se o aluno ainda não respondeu nada do tópico. */
  percentual: number | null
}

export type Nivel = 'largada' | 'aquecendo' | 'ritmo' | 'disparando' | 'conquistado'

export const NOME_DO_NIVEL: Record<Nivel, string> = {
  largada: 'Na largada',
  aquecendo: 'Aquecendo',
  ritmo: 'No ritmo',
  disparando: 'Disparando',
  conquistado: 'Conquistado',
}

/** Porcentagem de acerto em que cada nível começa. */
const RITMO = 40
const DISPARANDO = 70
const CONQUISTADO = 90
/** Acertar uma única questão não conquista o tópico. Nos tópicos menores, basta responder a todas. */
const MINIMO_DE_RESPOSTAS = 5

const respostasQueFaltam = ({ questoes, respondidas }: AcertoNoTopico) =>
  Math.max(0, Math.min(MINIMO_DE_RESPOSTAS, questoes) - respondidas)

export function nivelDe(acerto: AcertoNoTopico): Nivel {
  const { percentual } = acerto
  if (percentual === null) return 'largada'
  if (percentual < RITMO) return 'aquecendo'
  if (percentual < DISPARANDO) return 'ritmo'
  return percentual >= CONQUISTADO && !respostasQueFaltam(acerto) ? 'conquistado' : 'disparando'
}

/** O que falta para o aluno subir de nível no tópico. */
export function proximaMeta(acerto: AcertoNoTopico): string {
  const nivel = nivelDe(acerto)
  if (nivel === 'largada') return 'Responda a primeira questão para sair da largada.'
  if (nivel === 'aquecendo') return `Chegue a ${RITMO}% de acerto para entrar no ritmo.`
  if (nivel === 'ritmo') return `Chegue a ${DISPARANDO}% de acerto para disparar.`
  if (nivel === 'conquistado') return `Fique acima de ${CONQUISTADO - 1}% para não perder o troféu.`
  const faltam = respostasQueFaltam(acerto)
  const respostas = faltam ? `Responda mais ${faltam} ${faltam === 1 ? 'questão' : 'questões'} e c` : 'C'
  return `${respostas}hegue a ${CONQUISTADO}% de acerto para ganhar o troféu.`
}

export const conquistados = (topicos: AcertoNoTopico[]) => topicos.filter(t => nivelDe(t) === 'conquistado').length

/** O primeiro ainda não conquistado: a API já traz antes os que mais pedem estudo. */
export const proximaCorrida = (topicos: AcertoNoTopico[]) => topicos.find(t => nivelDe(t) !== 'conquistado')

/** Endereço da tela Estudo com o tópico já marcado. */
export const enderecoDoEstudo = (topico: string) => `/estudo?${new URLSearchParams({ topico })}`

export const resumoDasRespostas = ({ acertos, respondidas }: AcertoNoTopico) =>
  respondidas ? `${acertos} de ${respondidas} ${respondidas === 1 ? 'certa' : 'certas'}` : 'Ainda sem respostas'

import type { Conta, ProvaIniciada, Resultado } from '../api/tipos'

/** A API não devolve uma prova já iniciada, então ela fica guardada na aba até o fim. */
export interface ProvaGuardada extends ProvaIniciada {
  desvio: number
  respostas: Record<number, string[]>
  revisar: number[]
  resultado?: Resultado
  /** E-mail de quem iniciou; null se foi sem login. Falta quando não deu para saber e nas provas guardadas antes de isso existir. */
  dono?: string | null
  /** Houve um envio sem resposta: a API pode já ter a prova, e outras respostas seriam recusadas. */
  entregaSemResposta?: boolean
  /** A API disse que já tinha a prova, mas a nota não chegou a esta aba. */
  jaEntregue?: boolean
}

/** Depois do prazo, a API ainda aceita a entrega por este tempo, sem valer para o ranking. */
export const FOLGA_PARA_ENTREGAR = 24 * 60 * 60_000

type Pessoa = Pick<Conta, 'email'> | null | undefined

const PREFIXO = 'prova:'
/** Cobre navegadores que bloqueiam o sessionStorage: a prova só não sobrevive a uma recarga. */
const memoria = new Map<string, ProvaGuardada>()

const encerrada = (p: ProvaGuardada) => !!p.resultado || !!p.jaEntregue

export function guardar(prova: ProvaGuardada) {
  // A tela da prova pode guardar uma última mudança logo depois da entrega
  const atual = ler(prova.id)
  if (atual && encerrada(atual) && !encerrada(prova)) return
  memoria.set(prova.id, prova)
  try {
    sessionStorage.setItem(PREFIXO + prova.id, JSON.stringify(prova))
  } catch {
    // Sem espaço ou bloqueado: continua em memória
  }
}

export function ler(id: string): ProvaGuardada | null {
  const emMemoria = memoria.get(id)
  if (emMemoria) return emMemoria
  try {
    return JSON.parse(sessionStorage.getItem(PREFIXO + id) ?? 'null')
  } catch {
    return null
  }
}

/**
 * Uma prova só fica escondida de quem entrou com outra conta. Sem login, ela aparece: a sessão pode ter vencido
 * durante a prova, e a mesma pessoa vai entrar de novo.
 */
export const ehDeOutraConta = (prova: ProvaGuardada, conta: Pessoa) => !!prova.dono && !!conta && prova.dono !== conta.email

/** Prova desta aba que ainda pode ser entregue, se houver. A que está no prazo vem antes da vencida. */
export function buscarPendente(conta: Pessoa, agora = Date.now()): { prova: ProvaGuardada; vencida: boolean } | null {
  const pendentes = idsGuardados()
    .flatMap(id => ler(id) ?? [])
    .filter(p => !encerrada(p) && !ehDeOutraConta(p, conta))
    .map(prova => ({ prova, sobra: prova.expiraEm - (agora + prova.desvio) }))
    .filter(({ sobra }) => sobra > -FOLGA_PARA_ENTREGAR)
    .sort((a, b) => b.sobra - a.sobra)
  const primeira = pendentes[0]
  return primeira ? { prova: primeira.prova, vencida: primeira.sobra <= 0 } : null
}

/** Ao sair da conta, as provas não podem ficar para quem usar a aba depois. */
export function esquecerProvas() {
  const ids = idsGuardados()
  memoria.clear()
  try {
    ids.forEach(id => sessionStorage.removeItem(PREFIXO + id))
  } catch {
    // Bloqueado: não havia nada guardado
  }
}

function idsGuardados(): string[] {
  const ids = new Set(memoria.keys())
  try {
    for (const chave of Object.keys(sessionStorage)) if (chave.startsWith(PREFIXO)) ids.add(chave.slice(PREFIXO.length))
  } catch {
    // Bloqueado: vale só o que está em memória
  }
  return [...ids]
}

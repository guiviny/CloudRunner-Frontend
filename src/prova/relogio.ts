import { pedirComResposta } from '../api/cliente'
import { calcularDesvio, tempoRestante } from './regras'

const ESPERA_MAXIMA = 4000
const NOVA_TENTATIVA = 10_000
const SALTO_MINIMO = 2000

interface Leitura {
  /** Date.now(): muda se alguém ajustar o relógio do sistema. */
  relogio: number
  /** performance.now(): não muda com o ajuste, mas pode parar com o computador suspenso. */
  corrido: number
}

const lerRelogios = (): Leitura => ({ relogio: Date.now(), corrido: performance.now() })

/** Os dois relógios deixaram de andar juntos: ajuste do sistema ou computador suspenso. Só medindo se sabe qual. */
export const houveSalto = (antes: Leitura, agora: Leitura) =>
  Math.abs(agora.relogio - antes.relogio - (agora.corrido - antes.corrido)) > SALTO_MINIMO

/** Pergunta a hora à API. Devolve null se ela não responder logo: a prova segue com o que já se sabia. */
export async function medirDesvio(): Promise<number | null> {
  try {
    const { resposta } = await pedirComResposta('/saude', { cache: 'no-store', sinal: AbortSignal.timeout(ESPERA_MAXIMA) })
    const data = resposta.headers.get('date')
    return Number.isNaN(Date.parse(data ?? '')) ? null : calcularDesvio(data, Date.now())
  } catch {
    return null
  }
}

/** Mede o desvio ao começar e a cada salto do relógio. Devolve a função que para de vigiar. */
export function vigiarRelogio(aoMedir: (desvio: number) => void, medir = medirDesvio, ler = lerRelogios): () => void {
  let base = ler()
  let falta = true
  let medindo = false
  let ultimaTentativa = -Infinity
  let parado = false

  async function conferir() {
    const agora = ler()
    if (medindo) return
    if (falta ? agora.corrido - ultimaTentativa < NOVA_TENTATIVA : !houveSalto(base, agora)) return
    medindo = true
    ultimaTentativa = agora.corrido
    const desvio = await medir()
    medindo = false
    if (parado) return
    falta = desvio === null
    if (desvio === null) return
    // A leitura de antes do pedido: um salto durante a espera ainda será notado
    base = agora
    aoMedir(desvio)
  }

  void conferir()
  const intervalo = setInterval(conferir, 1000)
  return () => {
    parado = true
    clearInterval(intervalo)
  }
}

/** Antes da entrega automática. Sem conexão, vale o relógio local, para não segurar a entrega. */
export async function conferirFim(expiraEm: number, medir = medirDesvio) {
  const desvio = await medir()
  return { desvio, restante: desvio === null ? 0 : tempoRestante(expiraEm, desvio, Date.now()) }
}

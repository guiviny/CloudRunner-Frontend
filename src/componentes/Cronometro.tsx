import { useEffect, useEffectEvent, useState } from 'react'
import { folgaNoRitmo, formatarTempo, tempoRestante } from '../prova/regras'
import { conferirFim, vigiarRelogio } from '../prova/relogio'
import estilos from './Cronometro.module.css'

const RETA_FINAL = 5 * 60_000

interface Props {
  expiraEm: number
  desvio: number
  questoes: number
  respondidas: number
  /** Sem ele, o relógio continua contando e só o aviso dos 5 minutos aparece. */
  visivel: boolean
  /** Recebe o desvio medido de novo pela hora do servidor. */
  aoMedir: (desvio: number) => void
  /** Só depois de conferir o fim do tempo com o servidor, se houver conexão. */
  aoZerar: () => void
}

function textoDoRitmo(folga: number) {
  if (folga === 0) return 'No ritmo da prova'
  return `${Math.abs(folga)} min ${folga > 0 ? 'à frente do' : 'atrás do'} ritmo`
}

export function Cronometro({ expiraEm, desvio, questoes, respondidas, visivel, aoMedir, aoZerar }: Props) {
  const [restante, setRestante] = useState(() => tempoRestante(expiraEm, desvio, Date.now()))
  const [conferencia, setConferencia] = useState(0)
  const [acabou, setAcabou] = useState(false)
  const zerou = restante === 0
  const corrigir = useEffectEvent(aoMedir)
  const encerrar = useEffectEvent(aoZerar)

  useEffect(() => vigiarRelogio(desvio => corrigir(desvio)), [])

  useEffect(() => {
    // Recalcula pelo relógio, porque o navegador atrasa intervalos em abas de fundo
    const intervalo = setInterval(() => setRestante(tempoRestante(expiraEm, desvio, Date.now())), 250)
    return () => clearInterval(intervalo)
  }, [expiraEm, desvio])

  // O relógio do aluno pode ter sido adiantado: só a hora do servidor encerra a prova
  useEffect(() => {
    if (!zerou) return
    let cancelado = false
    void conferirFim(expiraEm).then(fim => {
      if (cancelado) return
      if (fim.desvio !== null) corrigir(fim.desvio)
      setAcabou(fim.restante === 0)
      if (fim.restante === 0) return encerrar()
      setRestante(fim.restante)
      // Se faltava menos de um instante, o tempo pode zerar antes de a tela notar: confere de novo
      setConferencia(n => n + 1)
    })
    return () => {
      cancelado = true
    }
  }, [zerou, conferencia, expiraEm])

  return (
    <>
      {visivel && (
        <span role="timer" aria-label="Tempo restante" className={`${estilos.tempo} ${restante <= RETA_FINAL ? estilos.acabando : ''}`}>
          {formatarTempo(restante)}
        </span>
      )}
      {visivel && !zerou && respondidas < questoes && (
        <span className={estilos.ritmo}>{textoDoRitmo(folgaNoRitmo(questoes, respondidas, restante))}</span>
      )}
      <span className={visivel ? 'so-leitor' : estilos.aviso} role="status">
        {zerou ? acabou && 'Tempo esgotado' : restante <= RETA_FINAL ? 'Faltam menos de 5 minutos' : ''}
      </span>
    </>
  )
}

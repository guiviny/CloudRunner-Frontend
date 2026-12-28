import { useId, useState } from 'react'
import type { Motivo } from '../../api/tipos'
import { Dialogo } from '../../componentes/Dialogo'
import { Erro } from '../../componentes/Painel'
import { useReportar } from '../application/reporte'
import { MAXIMO_DO_COMENTARIO, MOTIVOS, MOTIVOS_NA_PROVA, NOME_DO_MOTIVO, problemaDoReporte } from '../domain/reporte'
import estilos from './AcoesDaQuestao.module.css'

interface Props {
  questaoId: number
  /** Com a prova em andamento, sem gabarito e com o tempo correndo. */
  emProva?: boolean
}

export function BotaoReportar({ questaoId, emProva = false }: Props) {
  const [aberto, setAberto] = useState(false)
  const envio = useReportar(questaoId)

  if (envio.isSuccess)
    return (
      <p role="status" className={estilos.enviado}>
        Reporte enviado. Obrigado por avisar.
      </p>
    )

  return (
    <>
      <button type="button" className={estilos.botao} onClick={() => setAberto(true)}>
        <Bandeira />
        Reportar problema
      </button>
      {aberto && (
        <Formulario
          envio={envio}
          emProva={emProva}
          aoFechar={() => {
            envio.reset()
            setAberto(false)
          }}
        />
      )}
    </>
  )
}

interface PropsDoFormulario {
  envio: ReturnType<typeof useReportar>
  emProva: boolean
  aoFechar: () => void
}

function Formulario({ envio, emProva, aoFechar }: PropsDoFormulario) {
  const [motivo, setMotivo] = useState<Motivo>()
  const [comentario, setComentario] = useState('')
  const [tentou, setTentou] = useState(false)
  const nome = useId()
  const problema = problemaDoReporte({ motivo, comentario })

  return (
    <Dialogo
      titulo="Reportar problema"
      confirmar={envio.isPending ? 'Enviando' : 'Enviar reporte'}
      cancelar="Cancelar"
      ocupado={envio.isPending}
      aoConfirmar={() => {
        setTentou(true)
        if (motivo && !problema) envio.mutate({ motivo, comentario: comentario.trim() })
      }}
      aoFechar={aoFechar}
    >
      <p>
        A equipe do CloudRunner vê seu apelido e o que você escrever.
        {emProva && ' O tempo da prova continua correndo.'}
      </p>
      <fieldset className={estilos.motivos}>
        <legend>O que há de errado nesta questão?</legend>
        {(emProva ? MOTIVOS_NA_PROVA : MOTIVOS).map(m => (
          <label key={m}>
            <input type="radio" name={nome} checked={motivo === m} onChange={() => setMotivo(m)} />
            {NOME_DO_MOTIVO[m]}
          </label>
        ))}
      </fieldset>
      <label className={estilos.comentario}>
        <span>Comentário{motivo === 'outro' ? '' : ' (opcional)'}</span>
        <textarea rows={3} value={comentario} maxLength={MAXIMO_DO_COMENTARIO} onChange={e => setComentario(e.target.value)} />
      </label>
      {tentou && problema && (
        <p role="alert" className={estilos.erro}>
          {problema}
        </p>
      )}
      {envio.isError && <Erro erro={envio.error} />}
    </Dialogo>
  )
}

function Bandeira() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5.5 21V4M5.5 4.5h12.5l-2.8 4.3 2.8 4.2H5.5" />
    </svg>
  )
}

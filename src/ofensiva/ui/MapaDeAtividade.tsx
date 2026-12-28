import { type CSSProperties, useId } from 'react'
import { type DiaDeAtividade, descreverDia, NIVEIS, nivelDeAtividade, resumirAno } from '../domain/atividade'
import { COLUNAS_DO_ROTULO, montarGrade, rotulosDosMeses, SEMANAS } from '../domain/calendario'
import estilos from './MapaDeAtividade.module.css'

/** Só dia sim, dia não, para os nomes não se amontoarem. */
const DIAS_DA_SEMANA = ['', 'seg', '', 'qua', '', 'sex', '']

/** Fora do componente para rodar só ao montar, sem desfazer a rolagem da pessoa a cada atualização. */
const abrirNoFim = (mapa: HTMLDivElement | null) => {
  if (mapa) mapa.scrollLeft = mapa.scrollWidth
}

export function MapaDeAtividade({ hoje, dias }: { hoje: string; dias: DiaDeAtividade[] }) {
  const idDoResumo = useId()
  const grade = montarGrade(hoje, dias)
  const diasDaGrade = grade.flat()
  return (
    <div className={estilos.quadro} style={{ '--semanas': SEMANAS } as CSSProperties}>
      {/* O leitor de tela recebe o resumo no lugar das células. O foco permite rolar pelo teclado. */}
      <div
        ref={abrirNoFim}
        className={estilos.rolagem}
        role="region"
        aria-label="Mapa de atividade do último ano"
        aria-describedby={idDoResumo}
        tabIndex={0}
      >
        <div className={estilos.mapa} aria-hidden="true">
          <div className={estilos.meses}>
            {rotulosDosMeses(grade).map(({ mes, coluna }) => (
              <span key={coluna} style={{ gridColumn: `${coluna + 1} / span ${COLUNAS_DO_ROTULO}` }}>
                {mes}
              </span>
            ))}
          </div>
          <div className={estilos.semana}>
            {DIAS_DA_SEMANA.map((nome, i) => (
              <span key={i}>{nome}</span>
            ))}
          </div>
          <div className={estilos.dias}>
            {diasDaGrade.map(d => (
              <span key={d.dia} className={estilos.dia} data-nivel={nivelDeAtividade(d.respostas)} title={descreverDia(d)} />
            ))}
          </div>
        </div>
      </div>
      <div className={estilos.rodape}>
        <p id={idDoResumo}>{resumirAno(diasDaGrade)}</p>
        <p className={estilos.legenda} aria-hidden="true">
          Menos
          {NIVEIS.map(nivel => (
            <span key={nivel} className={estilos.dia} data-nivel={nivel} />
          ))}
          Mais
        </p>
      </div>
    </div>
  )
}

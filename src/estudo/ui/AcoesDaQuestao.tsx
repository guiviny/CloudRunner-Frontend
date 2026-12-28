import { useConta } from '../../api/consultas'
import type { QuestaoFavorita } from '../domain/favoritas'
import estilos from './AcoesDaQuestao.module.css'
import { BotaoFavorita } from './BotaoFavorita'
import { BotaoReportar } from './BotaoReportar'

/** Favoritar e reportar. Não aparece para visitantes: as duas ações ficam ligadas à conta. */
export function AcoesDaQuestao({ questao }: { questao: QuestaoFavorita }) {
  const { data: conta } = useConta()
  if (!conta) return null
  return (
    <div className={estilos.acoes}>
      <BotaoFavorita questao={questao} />
      <BotaoReportar questaoId={questao.id} />
    </div>
  )
}

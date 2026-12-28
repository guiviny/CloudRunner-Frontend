import { useFavoritas, useMudarFavorita } from '../application/favoritas'
import { ehFavorita, type QuestaoFavorita } from '../domain/favoritas'
import estilos from './AcoesDaQuestao.module.css'

/** Só para quem está logado: visitantes não têm onde guardar favoritas. */
export function BotaoFavorita({ questao }: { questao: QuestaoFavorita }) {
  const favoritas = useFavoritas()
  const mudanca = useMudarFavorita()
  if (!favoritas.data) return null

  const favorita = ehFavorita(favoritas.data, questao.id)
  return (
    <div className={estilos.linha}>
      <button
        type="button"
        className={estilos.botao}
        disabled={mudanca.isPending}
        onClick={() => mudanca.mutate({ questao, favorita: !favorita })}
      >
        <Estrela cheia={favorita} />
        {favorita ? 'Remover das favoritas' : 'Adicionar às favoritas'}
      </button>
      {mudanca.isError && (
        <span className={estilos.erro} role="alert">
          {mudanca.error.message}
        </span>
      )}
    </div>
  )
}

function Estrela({ cheia }: { cheia: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill={cheia ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z" />
    </svg>
  )
}

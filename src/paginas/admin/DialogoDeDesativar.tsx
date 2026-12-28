import type { useDesativarQuestao } from '../../api/admin'
import type { QuestaoDoAdmin } from '../../api/tipos'
import { Dialogo } from '../../componentes/Dialogo'
import { Erro } from '../../componentes/Painel'
import estilos from './Admin.module.css'

interface Props {
  questao: Pick<QuestaoDoAdmin, 'id' | 'enunciado'>
  /** Fica na tela, que mostra o resultado depois de o diálogo fechar. */
  desativacao: ReturnType<typeof useDesativarQuestao>
  aoFechar: () => void
}

export function DialogoDeDesativar({ questao, desativacao, aoFechar }: Props) {
  return (
    <Dialogo
      titulo={`Desativar a questão ${questao.id}?`}
      confirmar={desativacao.isPending ? 'Desativando' : 'Desativar questão'}
      cancelar="Manter questão"
      perigo
      ocupado={desativacao.isPending}
      aoConfirmar={() => desativacao.mutate(questao.id, { onSuccess: aoFechar })}
      aoFechar={aoFechar}
    >
      <p className={estilos.trecho}>{questao.enunciado}</p>
      <p>Ela não será mais sorteada. Quem já está com ela numa prova termina normalmente. Pelo painel não dá para reativar.</p>
      {desativacao.isError && <Erro erro={desativacao.error} />}
    </Dialogo>
  )
}

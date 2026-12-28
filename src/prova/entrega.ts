import { ErroDaApi, ficouSemResposta } from '../api/cliente'
import type { Conta } from '../api/tipos'
import { FOLGA_PARA_ENTREGAR, type ProvaGuardada } from './armazenamento'

/** 409: a API já tinha esta prova. */
export const ehJaEntregue = (erro: unknown) => erro instanceof ErroDaApi && erro.codigo === 'conflito'

/**
 * Diz se a prova pode ter sido entregue sem o aluno saber. Nesse caso as respostas ficam travadas: a API aceita de
 * novo as mesmas de um visitante, mas recusa outras, e ele perderia a nota.
 * Uma recusa só fala do envio recusado. Se um anterior ficou sem resposta, a dúvida continua, a não ser que o
 * problema esteja no próprio conteúdo, que era o mesmo.
 */
export function continuaSemResposta(erro: unknown, haviaDuvida: boolean): boolean {
  if (ficouSemResposta(erro)) return true
  const recusouOConteudo = erro instanceof ErroDaApi && (erro.status === 400 || erro.status === 413)
  return haviaDuvida && !recusouOConteudo
}

/** `conta` é null sem login e undefined se não deu para saber. */
export function motivoDaFalha(
  erro: unknown,
  prova: Pick<ProvaGuardada, 'dono' | 'expiraEm' | 'desvio'>,
  conta: Conta | null | undefined,
  agora = Date.now(),
): 'sem_login' | 'fora_do_prazo' | 'outro' {
  // Sem dizer de quem é, a API responde a um visitante que a prova de uma conta não existe
  if (!(erro instanceof ErroDaApi) || erro.status !== 404) return 'outro'
  if (agora + prova.desvio > prova.expiraEm + FOLGA_PARA_ENTREGAR) return 'fora_do_prazo'
  return conta === null && prova.dono !== null ? 'sem_login' : 'outro'
}

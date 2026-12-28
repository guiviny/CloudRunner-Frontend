import type { Correcao, PaginaDeQuestoes, Questao, Resposta } from '../../api/tipos'
import type { AcertoNoTopico } from '../domain/desempenho'
import type { QuestaoFavorita } from '../domain/favoritas'
import type { Reporte } from '../domain/reporte'
import type { PedidoDeTreino } from '../domain/treino'

/** O que os casos de uso precisam de fora. Quem implementa é a pasta infrastructure. */
export interface RepositorioDeEstudo {
  sortear(pedido: PedidoDeTreino): Promise<Questao[]>
  responder(resposta: Resposta): Promise<Correcao>
  listarErradas(pagina: number, topico: string): Promise<PaginaDeQuestoes<Questao>>
  /** Do menor acerto para o maior; os tópicos sem respostas vêm no fim. */
  consultarAcertoPorTopico(): Promise<AcertoNoTopico[]>
  listarFavoritas(): Promise<QuestaoFavorita[]>
  marcarFavorita(id: number): Promise<void>
  desmarcarFavorita(id: number): Promise<void>
  /** Reportar de novo substitui o reporte anterior, se a equipe ainda não o encerrou. */
  reportar(questaoId: number, reporte: Reporte): Promise<void>
}

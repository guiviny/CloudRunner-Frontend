export interface Alternativa {
  id: string
  texto: string
}

export type Dificuldade = 'facil' | 'media' | 'dificil'
export type Nivel = 'iniciante' | 'intermediario' | 'avancado' | 'especialista'

export interface Questao {
  id: number
  topico: string
  enunciado: string
  alternativas: Alternativa[]
  quantidadeCorretas: number
  /** Vazia só nas provas guardadas no navegador antes de toda questão ter dificuldade. */
  dificuldade?: Dificuldade | null
}

export interface Topico {
  topico: string
  /** Parte da prova real, em porcentagem. */
  peso: number
  questoes: number
}

export interface Correcao {
  acertou: boolean
  corretas: string[]
  explicacao: string
}

export interface ProvaIniciada {
  id: string
  expiraEm: number
  questoes: Questao[]
}

export interface Resposta {
  questaoId: number
  alternativas: string[]
}

export interface QuestaoCorrigida extends Correcao {
  questaoId: number
  marcadas: string[]
  /** Alunos que acertam, de 0 a 100. Vazio se poucos responderam ou se a prova foi guardada antes de isso existir. */
  percentualDeAcerto?: number | null
}

export interface Resultado {
  acertos: number
  total: number
  percentual: number
  pontos: number
  valeRanking: boolean
  topicos: { topico: string; acertos: number; total: number }[]
  /** Vazio se a prova foi iniciada sem login. */
  questoes: QuestaoCorrigida[]
}

export interface PosicaoRanking {
  posicao: number
  apelido: string
  pontos: number
}

export interface Conta {
  email: string
  apelido: string
  /** Pode cuidar das questões. */
  admin: boolean
  /** Também pode gerenciar a equipe. */
  dono: boolean
  /** Pelo acerto nas últimas provas que valeram para o ranking; null se não houver nenhuma. */
  nivel: Nivel | null
}

export interface ResumoProva {
  id: string
  finalizadaEm: number
  acertos: number
  total: number
  pontos: number
  valeRanking: boolean
}

export interface QuestaoDoAdmin {
  id: number
  topico: string
  enunciado: string
  alternativas: Alternativa[]
  corretas: string[]
  explicacao: string
  /** Alunos que acertam, de 0 a 100. É null enquanto poucos tiverem respondido; até lá, a dificuldade é média. */
  percentualDeAcerto: number | null
  dificuldade: Dificuldade
  /** null nas questões antigas ou se a conta de quem salvou foi excluída. */
  autor: string | null
}

export interface PaginaDeQuestoes<Q = QuestaoDoAdmin> {
  questoes: Q[]
  total: number
  pagina: number
  paginas: number
}

export type Motivo = 'gabarito' | 'enunciado' | 'escrita' | 'desatualizada' | 'outro'

export interface ReporteDoAdmin {
  id: number
  motivo: Motivo
  /** Vazio se o aluno só escolheu o motivo. */
  comentario: string
  /** Apelido de quem reportou. */
  autor: string
  criadoEm: number
}

export interface QuestaoReportada {
  questao: Omit<QuestaoDoAdmin, 'autor'>
  reportes: ReporteDoAdmin[]
}

export interface DadosDaQuestao {
  topico: string
  enunciado: string
  alternativas: { texto: string; correta: boolean }[]
  explicacao: string
}

export interface Admin {
  id: number
  email: string
  /** null enquanto a pessoa não tiver entrado no site. */
  apelido: string | null
  adicionadoEm: number
}

export interface Equipe {
  donos: string[]
  admins: Admin[]
}

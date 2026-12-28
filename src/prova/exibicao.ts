export const MAPAS = ['torre', 'faixa', 'oculto'] as const

/** O que o aluno quer ver durante a prova. Vale para as próximas provas neste navegador. */
export interface Exibicao {
  mapa: (typeof MAPAS)[number]
  tempo: boolean
}

const CHAVE = 'exibicao-da-prova'
const PADRAO: Exibicao = { mapa: 'torre', tempo: true }

export function lerExibicao(): Exibicao {
  try {
    const salva = JSON.parse(localStorage.getItem(CHAVE) ?? '{}')
    return {
      mapa: MAPAS.includes(salva.mapa) ? salva.mapa : PADRAO.mapa,
      tempo: typeof salva.tempo === 'boolean' ? salva.tempo : PADRAO.tempo,
    }
  } catch {
    return PADRAO
  }
}

export function guardarExibicao(exibicao: Exibicao) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(exibicao))
  } catch {
    // Armazenamento bloqueado: a escolha vale só até sair da prova
  }
}

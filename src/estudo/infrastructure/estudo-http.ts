import { pedir } from '../../api/cliente'
import type { Correcao, PaginaDeQuestoes, Questao } from '../../api/tipos'
import type { RepositorioDeEstudo } from '../application/portas'
import type { AcertoNoTopico } from '../domain/desempenho'
import type { QuestaoFavorita } from '../domain/favoritas'

export const estudoHttp: RepositorioDeEstudo = {
  async sortear({ quantidade, topicos, dificuldades, situacao }) {
    const filtro = new URLSearchParams({ quantidade: String(quantidade) })
    topicos.forEach(t => filtro.append('topico', t))
    dificuldades.forEach(d => filtro.append('dificuldade', d))
    if (situacao) filtro.set('apenas', situacao)
    return (await pedir<{ questoes: Questao[] }>(`/estudo/questoes?${filtro}`)).questoes
  },

  responder: resposta => pedir<Correcao>('/estudo/respostas', { metodo: 'POST', corpo: resposta }),

  listarErradas(pagina, topico) {
    const filtro = new URLSearchParams({ pagina: String(pagina) })
    if (topico) filtro.set('topico', topico)
    return pedir<PaginaDeQuestoes<Questao>>(`/estudo/erradas?${filtro}`)
  },

  consultarAcertoPorTopico: async () => (await pedir<{ topicos: AcertoNoTopico[] }>('/estudo/desempenho')).topicos,

  listarFavoritas: async () => (await pedir<{ questoes: QuestaoFavorita[] }>('/favoritas')).questoes,
  marcarFavorita: id => pedir<void>(`/favoritas/${id}`, { metodo: 'PUT' }),
  desmarcarFavorita: id => pedir<void>(`/favoritas/${id}`, { metodo: 'DELETE' }),
  reportar: (questaoId, reporte) => pedir<void>(`/reportes/${questaoId}`, { metodo: 'PUT', corpo: reporte }),
}

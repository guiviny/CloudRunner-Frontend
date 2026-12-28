export class ErroDaApi extends Error {
  constructor(
    readonly status: number,
    readonly codigo: string,
    mensagem: string,
    readonly detalhes: string[] = [],
  ) {
    super(mensagem)
  }
}

/** A API pode ter recebido e processado o pedido, mesmo sem a resposta ter chegado. */
export const ficouSemResposta = (e: unknown) => !(e instanceof ErroDaApi) || e.status === 0 || e.status >= 500

interface Opcoes {
  metodo?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  /** Vira JSON. Com `tipo`, é um texto já pronto e vai como está. */
  corpo?: unknown
  tipo?: 'text/csv' | 'application/json'
  cache?: RequestCache
  sinal?: AbortSignal
}

/** Chama a API e devolve também a resposta, para quem precisa dos cabeçalhos. */
export async function pedirComResposta<T>(caminho: string, { metodo = 'GET', corpo, tipo, cache, sinal }: Opcoes = {}) {
  let resposta: Response
  try {
    resposta = await fetch(`/api${caminho}`, {
      method: metodo,
      headers: corpo === undefined ? undefined : { 'content-type': tipo ?? 'application/json' },
      body: corpo === undefined ? undefined : tipo ? String(corpo) : JSON.stringify(corpo),
      cache,
      signal: sinal,
    })
  } catch {
    throw new ErroDaApi(0, 'sem_conexao', 'Sem conexão com o servidor. Verifique sua internet e tente de novo')
  }

  if (!resposta.ok) {
    // Uma falha antes do backend (proxy, rede) pode não trazer JSON
    const { erro } = await resposta.json().catch(() => ({})) ?? {}
    throw new ErroDaApi(
      resposta.status,
      erro?.codigo ?? 'interno',
      erro?.mensagem ?? 'O servidor não respondeu como esperado. Tente de novo',
      erro?.detalhes,
    )
  }
  return { dados: (resposta.status === 204 ? undefined : await resposta.json()) as T, resposta }
}

export const pedir = async <T>(caminho: string, opcoes?: Opcoes) => (await pedirComResposta<T>(caminho, opcoes)).dados

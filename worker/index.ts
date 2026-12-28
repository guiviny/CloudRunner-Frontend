interface Env {
  /** O Worker do backend, ligado em wrangler.jsonc. */
  API: { fetch(pedido: Request): Promise<Response> }
}

/** Repassa /api ao backend. Assim site e API ficam no mesmo domínio, e o cookie de sessão funciona. */
export default {
  fetch: (pedido: Request, env: Env) => env.API.fetch(pedido),
}

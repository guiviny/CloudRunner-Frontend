import { expect, it } from 'vitest'

const arquivos = import.meta.glob('./{estudo,ofensiva}/*/*.{ts,tsx}', { query: '?raw', import: 'default', eager: true }) as Record<string, string>

// As dependências apontam para o domínio. Só main.tsx liga a infraestrutura às telas.
const PERMITIDOS: Record<string, RegExp> = {
  domain: /^(domain|api\/tipos$)/,
  application: /^(application|domain|api\/tipos$|react$|@tanstack\/react-query$)/,
  infrastructure: /^(infrastructure|application|domain|api\/(cliente|tipos)$)/,
  ui: /^(ui|application|domain|api\/(consultas|tipos)$|componentes\/|prova\/regras$|react$|react-router$)/,
}

const camadaDe = (arquivo: string) => arquivo.split('/')[2]!

/** "../domain/treino", visto de ui, vira "domain/treino"; "../../api/tipos" vira "api/tipos". */
const resolver = (origem: string, camada: string) =>
  origem.startsWith('./') ? `${camada}/${origem.slice(2)}` : origem.replace(/^(\.\.\/)+/, '')

it.each(['estudo', 'ofensiva'])('cada camada de %s só importa o que pode', pasta => {
  const codigo = Object.entries(arquivos).filter(([arquivo]) => arquivo.startsWith(`./${pasta}/`) && !arquivo.includes('.test.'))
  expect(new Set(codigo.map(([arquivo]) => camadaDe(arquivo)))).toEqual(new Set(Object.keys(PERMITIDOS)))
  const erradas = codigo.flatMap(([arquivo, texto]) =>
    [...texto.matchAll(/from '(.+?)'/g)]
      .map(([, origem]) => resolver(origem!, camadaDe(arquivo)))
      .filter(origem => !PERMITIDOS[camadaDe(arquivo)]!.test(origem))
      .map(origem => `${arquivo} -> ${origem}`),
  )
  expect(erradas).toEqual([])
})

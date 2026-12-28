import { useEffect, useRef, useState } from 'react'
import { errosPorQuestao, textoDoArquivo } from '../../admin/regras'
import { useImportarQuestoes, useTopicosPermitidos } from '../../api/admin'
import { ErroDaApi } from '../../api/cliente'
import { Botao, BotaoLink } from '../../componentes/Botao'
import { Aviso, Erro, Painel } from '../../componentes/Painel'
import estilos from './Admin.module.css'
import { Tela } from './Tela'

const MODELO_CSV = [
  'topico;enunciado;alternativa_a;alternativa_b;alternativa_c;alternativa_d;corretas;explicacao',
  'Tecnologia e serviços em nuvem;Qual serviço guarda objetos?;Amazon S3;Amazon EBS;Amazon RDS;AWS Lambda;a;O S3 guarda objetos.',
].join('\r\n')
// A marca no início faz o Excel abrir os acentos corretamente
const LINK_DO_MODELO_CSV = `data:text/csv;charset=utf-8,${encodeURIComponent(`\uFEFF${MODELO_CSV}`)}`

const MODELO_JSON = [
  {
    topico: 'Tecnologia e serviços em nuvem',
    enunciado: 'Qual serviço guarda objetos?',
    alternativas: [
      { texto: 'Amazon S3', correta: true },
      { texto: 'Amazon EBS', correta: false },
      { texto: 'Amazon RDS', correta: false },
      { texto: 'AWS Lambda', correta: false },
    ],
    explicacao: 'O S3 guarda objetos.',
  },
]
const LINK_DO_MODELO_JSON = `data:application/json;charset=utf-8,${encodeURIComponent(JSON.stringify(MODELO_JSON, null, 2))}`

const ehJson = (texto: string) => {
  try {
    JSON.parse(texto)
    return true
  } catch {
    return false
  }
}

export function Importar() {
  const [arquivo, setArquivo] = useState<{ nome: string; texto: string; tipo: 'text/csv' | 'application/json' }>()
  const [falha, setFalha] = useState('')
  const importacao = useImportarQuestoes()

  const escolher = async (escolhido: File | undefined) => {
    if (!escolhido) return
    importacao.reset()
    try {
      const texto = textoDoArquivo(await escolhido.arrayBuffer())
      const tipo = /\.json$/i.test(escolhido.name) ? 'application/json' : 'text/csv'
      if (tipo === 'application/json' && !ehJson(texto)) {
        setArquivo(undefined)
        setFalha('O arquivo não é um JSON válido. Confira vírgulas, aspas e chaves e escolha-o de novo.')
        return
      }
      setArquivo({ nome: escolhido.name, texto, tipo })
      setFalha('')
    } catch {
      setArquivo(undefined)
      setFalha('Não foi possível ler o arquivo. Escolha-o de novo.')
    }
  }

  return (
    <Tela titulo="Importar questões" descricao="Cadastre até 500 questões de uma vez. Se alguma tiver problema, nada é importado.">
      <Painel titulo="Como montar o arquivo">
        <div className={estilos.instrucoes}>
          <p>Envie um arquivo CSV, feito no Excel, ou JSON. O limite é de 1 MB. Questões com enunciado já cadastrado são recusadas.</p>
          <p>
            <strong>CSV:</strong> use uma linha por questão, com as colunas do modelo. Em <strong>corretas</strong>, escreva a letra da resposta. Para mais de uma, separe
            com espaço, como em <strong>a c</strong>.
          </p>
          <p>
            Precisa de mais alternativas? Acrescente as colunas <strong>alternativa_e</strong> e <strong>alternativa_f</strong>.
          </p>
          <p>
            <strong>JSON:</strong> use uma lista de questões, com 2 a 6 alternativas em cada. Marque as certas com <strong>"correta": true</strong> e as
            outras com <strong>"correta": false</strong>.
          </p>
          <TopicosAceitos />
          <a href={LINK_DO_MODELO_CSV} download="modelo-questoes.csv">
            Baixar modelo CSV
          </a>
          <a href={LINK_DO_MODELO_JSON} download="modelo-questoes.json">
            Baixar modelo JSON
          </a>
        </div>
      </Painel>

      <form
        className={estilos.formulario}
        onSubmit={e => {
          e.preventDefault()
          if (arquivo) importacao.mutate(arquivo)
        }}
      >
        <label className={estilos.arquivo}>
          <span>{arquivo ? arquivo.nome : 'Escolher arquivo CSV ou JSON'}</span>
          <input
            type="file"
            accept=".csv,.json,text/csv,application/json"
            // Permite escolher de novo o mesmo arquivo, já corrigido
            onClick={e => (e.currentTarget.value = '')}
            onChange={e => escolher(e.target.files?.[0])}
          />
        </label>
        {falha && (
          <p className={estilos.problemas} role="alert">
            {falha}
          </p>
        )}
        <div>
          <Botao type="submit" disabled={!arquivo || importacao.isPending || importacao.isSuccess || importacao.isError}>
            {importacao.isPending ? 'Importando' : 'Importar questões'}
          </Botao>
        </div>
      </form>

      {importacao.isError && <ErrosDaImportacao erro={importacao.error} tentarDeNovo={() => arquivo && importacao.mutate(arquivo)} />}
      {importacao.isSuccess && (
        <Aviso>
          <p role="status">
            {importacao.data.importadas === 1 ? '1 questão importada.' : `${importacao.data.importadas} questões importadas.`}
          </p>
          <BotaoLink to="/admin/questoes">Ver questões</BotaoLink>
        </Aviso>
      )}
    </Tela>
  )
}

function TopicosAceitos() {
  const { data, isError, error, refetch } = useTopicosPermitidos()
  if (isError) return <Erro erro={error} tentarDeNovo={() => refetch()} />
  if (!data) return null
  return (
    <>
      <p>
        <strong>Tópicos:</strong> use um destes nomes. Em CSV separado por vírgula, os que têm vírgula precisam estar entre aspas.
      </p>
      <ul className={estilos.gabarito}>
        {data.map(t => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </>
  )
}

function ErrosDaImportacao({ erro, tentarDeNovo }: { erro: Error; tentarDeNovo: () => void }) {
  // Conexão ou servidor: o arquivo não tem culpa e pode ser enviado outra vez
  if (!(erro instanceof ErroDaApi) || erro.status === 0 || erro.status >= 500) return <Erro erro={erro} tentarDeNovo={tentarDeNovo} />

  return <ErrosDoArquivo erro={erro} />
}

function ErrosDoArquivo({ erro }: { erro: ErroDaApi }) {
  const secao = useRef<HTMLElement>(null)
  // A lista pode nascer abaixo da parte visível
  useEffect(() => {
    // Com chaves: o navegador devolve uma Promise, que o React tomaria por função de limpeza
    secao.current?.scrollIntoView({ block: 'start' })
  }, [])

  const { questoes, gerais } = errosPorQuestao(erro.detalhes)
  if (!questoes.length)
    return (
      <>
        <Erro erro={erro} />
        <p className={estilos.nota}>Nada foi importado. Corrija o arquivo e escolha-o de novo.</p>
      </>
    )
  return (
    <section ref={secao} className={estilos.erros} role="alert">
      <h2>{questoes.length === 1 ? '1 questão com problema' : `${questoes.length} questões com problema`}</h2>
      <p>Nada foi importado. Corrija o arquivo e escolha-o de novo. A questão 1 é a primeira do arquivo, sem contar o cabeçalho do CSV.</p>
      <table>
        <thead>
          <tr>
            <th scope="col">Questão</th>
            <th scope="col">O que corrigir</th>
          </tr>
        </thead>
        <tbody>
          {questoes.map(({ numero, problemas }) => (
            <tr key={numero}>
              <th scope="row">{numero}</th>
              <td>
                <ul>
                  {problemas.map(p => (
                    <li key={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</li>
                  ))}
                </ul>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {gerais.map(g => (
        <p key={g}>{g}</p>
      ))}
    </section>
  )
}

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { ErroDaApi, ficouSemResposta } from '../api/cliente'
import { CHAVE_CONTA, excluirConta, LINK_DE_LOGIN, mudarApelido, sair, useConta, useHistorico } from '../api/consultas'
import type { Conta as DadosConta } from '../api/tipos'
import { Botao, BotaoLink } from '../componentes/Botao'
import { Dialogo } from '../componentes/Dialogo'
import { Pagina } from '../componentes/Layout'
import { Aviso, Carregando, Erro, Painel } from '../componentes/Painel'
import { AcertoPorTopico } from '../estudo/ui/AcertoPorTopico'
import { Ofensiva } from '../ofensiva/ui/Ofensiva'
import { esquecerProvas } from '../prova/armazenamento'
import estilos from './Conta.module.css'

/** O que dizer depois de um pedido de exclusão que deixou a pessoa sem conta nesta aba. */
type FimDaExclusao = 'excluida' | 'recusada' | 'incerta'

export function Conta() {
  const conta = useConta()
  const [exclusao, setExclusao] = useState<FimDaExclusao>()
  if (conta.data) return <Logada conta={conta.data} aoTerminarExclusao={setExclusao} />
  // Antes de voltar ao início: sem isto, sair e excluir pareceriam a mesma coisa
  if (exclusao) return <DepoisDaExclusao fim={exclusao} />
  if (conta.data === null) return <Navigate to="/" replace />
  return (
    <Pagina titulo="Conta">
      {conta.isPending && <Carregando />}
      {conta.isError && <Erro erro={conta.error} tentarDeNovo={() => conta.refetch()} />}
    </Pagina>
  )
}

function DepoisDaExclusao({ fim }: { fim: FimDaExclusao }) {
  if (fim === 'excluida')
    return (
      <Pagina titulo="Conta excluída">
        <p role="status">Seu apelido, suas provas e sua posição no ranking foram apagados.</p>
        <div>
          <BotaoLink to="/">Voltar ao início</BotaoLink>
        </div>
      </Pagina>
    )
  return (
    <Pagina titulo={fim === 'recusada' ? 'Sua conta não foi excluída' : 'Não deu para confirmar a exclusão'}>
      <Aviso>
        <p role="alert">
          {fim === 'recusada'
            ? 'Sua sessão tinha terminado antes do pedido.'
            : 'O primeiro pedido ficou sem resposta, e agora você está sem sessão. A conta pode ter sido excluída ou não.'}{' '}
          <a href={LINK_DE_LOGIN}>Entre de novo com sua conta Google</a>{' '}
          {fim === 'recusada' ? 'e repita a exclusão em Conta.' : 'e veja em Conta se suas provas ainda aparecem.'}
        </p>
      </Aviso>
    </Pagina>
  )
}

function Logada({ conta, aoTerminarExclusao }: { conta: DadosConta; aoTerminarExclusao: (fim: FimDaExclusao) => void }) {
  const consultas = useQueryClient()
  const navegar = useNavigate()
  const [excluindo, setExcluindo] = useState(false)
  const exclusaoSemResposta = useRef(false)

  const virarVisitante = () => {
    esquecerProvas()
    // Os dados do aluno saem do cache junto, em api/consultas.ts
    consultas.setQueryData(CHAVE_CONTA, null)
    consultas.invalidateQueries({ queryKey: ['ranking'] })
  }
  const saida = useMutation({
    mutationFn: sair,
    onSuccess: () => {
      navegar('/')
      virarVisitante()
    },
  })
  const exclusao = useMutation({
    mutationFn: excluirConta,
    onSuccess: () => {
      aoTerminarExclusao('excluida')
      virarVisitante()
    },
    onError: e => {
      setExcluindo(false)
      if (ficouSemResposta(e)) exclusaoSemResposta.current = true
      if (!(e instanceof ErroDaApi) || e.status !== 401) return
      aoTerminarExclusao(exclusaoSemResposta.current ? 'incerta' : 'recusada')
      // As provas ficam: a mesma pessoa pode entrar de novo e continuar
      consultas.setQueryData(CHAVE_CONTA, null)
    },
  })

  return (
    <Pagina
      titulo="Conta"
      descricao={conta.email}
      acao={
        <Botao variante="contorno" disabled={saida.isPending} onClick={() => saida.mutate()}>
          Sair da conta
        </Botao>
      }
    >
      {saida.isError && <Erro erro={saida.error} />}
      <Painel titulo="Acerto por tópico">
        <AcertoPorTopico />
      </Painel>
      <Painel titulo="Ofensiva">
        <Ofensiva />
      </Painel>
      <Painel titulo="Apelido">
        <Apelido conta={conta} />
      </Painel>
      <Painel titulo="Histórico de provas">
        <Historico />
      </Painel>
      <Painel titulo="Suas questões">
        <div className={estilos.formulario}>
          <p className={estilos.nota}>Refaça as que errou ou treine as favoritas.</p>
          <div className={estilos.acoes}>
            <BotaoLink to="/estudo/erradas" variante="contorno">
              Questões que errei
            </BotaoLink>
            <BotaoLink to="/estudo/favoritas" variante="contorno">
              Favoritas
            </BotaoLink>
          </div>
        </div>
      </Painel>
      <Painel titulo="Excluir conta">
        <div className={estilos.formulario}>
          <p className={estilos.nota}>Apaga para sempre seu apelido, suas provas e sua posição no ranking.</p>
          {exclusao.isError && <Erro erro={exclusao.error} />}
          <div className={estilos.acoes}>
            <Botao variante="perigo" onClick={() => setExcluindo(true)}>
              Excluir conta
            </Botao>
          </div>
        </div>
      </Painel>
      {excluindo && (
        <Dialogo
          titulo="Excluir sua conta?"
          confirmar={exclusao.isPending ? 'Excluindo' : 'Excluir conta'}
          cancelar="Manter conta"
          perigo
          ocupado={exclusao.isPending}
          aoConfirmar={() => exclusao.mutate()}
          aoFechar={() => setExcluindo(false)}
        >
          <p>Seu apelido, suas provas e sua posição no ranking serão apagados. Não dá para desfazer.</p>
        </Dialogo>
      )}
    </Pagina>
  )
}

function Apelido({ conta }: { conta: DadosConta }) {
  const consultas = useQueryClient()
  const [apelido, setApelido] = useState(conta.apelido)
  const mudanca = useMutation({
    mutationFn: mudarApelido,
    onSuccess: r => {
      setApelido(r.apelido)
      consultas.setQueryData<DadosConta | null>(CHAVE_CONTA, atual => atual && { ...atual, apelido: r.apelido })
      consultas.invalidateQueries({ queryKey: ['ranking'] })
    },
  })

  return (
    <form
      className={estilos.formulario}
      onSubmit={e => {
        e.preventDefault()
        mudanca.mutate(apelido)
      }}
    >
      <label htmlFor="apelido">Nome que aparece no ranking</label>
      <div className={estilos.linha}>
        <input
          id="apelido"
          value={apelido}
          maxLength={20}
          autoComplete="nickname"
          aria-describedby="nota-apelido"
          onChange={e => {
            setApelido(e.target.value)
            mudanca.reset()
          }}
        />
        <Botao type="submit" disabled={mudanca.isPending || apelido === conta.apelido}>
          Salvar apelido
        </Botao>
      </div>
      <p id="nota-apelido" className={estilos.nota}>
        De 3 a 20 letras, números, espaços, ponto, hífen ou sublinhado.
      </p>
      {mudanca.isSuccess && (
        <p className={estilos.salvo} role="status">
          Apelido salvo.
        </p>
      )}
      {mudanca.isError && <Erro erro={mudanca.error} />}
    </form>
  )
}

const DATA = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' })

function Historico() {
  const { data, isPending, isError, error, refetch } = useHistorico()
  if (isPending) return <Carregando />
  if (isError) return <Erro erro={error} tentarDeNovo={() => refetch()} />
  if (!data.length) return <p className={estilos.nota}>As provas que você entregar aparecem aqui.</p>
  return (
    <div className={estilos.tabela}>
      <table>
        <thead>
          <tr>
            <th scope="col">Entregue em</th>
            <th scope="col" className="numero">Acertos</th>
            <th scope="col" className="numero">Pontos</th>
            <th scope="col">Ranking</th>
          </tr>
        </thead>
        <tbody>
          {data.map(p => (
            <tr key={p.id}>
              <td>{DATA.format(p.finalizadaEm)}</td>
              <td className="numero">
                {p.acertos} de {p.total}
              </td>
              <td className="numero">{p.pontos}</td>
              <td>{p.valeRanking ? 'Válida' : 'Não conta'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

import { useState } from 'react'
import { useAdicionarAdmin, useEquipe, useRemoverAdmin } from '../../api/admin'
import type { Admin } from '../../api/tipos'
import { Botao } from '../../componentes/Botao'
import { Dialogo } from '../../componentes/Dialogo'
import { Carregando, Erro } from '../../componentes/Painel'
import estilos from './Admin.module.css'
import { Tela } from './Tela'

const DATA = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' })

export function Equipe() {
  const equipe = useEquipe()
  const remocao = useRemoverAdmin()
  const [removendo, setRemovendo] = useState<Admin>()

  return (
    <Tela titulo="Equipe" descricao="Admins cuidam das questões. Donos também gerenciam a equipe.">
      <Adicionar />

      {equipe.isPending && <Carregando>Carregando equipe</Carregando>}
      {equipe.isError && <Erro erro={equipe.error} tentarDeNovo={() => equipe.refetch()} />}
      {equipe.data && (
        <>
          <div className={`${estilos.titulos} ${estilos.dePessoas}`} aria-hidden="true">
            <span>E-mail</span>
            <span>Função</span>
            <span>Apelido</span>
            <span>Desde</span>
          </div>
          <ul className={`${estilos.lista} ${estilos.dePessoas}`}>
            {equipe.data.donos.map(email => (
              <li key={email}>
                <h2>{email}</h2>
                <span>Dono</span>
                <span className={estilos.fixo}>Definido no servidor, não sai por aqui</span>
              </li>
            ))}
            {equipe.data.admins.map(a => (
              <li key={a.id}>
                <h2>{a.email}</h2>
                <span>Admin</span>
                <span className={a.apelido === null ? estilos.pendente : undefined}>{a.apelido ?? 'Ainda não entrou'}</span>
                <span className={estilos.nota}>
                  <span className={estilos.soCelular}>Desde </span>
                  {DATA.format(a.adicionadoEm)}
                </span>
                <div className={estilos.acoes}>
                  <button
                    type="button"
                    onClick={() => {
                      remocao.reset()
                      setRemovendo(a)
                    }}
                  >
                    Remover<span className="so-leitor"> {a.email}</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      {removendo && (
        <Dialogo
          titulo="Remover da equipe?"
          confirmar={remocao.isPending ? 'Removendo' : 'Remover admin'}
          cancelar="Manter na equipe"
          perigo
          ocupado={remocao.isPending}
          aoConfirmar={() => remocao.mutate(removendo.id, { onSuccess: () => setRemovendo(undefined) })}
          aoFechar={() => setRemovendo(undefined)}
        >
          <p className={estilos.trecho}>{removendo.email}</p>
          <p>A pessoa perde o acesso ao painel na hora. As questões que ela cadastrou continuam ativas.</p>
          {remocao.isError && <Erro erro={remocao.error} />}
        </Dialogo>
      )}
    </Tela>
  )
}

function Adicionar() {
  const [email, setEmail] = useState('')
  const adicao = useAdicionarAdmin()
  return (
    <form
      className={estilos.adicionar}
      onSubmit={e => {
        e.preventDefault()
        adicao.mutate(email.trim(), { onSuccess: () => setEmail('') })
      }}
    >
      <div className={estilos.linha}>
        <label className={estilos.campo}>
          <span>Adicionar admin pelo e-mail Google</span>
          <input
            type="email"
            required
            maxLength={254}
            autoComplete="off"
            aria-describedby="nota-equipe"
            value={email}
            onChange={e => {
              setEmail(e.target.value)
              adicao.reset()
            }}
          />
        </label>
        <Botao type="submit" disabled={adicao.isPending || !email.trim()}>
          {adicao.isPending ? 'Adicionando' : 'Adicionar'}
        </Botao>
      </div>
      <p id="nota-equipe" className={estilos.nota}>
        Pode ser antes de a pessoa entrar pela primeira vez. O CloudRunner não envia convite.
      </p>
      {adicao.isSuccess && <p role="status">{adicao.data.email} agora faz parte da equipe.</p>}
      {adicao.isError && <Erro erro={adicao.error} />}
    </form>
  )
}

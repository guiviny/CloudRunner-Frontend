import { useState } from 'react'
import { Navigate, NavLink, Route, Routes } from 'react-router'
import { useReportes } from '../../api/admin'
import { LINK_DE_LOGIN, useConta } from '../../api/consultas'
import { BotaoLink } from '../../componentes/Botao'
import { Pagina } from '../../componentes/Layout'
import { Aviso, Carregando, Erro } from '../../componentes/Painel'
import estilos from './Admin.module.css'
import { Equipe } from './Equipe'
import { Importar } from './Importar'
import { EditarQuestao, NovaQuestao } from './FormularioDeQuestao'
import { Questoes } from './Questoes'
import { Reportes } from './Reportes'
import { VisaoGeral } from './VisaoGeral'

/** O backend confere a permissão em cada chamada; aqui só evitamos mostrar telas que não funcionariam. */
export default function Admin() {
  const { data: conta, isPending, isError, error, refetch } = useConta()

  // Se a sessão vencer com o painel aberto, a tela fica: a pessoa pode estar no meio de uma questão
  const [ultima, setUltima] = useState(conta)
  if (conta?.admin && conta !== ultima) setUltima(conta)
  const ativa = conta?.admin ? conta : ultima?.admin ? ultima : null

  if (!ativa)
    return (
      <Pagina titulo="Admin">
        {isPending && <Carregando />}
        {isError && <Erro erro={error} tentarDeNovo={() => refetch()} />}
        {conta === null && (
          <Aviso>
            <p>Entre com a conta Google que faz parte da equipe.</p>
            <a href={LINK_DE_LOGIN}>Entrar com Google</a>
          </Aviso>
        )}
        {conta && (
          <Aviso>
            <p>Sua conta ({conta.email}) não faz parte da equipe. Peça acesso ao dono do CloudRunner.</p>
            <BotaoLink to="/">Voltar ao início</BotaoLink>
          </Aviso>
        )}
      </Pagina>
    )

  return (
    <div className={estilos.painel}>
      <nav className={estilos.menu} aria-label="Admin">
        <NavLink to="/admin" end>
          Visão geral
        </NavLink>
        <NavLink to="/admin/questoes">Questões</NavLink>
        <LinkDosReportes />
        <NavLink to="/admin/importar">Importar</NavLink>
        {ativa.dono && <NavLink to="/admin/equipe">Equipe</NavLink>}
      </nav>
      <div className={estilos.conteudo}>
        {conta !== undefined && !conta?.admin && (
          <Aviso>
            <p role="alert">
              {conta ? 'Sua conta não faz mais parte da equipe.' : 'Sua sessão terminou.'} Se estiver escrevendo uma questão, copie o texto antes de sair
              desta tela.
            </p>
            {!conta && <a href={LINK_DE_LOGIN}>Entrar com Google</a>}
          </Aviso>
        )}
        <Routes>
          <Route index element={<VisaoGeral dono={ativa.dono} />} />
          <Route path="questoes" element={<Questoes />} />
          <Route path="questoes/nova" element={<NovaQuestao />} />
          <Route path="questoes/:id" element={<EditarQuestao />} />
          <Route path="reportes" element={<Reportes />} />
          <Route path="importar" element={<Importar />} />
          {ativa.dono && <Route path="equipe" element={<Equipe />} />}
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </div>
    </div>
  )
}

function LinkDosReportes() {
  const total = useReportes(1).data?.total
  return (
    <NavLink to="/admin/reportes">
      Reportes
      {!!total && (
        <span className={estilos.contador}>
          {total}
          <span className="so-leitor"> {total === 1 ? 'questão reportada' : 'questões reportadas'}</span>
        </span>
      )}
    </NavLink>
  )
}

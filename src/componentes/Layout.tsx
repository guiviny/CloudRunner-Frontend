import { type ReactNode, useEffect, useRef } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation, useMatch } from 'react-router'
import { LINK_DE_LOGIN, useConta } from '../api/consultas'
import estilos from './Layout.module.css'
import { Logo } from './Logo'
import { SimboloGoogle } from './SimboloGoogle'

export function Layout() {
  const { data: conta, isPending } = useConta()
  const { pathname } = useLocation()
  // A prova em andamento tem o próprio cabeçalho, sem o menu, para não distrair
  const emProva = useMatch('/prova/:id')
  // No início, o cabeçalho fica por cima da imagem
  const noInicio = useMatch('/')
  const conteudo = useRef<HTMLElement>(null)
  const caminhoAnterior = useRef(pathname)

  // Ao trocar de tela, leva o foco ao conteúdo novo, como numa página comum
  useEffect(() => {
    if (caminhoAnterior.current === pathname) return
    caminhoAnterior.current = pathname
    conteudo.current?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <div className={estilos.estrutura}>
      <a className={estilos.pular} href="#conteudo">
        Ir para o conteúdo
      </a>
      {!emProva && (
        <header className={`${estilos.topo} ${noInicio ? estilos.sobreImagem : ''}`}>
          <Link to="/" className={estilos.marca}>
            <Logo />
          </Link>
          <nav className={estilos.menu} aria-label="Principal">
            <NavLink to="/prova">Prova</NavLink>
            <NavLink to="/estudo">Estudo</NavLink>
            <NavLink to="/ranking">Ranking</NavLink>
            {conta?.admin && <NavLink to="/admin">Admin</NavLink>}
          </nav>
          <div className={estilos.acesso}>
            {conta ? (
              <NavLink to="/conta" className={estilos.conta}>
                <span className={estilos.apelido}>{conta.apelido}</span>
              </NavLink>
            ) : (
              !isPending && (
                <a href={LINK_DE_LOGIN} className={estilos.entrar} title="Entrar com Google (OAuth 2.0)">
                  <SimboloGoogle />
                  Entrar
                </a>
              )
            )}
          </div>
        </header>
      )}
      <main id="conteudo" className={estilos.conteudo} ref={conteudo} tabIndex={-1}>
        <Outlet />
      </main>
      {!emProva && (
        <footer className={estilos.rodape}>
          <Link to="/privacidade">Política de Privacidade</Link>
        </footer>
      )}
      <ScrollRestoration />
    </div>
  )
}

interface PropsDaPagina {
  titulo: string
  descricao?: ReactNode
  /** Botão ao lado do título. */
  acao?: ReactNode
  children?: ReactNode
}

export function Pagina({ titulo, descricao, acao, children }: PropsDaPagina) {
  return (
    <div className={estilos.pagina}>
      <title>{`${titulo} | CloudRunner`}</title>
      <header>
        <div>
          <h1>{titulo}</h1>
          {descricao && <p>{descricao}</p>}
        </div>
        {acao}
      </header>
      {children}
    </div>
  )
}

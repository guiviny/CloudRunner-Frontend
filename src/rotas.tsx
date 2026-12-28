import { lazy, Suspense } from 'react'
import { createBrowserRouter, useRouteError } from 'react-router'
import { BotaoLink } from './componentes/Botao'
import { Layout, Pagina } from './componentes/Layout'
import { Carregando, Erro } from './componentes/Painel'
import { Erradas } from './estudo/ui/Erradas'
import { Estudo } from './estudo/ui/Estudo'
import { Favoritas } from './estudo/ui/Favoritas'
import { Conta } from './paginas/Conta'
import { Inicio } from './paginas/Inicio'
import { NovaProva } from './paginas/NovaProva'
import { Privacidade } from './paginas/Privacidade'
import { Prova } from './paginas/Prova'
import { Ranking } from './paginas/Ranking'
import { Resultado } from './paginas/Resultado'

// Só quem abre o painel baixa o código dele
const Admin = lazy(() => import('./paginas/admin/Admin'))

function NaoEncontrada() {
  return (
    <Pagina titulo="Página não encontrada" descricao="Este endereço não existe no CloudRunner.">
      <div>
        <BotaoLink to="/">Voltar ao início</BotaoLink>
      </div>
    </Pagina>
  )
}

function Falha() {
  return (
    <Pagina titulo="Erro">
      <Erro erro={useRouteError()} tentarDeNovo={() => location.reload()} />
    </Pagina>
  )
}

export const rotas = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      {
        errorElement: <Falha />,
        children: [
          { path: '/', element: <Inicio /> },
          { path: '/estudo', element: <Estudo /> },
          { path: '/estudo/erradas', element: <Erradas /> },
          { path: '/estudo/favoritas', element: <Favoritas /> },
          { path: '/prova', element: <NovaProva /> },
          { path: '/prova/:id', element: <Prova /> },
          { path: '/prova/:id/resultado', element: <Resultado /> },
          { path: '/ranking', element: <Ranking /> },
          { path: '/conta', element: <Conta /> },
          { path: '/privacidade', element: <Privacidade /> },
          {
            path: '/admin/*',
            element: (
              <Suspense fallback={<Pagina titulo="Admin"><Carregando /></Pagina>}>
                <Admin />
              </Suspense>
            ),
          },
          { path: '*', element: <NaoEncontrada /> },
        ],
      },
    ],
  },
])

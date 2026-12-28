import '@fontsource-variable/red-hat-display/wght.css'
import './estilos/tema.css'
import './estilos/global.css'
import { QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import { clienteDeConsultas } from './api/consultas'
import { ContextoDoEstudo } from './estudo/application/repositorio'
import { estudoHttp } from './estudo/infrastructure/estudo-http'
import { ContextoDaOfensiva } from './ofensiva/application/repositorio'
import { ofensivaHttp } from './ofensiva/infrastructure/ofensiva-http'
import { rotas } from './rotas'

createRoot(document.getElementById('raiz')!).render(
  <StrictMode>
    <QueryClientProvider client={clienteDeConsultas}>
      <ContextoDoEstudo value={estudoHttp}>
        <ContextoDaOfensiva value={ofensivaHttp}>
          <RouterProvider router={rotas} />
        </ContextoDaOfensiva>
      </ContextoDoEstudo>
    </QueryClientProvider>
  </StrictMode>,
)

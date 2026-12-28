import estilos from './Trofeu.module.css'

/** Troféu grande, com a nuvem do CloudRunner na taça. Só enfeite. */
export function Trofeu({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 280 330" aria-hidden="true" focusable="false">
      <path className={estilos.alca} d="M66 54H26V84C26 124 50 148 88 150M214 54H254V84C254 124 230 148 192 150" />
      <path className={estilos.luz} d="M62 28H140V212C94 206 62 166 62 112Z" />
      <path className={estilos.sombra} d="M218 28H140V212C186 206 218 166 218 112Z" />
      <rect className={estilos.borda} x="52" y="16" width="176" height="22" rx="11" />
      <path className={estilos.nuvem} transform="translate(88.6 63) scale(.375)" d="M196 158H72A42 42 0 0 1 71.3 74.01A56 56 0 0 1 178.1 65.46A48 48 0 0 1 196 158Z" />
      <path className={estilos.luz} d="M126 206H140V262H116C124 246 126 230 126 206Z" />
      <path className={estilos.sombra} d="M154 206H140V262H164C156 246 154 230 154 206Z" />
      <rect className={estilos.borda} x="98" y="256" width="84" height="16" rx="8" />
      <path className={estilos.base} d="M80 272H200L212 322H68Z" />
      <rect className={estilos.placa} x="112" y="286" width="56" height="20" rx="4" />
    </svg>
  )
}

/** Versão pequena, para o lado dos três primeiros. */
export function TrofeuPequeno() {
  return (
    <svg className={estilos.pequeno} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M6.5 3h11v2H21v2.5a4.5 4.5 0 0 1-4.3 4.5A5.5 5.5 0 0 1 13 15.4V18h3.5v3h-9v-3H11v-2.6A5.5 5.5 0 0 1 7.3 12 4.5 4.5 0 0 1 3 7.5V5h3.5Zm0 3.7H4.8v.8c0 1.2.7 2.2 1.8 2.6ZM17.4 10.1a2.7 2.7 0 0 0 1.8-2.6v-.8h-1.7Z" fill="currentColor" fillRule="evenodd" />
    </svg>
  )
}

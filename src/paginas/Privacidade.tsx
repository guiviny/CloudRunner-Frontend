import { Link } from 'react-router'
import { Pagina } from '../componentes/Layout'
import estilos from './Privacidade.module.css'

const CONTATO = 'guigui.vinyy@gmail.com'

/** Diz o que é guardado e para quê, sem detalhes técnicos que ajudem um ataque. Se isso mudar, mude o texto e a data. */
export function Privacidade() {
  return (
    <Pagina titulo="Política de Privacidade" descricao="O que o CloudRunner guarda sobre você, para quê e como apagar. Atualizada em 27 de dezembro de 2026.">
      <div className={estilos.texto}>
        <section>
          <h2>Sem entrar na conta</h2>
          <p>Você pode ver questões e fazer provas sem se identificar. Essas provas não ficam ligadas a você.</p>
        </section>

        <section>
          <h2>Com a conta Google</h2>
          <p>
            Ao entrar, recebemos do Google seu nome, seu e-mail e dados básicos da conta, para reconhecer você e sugerir um apelido. Não
            recebemos sua senha nem temos acesso aos seus e-mails, contatos ou arquivos.
          </p>
          <p>
            Enquanto a conta existir, guardamos também seu apelido e sua atividade no site, como provas, respostas, favoritas e
            os problemas que você reportar nas questões, para mostrar seu histórico, montar os treinos e corrigir as questões.
          </p>
        </section>

        <section>
          <h2>O que outras pessoas veem</h2>
          <p>
            O ranking é público e mostra seu apelido e seus pontos, nunca seu e-mail. Você pode trocar o apelido em{' '}
            <Link to="/conta">Sua conta</Link>. Também mostramos estatísticas gerais das questões, que não identificam ninguém.
          </p>
          <p>Se você reportar um problema em uma questão, a equipe do CloudRunner vê seu apelido e o que você escreveu.</p>
        </section>

        <section>
          <h2>Cookies</h2>
          <p>
            Usamos só cookies e recursos parecidos do navegador que são necessários para o site funcionar, como manter você conectado,
            lembrar suas preferências e evitar abusos. Não usamos anúncios nem ferramentas que acompanham você em outros sites.
          </p>
        </section>

        <section>
          <h2>Como apagar seus dados</h2>
          <p>
            Em <Link to="/conta">Sua conta</Link>, escolha “Excluir conta”. Seu cadastro e sua atividade são apagados, e você sai do
            ranking. Restam só estatísticas que não identificam você, e cópias de segurança por um período limitado.
          </p>
          <p>
            Para pedir uma cópia dos seus dados, corrigir algo ou tirar dúvidas, escreva para{' '}
            <a href={`mailto:${CONTATO}`}>{CONTATO}</a>. São direitos seus pela Lei Geral de Proteção de Dados (LGPD).
          </p>
        </section>
      </div>
    </Pagina>
  )
}

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="marca/logo-horizontal-cor.svg">
    <img src="marca/logo-horizontal-preto.svg" alt="CloudRunner" width="360">
  </picture>
</p>

<p align="center">
  Simulados gratuitos, em português, para a certificação AWS Cloud Practitioner (CLF-C02).<br>
  <a href="https://provas.appcloudrunner.workers.dev"><strong>Acessar o site</strong></a> ·
  <a href="https://github.com/guiviny/CloudRunner">Código da API</a> ·
  <a href="CONTRIBUTING.md">Como contribuir</a>
</p>

![Página inicial do CloudRunner: uma cidade à noite, acima das nuvens](docs/imagens/inicio.webp)

Este repositório é o **site**, feito com React e Vite. As questões, a correção e o login ficam na API, em
[CloudRunner](https://github.com/guiviny/CloudRunner).

## O que dá para fazer

- **Fazer uma prova** de até 65 questões contra o relógio, mesmo sem conta.
- **Estudar sem tempo,** com correção e explicação na hora.
- **Rever o que errou** e treinar só com as favoritas.
- **Manter a ofensiva,** respondendo ao menos uma questão por dia.
- **Subir no ranking** com a melhor prova de cada dia.

| Prova contra o relógio | Ranking |
|---|---|
| ![Questão de uma prova em andamento, com o relógio e o mapa das questões](docs/imagens/prova.webp) | ![Tabela do ranking, com posição, apelido e pontos](docs/imagens/ranking.webp) |

| Resultado | Ofensiva |
|---|---|
| ![Resultado de uma prova: 85%, com 17 de 20 certas](docs/imagens/resultado.webp) | ![Doze dias seguidos de estudo e o mapa de atividade do ano](docs/imagens/ofensiva.webp) |

<sub>Telas com dados de demonstração: os nomes, as notas e o ranking são fictícios.</sub>

### Cada tópico é uma corrida

A nuvem muda conforme a porcentagem de acerto do aluno:

![Cinco poses da nuvem: dormindo, levantando peso, de skate, de foguete e com troféu](docs/imagens/niveis.webp)

| Na largada | Aquecendo | No ritmo | Disparando | Conquistado |
|:---:|:---:|:---:|:---:|:---:|
| sem respostas | até 39% | 40% a 69% | 70% ou mais | 90% ou mais, com 5 respostas |

## Rodar na sua máquina

Você precisa do Node.js e da [API](https://github.com/guiviny/CloudRunner#rodar-na-sua-máquina) rodando em
`http://localhost:8787`, para onde o Vite encaminha `/api`.

```sh
git clone https://github.com/guiviny/CloudRunner-Frontend.git
cd CloudRunner-Frontend
npm install
npm run dev            # http://localhost:5173
```

Testes: `npm test`. Compilar, conferindo os tipos: `npm run build`.

## Estrutura

    src/
    ├── admin/          # regras do painel: validação da questão e leitura do arquivo importado
    ├── api/            # chamadas à API e seus tipos
    ├── componentes/    # logo, mascote, botões, painéis, questão, cronômetro
    ├── estudo/         # treino, questões erradas, acerto por tópico, favoritas e reportes, em camadas
    ├── ofensiva/       # dias seguidos de estudo e mapa de atividade do ano, em camadas
    ├── paginas/        # uma por rota
    ├── prova/          # regras e armazenamento da prova em andamento
    └── estilos/        # cores, fontes e estilos globais

`estudo/` e `ofensiva/` seguem a Clean Architecture, com as mesmas camadas da API:

| Camada | O que tem |
|---|---|
| `domain` | regras puras: filtros do treino, lista de favoritas, calendário e níveis de atividade |
| `application` | casos de uso, como hooks; `portas.ts` diz o que precisam de fora |
| `infrastructure` | implementa as portas chamando a API |
| `ui` | páginas e componentes, que só usam os casos de uso |

`main.tsx` liga a infraestrutura às telas, e `arquitetura.test.ts` falha se uma camada importar o que não deve.

- Os logos e o guia da marca ficam em `marca/`; abra `marca/guia.html` no navegador.
- As cores e as fontes ficam em `estilos/tema.css`.
- O logo é um desenho próprio, em `componentes/Logo.tsx`. A corrida, ao passar o mouse, fica em
  `Logo.module.css`.
- O painel fica em `/admin` e só aparece para quem é admin. A tela Equipe é só para donos.
- A API não devolve uma prova já iniciada. Por isso ela fica guardada na aba (`sessionStorage`):
  recarregar funciona, mas abrir a prova em outra aba, não.
- A prova guarda o e-mail de quem a iniciou e não aparece para outra conta. Sair ou excluir a conta apaga as provas
  da aba. Se a sessão só vencer, elas ficam, para a mesma pessoa entrar de novo e continuar.
- Prova vencida continua em `/prova` por 24 horas, o tempo em que a API ainda aceita a entrega, sem valer ranking.
- Se a entrega ficar sem resposta, as respostas travam até o novo envio, porque a API pode já ter recebido as primeiras.
- O tempo da prova segue a hora da API, lida do cabeçalho `Date` de `/api/saude`. Ela é medida ao abrir a prova, quando
  o relógio do computador salta e antes da entrega automática. Sem conexão, vale o relógio local.

## Publicar

O site é um Worker do Cloudflare que serve os arquivos compilados e repassa `/api` ao Worker da API, chamado
`simulados` em `wrangler.jsonc`. Publique a API antes, na mesma conta do Cloudflare.

    npx wrangler login
    npm run deploy

## Contribuir

Correções, ideias, testes e documentação são bem-vindos. Comece pelo [guia de contribuição](CONTRIBUTING.md) ou
[abra uma issue](https://github.com/guiviny/CloudRunner-Frontend/issues/new/choose).

## Licença

O código é público para estudo e contribuição, mas **não é open source**: usar, republicar ou hospedar fora do projeto
exige autorização. Os termos estão em [LICENSE](LICENSE).

O CloudRunner é um projeto independente, sem vínculo com a AWS.

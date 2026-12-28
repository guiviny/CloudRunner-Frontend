# Como contribuir

Obrigado pelo interesse no CloudRunner. Toda ajuda é bem-vinda: correções, ideias, testes e documentação.

## Antes de começar

- Para algo pequeno, como um erro de texto, abra direto o pull request.
- Para uma função nova ou uma mudança grande, abra antes uma issue, para combinarmos o caminho.
- Encontrou uma falha de segurança, ou um jeito de ver o gabarito? Não abra issue. Use
  [Report a vulnerability](https://github.com/guiviny/CloudRunner-Frontend/security/advisories/new), que só a equipe vê.

## Rodar o projeto

Você precisa do Node.js e do npm.

    npm install
    npm run dev            # http://localhost:5173

As telas precisam da API em `http://localhost:8787`. Ela fica em outro repositório:
[CloudRunner](https://github.com/guiviny/CloudRunner).

## Enviar uma mudança

1. Faça um fork e crie uma branch a partir da `main`.
2. Faça a mudança, com testes quando mexer em uma regra.
3. Confira se tudo passa:

       npm test
       npm run build

4. Abra o pull request para a `main`, dizendo o que mudou e por quê.

Todo pull request passa por revisão antes de entrar.

## Padrões

- Siga as camadas descritas no [README.md](README.md). O teste de arquitetura falha se elas forem quebradas.
- Use as cores e as fontes de `src/estilos/tema.css`.
- Mudou algo visual? Inclua no pull request imagens de antes e depois, no computador e no celular.
- Escreva código, comentários e commits em português, como no restante do projeto.
- Não envie senhas, chaves, arquivos `.dev.vars` nem dados de pessoas reais.

## Licença

O projeto não é open source: o fork serve para contribuir, não para publicar outra versão. Ao enviar uma contribuição,
você continua autor dela e aceita os termos do item 3 da [licença](LICENSE).

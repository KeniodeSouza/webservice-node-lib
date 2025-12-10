Webservice Lib Node

Projeto para tecnico para agrupar classes e configurações entre os webservices e backend node.

ATENÇÃO: alterações neste projeto impacta vários outros. Rastreie os pontos de uso da lib.

## Tecnologias

- Node
- Nest JS
- Fastify
- TypeORM
- Postgres / mySQL

## Instalação do Projeto

- instale o node 12+
- instale o nest cli ```npm install -g @nestjs/cli```
- instale as dependencias do projeto ```npm install```
- Copie o arquivo ```.env.local``` para um arquivo com nome ```.env```
- Faça o build ```npm run build```

- Como temos as libs web, opcionalmente, pode-se subir a aplicação ```npm run start:dev``` e acessar `http://localhost:8088/`.

## Apontar Projeto Localmente (DESENVOLVIMENTO)

Como é uma lib, toda alteração feita impacta em outros projetos que estao utilizando.

Para testes locais, podemos linkar este projeto dentro do package do outro projeto, para facilitar as alterações sem publicar.

Para isso, siga os passos:

1. instale e builde este projeto,
2. na raiz deste projeto faça ```npm link``` (o comando ```npm run build``` já realiza o link).
3. no projeto onde quer efetuar o teste local, faça ```npm link @util/webservice-node-lib```

Com isso os projetos estão linkados via diretório.

ATENÇÃO: esta configuração é para faciliar alterações e testes na lib em localhost. Para todos os demais ambientes, devemos publicar e testar as alterações. Antes de deploy, faça localmente ```npm unlink @bbts/teya-webservice-node-lib```, publique a lib e teste.


## Autenticação da Lib

Todo projeto novo agora consumirá essa biblioteca, nós utilizamos o arquivo `.npmrc` para que o node saiba onde buscar a biblioteca. É necessário que você tenha acesso ao feed de pacotes da Azure DevOps para conseguir instalar a biblioteca, para isso siga os passos:

1. Acesse a sua conta na [Azure DevOps](https://dev.azure.com/)
2. Vá para a página de [Personal Access Tokens](https://dev.azure.com/github-lab/_usersSettings/tokens)
3. Crie um novo token com as permissões de leitura de pacotes:
    ![alt text](./bbts-workspace/image.png)
4. Copie o token gerado
5. Abra um prompt de comando e execute o comando:
```bash
    echo -n "SEU_TOKEN" | base64
```
 > Substitua `SEU_TOKEN` pelo token copiado anteriormente. O comando irá gerar um token codificado em base64.
 > Mantenha o terminal aberto para utilizar o token na instalação do pacote.
6. Acesse a [página do feed de pacotes](https://dev.azure.com/github/CEREM%20-%20Outsourcing%20de%20Telefonia/_artifacts/feed/web-service/connect) e clique em `NPM`
7. Clique no botão `Other` ao lado de `Windows`
8. Copie o código mostrado em `Step 1`
9. Abra o arquivo `.npmrc` do projeto e adicione esse código ao final
10.  Substitua `[BASE64_ENCODED_PERSONAL_ACCESS_TOKEN]` pelo token gerado no passo 5
11.  Execute o comando `npm i`

## Enviando uma nova versao para repositorio NPM

1. Efetue o passo anterior de autenticação no arquivo `.npmrc`
2. Acesse o arquivo package.json deste projeto e aumente o numero da linha version.
3. Rode o comando `npm install`
4. Rode o comando `npm run build:lib`
5. Rode o comando `npm publish --registry https://pkgs.dev.azure.com/github-lab/fbc38809-1ab4-47f1-a1eb-c5a5443f970a/_packaging/web-service/npm/registry/`

<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="200" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
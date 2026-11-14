# Operação e manutenção

## Ambiente local

Siga o README para instalar. A API utiliza a porta 3333 e o frontend, 5173. Use `http://localhost:5173` no navegador, pois esse endereço corresponde ao `APP_ORIGIN` padrão. Se preferir outro hostname ou porta, ajuste a variável para a origem exata usada no navegador e reinicie o backend.

`npm run db:setup`, executado dentro de `backend`, cria o banco se necessário, aplica migrações e prepara o conteúdo inicial. O usuário de banco precisa de permissão de criação durante a instalação local. O seed registra que o catálogo foi inicializado e não sobrescreve edições nem recria cursos excluídos. Contas de demonstração são criadas somente fora do modo de produção.

| Variável | Uso |
| --- | --- |
| DATABASE_URL | Conexão PostgreSQL |
| JWT_SECRET | Chave da sessão, mínimo de 32 caracteres; não publicar |
| PORT | Porta da API, padrão 3333 |
| HOST | Interface de escuta, padrão 127.0.0.1 |
| APP_ORIGIN | Origem autorizada para escrita, padrão http://localhost:5173 |
| NODE_ENV | development, test ou production |

Para encerrar localmente, pressione Ctrl+C nos dois terminais. O backend fecha o servidor e a conexão com o Prisma. Os dados permanecem no PostgreSQL.

## Compilação e execução de produção

A entrega no GitHub contém o código e a documentação. Ela não inclui um serviço de hospedagem em funcionamento. Para implantar, configure um PostgreSQL separado e uma origem HTTPS. Não exponha as contas conhecidas do ambiente de demonstração.

Instale as dependências e compile com `npm run build` na raiz. Configure as variáveis do backend no ambiente de hospedagem, usando uma chave de sessão própria e `NODE_ENV=production`. Em `backend`, execute `npm run db:migrate` e inicie com `npm start`. O servidor disponibiliza os arquivos de `frontend/dist` e as rotas `/api` na mesma origem. A raiz do processo deve ser a pasta `backend`.

O banco de produção deve existir antes das migrações. O conteúdo inicial é opcional: `node dist/prisma/seed.js` cria os cursos e o marcador de inicialização, sem contas de demonstração quando `NODE_ENV=production`. Para cadastrar um administrador, defina `ADMIN_NAME`, `ADMIN_EMAIL` e `ADMIN_PASSWORD` no ambiente e execute `node dist/scripts/create-admin.js`; a senha deve ter de 12 a 72 caracteres. Remova essas três variáveis do ambiente depois do uso. O comando cria uma conta nova e recusa e-mail já existente.

Use HTTPS para os cookies de produção. Configure `APP_ORIGIN` com a URL HTTPS exata, sem barra final. Se houver proxy reverso, mantenha o backend restrito à rede interna. O limite de requisições usa o IP recebido pelo servidor; instalações com proxy devem revisar essa configuração antes de atender tráfego público.

## Backup e restauração

Use as ferramentas do PostgreSQL, com host, porta e usuário da instalação. O parâmetro `-W` solicita a senha sem gravá-la no comando.

```bash
pg_dump -h localhost -U postgres -W -Fc -f vereda.backup vereda
createdb -h localhost -U postgres -W vereda_restauracao
pg_restore -h localhost -U postgres -W -d vereda_restauracao vereda.backup
```

Restaure primeiro em um banco separado. Confira usuários, cursos e matrículas antes de trocar a conexão. Guarde os backups fora do repositório, com acesso restrito. O backup contém dados pessoais e hashes de senhas.

## Diagnóstico

| Situação | Verificação |
| --- | --- |
| Backend não inicia | Confira PostgreSQL ativo e DATABASE_URL. Se o .env foi criado manualmente, configure JWT_SECRET |
| Porta ocupada | Encerre a instância anterior; ao mudar a porta da API, ajuste também o proxy do Vite |
| Login falha | Confirme e-mail, senha e se o seed local foi executado |
| Origem não autorizada | Compare a URL do navegador com APP_ORIGIN |
| Curso não aparece | Verifique publicação, filtros e existência de aulas e questões |
| Avaliação bloqueada | Conclua todas as aulas usando o botão da sala de aula |
| Certificado ausente | A aprovação exige todas as aulas e pelo menos 70% de acerto |
| Alteração de aula bloqueada | Cursos com matrícula preservam currículo; crie uma nova edição |
| Prisma retorna EPERM no Windows | Pare o servidor antes de reinstalar dependências ou gerar novamente o cliente |

## Limites da versão

Não há cobrança, envio de e-mail, recuperação automática de senha, fórum, envio de arquivos ou videoconferência. A gestão de alunos é uma consulta de matrículas e conclusões, sem edição das contas de outras pessoas. O catálogo retorna até 100 cursos e a consulta administrativa até 500 alunos. Essas capacidades atendem à demonstração acadêmica; uma operação maior precisa de paginação, política de retenção, recuperação de acesso e monitoramento próprios.

O tempo de aula é uma estimativa cadastrada. A conclusão é declarada pelo aluno ao clicar no botão; a plataforma não mede permanência nem comprova que um vídeo foi assistido. A avaliação verifica respostas e permite novas tentativas. Os certificados registram participação e conclusão dentro desse modelo.

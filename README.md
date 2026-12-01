# Vereda

Plataforma de ensino a distância com cursos gratuitos, matrícula, aulas, acompanhamento de progresso, avaliação e certificado verificável. A administração pode preparar e publicar cursos, organizar aulas e questões e consultar as matrículas dos alunos.

Backend em Node.js, TypeScript, Fastify e Prisma com PostgreSQL. Frontend em React, TypeScript e Vite.

![Catálogo da Vereda](docs/imagens/catalogo.png)

## Como rodar

Instale Node.js 22.12 ou superior e PostgreSQL 17. Deixe o serviço do PostgreSQL em execução. A configuração local inicial usa o usuário `postgres`, senha `postgres` e porta `5432`. Se sua instalação usa outros dados, copie `backend/.env.example` para `backend/.env` e ajuste `DATABASE_URL`; deixe `JWT_SECRET` com uma chave aleatória de pelo menos 32 caracteres.

No primeiro terminal:

```bash
git clone https://github.com/useazyx/vereda-ead.git
cd vereda-ead/backend
npm install
npm run dev
```

No segundo terminal, a partir da pasta do projeto:

```bash
cd frontend
npm install
npm run dev
```

Abra **http://localhost:5173**. A API atende em **http://localhost:3333/api**.

Em desenvolvimento, também é possível abrir **http://127.0.0.1:5173**, endereço exibido pelo Vite. Os dois endereços locais são aceitos na porta definida por `APP_ORIGIN`. Em produção, apenas a origem configurada é autorizada.

O backend cria o `.env` com uma chave aleatória quando o arquivo não existe, prepara o banco e aplica as migrações. O catálogo inicial possui seis cursos, dezoito aulas e dezoito questões. Reiniciar preserva as alterações da administração e o progresso dos alunos.

| Perfil | E-mail | Senha de demonstração |
| --- | --- | --- |
| Aluno | aluno@vereda.local | Vereda@2026 |
| Administrador | admin@vereda.local | Vereda@2026 |

Também é possível criar uma conta na tela de cadastro. As contas acima existem apenas como acesso de demonstração local.

## Documentação

- [Relatório operacional em PDF](docs/relatorio-operacional.pdf), com o link do repositório e capturas do sistema.
- [Relatório operacional em texto](docs/relatorio-operacional.md).
- [Arquitetura e banco de dados](docs/arquitetura.md).
- [Rotas da API](docs/api.md).
- [Operação, backup e implantação](docs/operacao.md).
- [Créditos dos recursos visuais](CREDITOS-IMAGENS.md).

## Verificação

Com as dependências do backend e frontend instaladas, execute na raiz:

```bash
npm install
npm run build
npm test
npm run test:e2e
```

Os testes de API usam PostgreSQL e removem apenas os registros criados pelo teste. O teste de instalação cria e remove seu próprio banco temporário, exigindo permissão de criação de bancos. Os testes de navegador usam Microsoft Edge no Windows. Para usar Chromium em outro ambiente, instale-o com `npx playwright install chromium` e execute com `CI=1` no ambiente. Não execute os testes contra um banco de produção.

O GitHub Actions executa os testes com PostgreSQL separado e navegador Chromium. Os certificados são documentos de participação em cursos livres de demonstração acadêmica; não substituem diplomas.

## Autores

Arthur Roberto Weege Pontes, Lucas Alves e Guilherme Silveira.

Projeto desenvolvido para a atividade **Plataforma EaD: Entrega final**, com prazo em 2 de dezembro de 2026. Código sob licença MIT; imagens e fontes seguem as licenças indicadas nos créditos.

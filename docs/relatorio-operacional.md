# Vereda

Relatório operacional da plataforma de ensino a distância

Autores: Arthur Roberto Weege Pontes, Lucas Alves e Felipe Moreira Silva.

Atividade: Plataforma EaD: Entrega final. Prazo: 2 de dezembro de 2026, às 23h59.

Repositório: https://github.com/useazyx/vereda-ead

Versão 1.0.0 | 13 de novembro de 2026

## 1. Apresentação do sistema

A Vereda é uma plataforma de ensino a distância que reúne cursos gratuitos, aulas, avaliações e certificados. O objetivo do projeto é permitir que o aluno percorra o ciclo de aprendizagem em uma única aplicação: criar uma conta, escolher um curso, acompanhar o conteúdo, registrar seu progresso e consultar o resultado final.

O sistema possui uma área do aluno e uma área administrativa. Na administração, é possível criar cursos, organizar aulas por módulo, cadastrar questões, publicar ou retirar conteúdo do catálogo e acompanhar matrículas e conclusões. Os dados ficam armazenados em PostgreSQL e permanecem disponíveis entre sessões.

### Identidade do projeto

O nome Vereda representa um caminho de aprendizagem. A marca utiliza a letra V e um traço que sugere continuidade. A interface combina verde profundo (#193f35), verde claro (#d5e9ae), fundo claro (#f7f8f5) e branco. Manrope é usada nos títulos e DM Sans no texto. Fotografias locais ilustram os temas dos cursos; suas origens e licenças estão registradas no repositório.

### Conteúdo inicial

| Curso | Categoria | Duração estimada |
| --- | --- | --- |
| Seu primeiro site, do zero à web | Tecnologia | 60 min |
| JavaScript para tirar ideias do papel | Tecnologia | 90 min |
| Interfaces que fazem sentido | Design | 60 min |
| Dados sem mistério: comece com SQL | Tecnologia | 90 min |
| Da ideia ao projeto: organize a entrega | Negócios | 45 min |
| Aprender a aprender, no seu ritmo | Desenvolvimento pessoal | 45 min |

Cada curso contém três aulas e três questões. A instalação inicial disponibiliza dezoito aulas e dezoito questões. O conteúdo é voltado à demonstração acadêmica e permite exercitar todo o funcionamento sem serviços externos obrigatórios.

## 2. Instalação e acesso

São necessários Node.js 22.12 ou superior, npm e PostgreSQL 17 em execução. A configuração de desenvolvimento utiliza localhost, porta 5432, usuário postgres e senha postgres. Se a instalação do banco usar outros dados, ajuste DATABASE_URL em backend/.env.

No primeiro terminal, clone o projeto e inicie a API:

```bash
git clone https://github.com/useazyx/vereda-ead.git
cd vereda-ead/backend
npm install
npm run dev
```

Em outro terminal, a partir da pasta do projeto:

```bash
cd frontend
npm install
npm run dev
```

Abra http://localhost:5173. A API responde em http://localhost:3333/api. O comando de desenvolvimento prepara o banco, aplica migrações e inicializa o catálogo. Quando o arquivo .env não existe, ele é criado a partir do modelo com uma chave de sessão aleatória. Edições e exclusões do catálogo são preservadas nas inicializações seguintes.

### Contas para apresentação local

| Perfil | E-mail | Senha |
| --- | --- | --- |
| Aluno | aluno@vereda.local | Vereda@2026 |
| Administrador | admin@vereda.local | Vereda@2026 |

Também é possível criar uma conta própria na tela de cadastro. O cadastro público sempre cria um aluno. As contas de demonstração são conhecidas e não devem ser expostas em uma implantação pública.

O arquivo backend/.env.example descreve as variáveis. DATABASE_URL configura o banco; JWT_SECRET protege a sessão; APP_ORIGIN define a origem autorizada do navegador; PORT e HOST controlam a escuta do servidor. O .env real não faz parte do repositório.

## 3. Operação do aluno

O catálogo pode ser consultado sem entrar na conta. Ele apresenta categoria, nível, quantidade de aulas e duração estimada. Os filtros permitem selecionar uma categoria ou buscar por palavras no título e na descrição.

![Catálogo de cursos da Vereda](imagens/catalogo.png)

### Matrícula e acompanhamento

1. Entre na conta ou utilize Cadastre-se gratuitamente.
2. No catálogo, escolha um curso e consulte sua descrição e o índice de aulas.
3. Clique em Começar a aprender. Se ainda não estiver conectado, a plataforma solicita acesso e retorna ao curso.
4. A sala de aula exibe os módulos e o conteúdo. Leia o material, realize a prática proposta e clique em Concluir e continuar.
5. Consulte Meus cursos ou Visão geral para acompanhar o progresso. O registro fica salvo no banco e permanece após recarregar a página ou entrar novamente.

Repetir uma matrícula ou clicar novamente na conclusão de uma aula não duplica dados. Um aluno não acessa o progresso de outra conta. Cursos retirados do catálogo continuam disponíveis para quem já está matriculado.

A tela Minha conta permite atualizar o nome. Certificados emitidos antes da alteração mantêm o nome registrado na data da conclusão.

## 4. Avaliação e certificado

A avaliação final é liberada quando todas as aulas estão concluídas. O aluno deve responder uma alternativa por questão e enviar o formulário. O servidor confere as respostas, registra a tentativa e devolve a nota e uma explicação de cada questão.

A aprovação exige pelo menos 70% de acerto. A nota inteira é arredondada para baixo, evitando aprovar um percentual real inferior ao limite. O aluno pode revisar o conteúdo e tentar novamente. O gabarito não é entregue na consulta inicial da sala de aula.

![Certificado gerado pela plataforma](imagens/certificado.png)

### Emissão e consulta

Após uma tentativa aprovada, o sistema emite um certificado único por matrícula. O documento contém nome do aluno, título do curso, carga de conteúdo estimada, data de emissão e código UUID de verificação. O botão Imprimir / salvar PDF abre a impressão do navegador; selecione Salvar como PDF para obter o arquivo.

A página Validar um certificado permite consultar o documento por seu código. Essa consulta é pública e não exibe e-mail, senha, respostas ou histórico de notas. A mudança posterior de nome ou de metadados do curso não reescreve os dados de certificados já emitidos.

O documento registra a conclusão de um curso livre de demonstração acadêmica. Não equivale a diploma ou habilitação profissional. A duração é estimada pelo conteúdo, e a marcação de conclusão é uma declaração do aluno; o sistema não mede tempo de permanência.

## 5. Operação administrativa

Após entrar com uma conta administrativa, o menu apresenta Gerenciar cursos e Alunos. O painel exibe totais de cursos, alunos, matrículas e certificados. A consulta de alunos mostra quais cursos cada pessoa iniciou e quais já concluiu.

![Gestão de cursos](imagens/gestao.png)

### Preparação de um curso

1. Clique em Novo curso e informe título, descrição, categoria, nível, responsável, duração e capa.
2. Salve o curso. Ele começa como rascunho, sem aparecer no catálogo público.
3. Na aba Aulas, adicione título, módulo, posição, duração e conteúdo. Um vídeo incorporado do YouTube sem cookies é opcional.
4. Na aba Avaliação, cadastre enunciado, alternativas, resposta correta e explicação. São aceitas de duas a seis alternativas e até cem questões por curso.
5. Revise o conteúdo, feche o editor e clique em Publicar. A publicação exige ao menos uma aula e uma questão.

Enquanto não houver matrículas, aulas e questões podem ser editadas ou excluídas. Alterações no currículo devolvem o curso ao estado de rascunho para uma nova revisão.

Depois da primeira matrícula, o currículo e a exclusão do curso ficam bloqueados para preservar o progresso dos alunos. Os metadados podem ser corrigidos, e o curso pode ser despublicado. Uma mudança de currículo exige cadastrar outra edição. A exclusão sem matrículas pede uma segunda confirmação na própria interface.

## 6. Estrutura técnica e proteção dos dados

O frontend utiliza React, TypeScript, React Router e Vite. O backend utiliza Node.js, TypeScript, Fastify, Zod e Prisma. O PostgreSQL armazena os dados. As dependências são registradas em arquivos de bloqueio para reproduzir a instalação.

| Camada | Responsabilidade |
| --- | --- |
| Telas React | Navegação, formulários, conteúdo, progresso e impressão |
| Cliente HTTP | Requisições /api, cookie e mensagens de falha |
| Fastify e controllers | Rotas, acesso e validação dos campos |
| Services | Matrícula, conclusão, correção e gestão de conteúdo |
| Prisma e PostgreSQL | Persistência, transações e restrições de unicidade |

As entidades principais são User, Course, Lesson, Question, Enrollment, Completion, Attempt e Certificate. SeedState registra a carga inicial do catálogo. Matrícula relaciona aluno e curso; conclusão relaciona matrícula e aula; tentativa e certificado pertencem à matrícula.

### Medidas implementadas

- Senhas armazenadas como hash bcrypt, sem retorno em respostas da API.
- Sessão em cookie httpOnly, sameSite=lax e validade de oito horas; secure no modo de produção.
- Papel administrativo consultado no banco antes de cada operação protegida.
- Verificação de origem em escrita, limite de requisições e validação de entrada com Zod.
- Matrículas e conclusões idempotentes, com chaves compostas únicas no banco.
- Correção e emissão do certificado na mesma transação, com proteção contra duplicidade.
- Bloqueio do currículo quando há matrículas, inclusive contra corrida com uma nova matrícula.
- Consulta pública do certificado restrita aos dados necessários para identificação e autenticidade.

As imagens e fontes ficam na aplicação e não dependem de requisições a serviços externos. Vídeos opcionais dependem do provedor escolhido. As rotas completas e o modelo de dados estão descritos em docs/api.md e docs/arquitetura.md.

## 7. Verificação do funcionamento

A verificação combina testes de integração com PostgreSQL, testes de navegador e compilação TypeScript. Os testes criam registros próprios e os removem ao terminar. A preparação do banco é testada em um banco temporário separado.

| Verificação | Comportamento conferido |
| --- | --- |
| Cadastro e acesso | Conta de aluno, senha oculta, duplicidade e credencial incorreta |
| Autorização | Rejeição de sessão ausente, origem estranha e aluno na gestão |
| Catálogo e matrícula | Busca, categoria, matrícula repetida e conteúdo protegido |
| Aulas | Conclusão persistente, repetição sem duplicidade e aula inexistente |
| Avaliação | Aulas pendentes, respostas inválidas, reprovação e aprovação |
| Limite da nota | 16 acertos em 23 questões não atingem 70% |
| Certificado | Emissão única, consulta pública e preservação do nome |
| Administração | Cadastro, edição, publicação, retirada e exclusão de conteúdo |
| Limite de questões | Rejeição da 101ª questão para manter o envio possível |
| Instalação | Criação, migração, carga inicial e repetição sem sobrescrever alterações |
| Exclusão persistente | Curso removido não reaparece no próximo bootstrap |

Os fluxos do navegador verificam o catálogo e seus estados vazios, o cadastro até o certificado e a gestão completa de um curso. As telas foram conferidas em desktop e nas larguras de 360 e 768 pixels. As capturas deste relatório foram obtidas nessa execução; Marina Oliveira é uma conta fictícia de teste.

Comandos de verificação, executados na raiz após instalar as dependências:

```bash
npm run build
npm test
npm run test:e2e
```

O repositório inclui um workflow do GitHub Actions com PostgreSQL separado, compilação, testes de API, testes Chromium e auditoria das dependências de produção. O estado de cada execução pode ser consultado na aba Actions.

Não foram executados testes de carga, acessibilidade com usuários de tecnologia assistiva ou operação prolongada em hospedagem pública. A impressão em PDF foi conferida pelo navegador automatizado.

## 8. Manutenção, limites e entrega

O sistema pode ser encerrado com Ctrl+C nos terminais. Os dados permanecem no banco. Antes de atualizar a aplicação ou executar migrações em um ambiente utilizado por outras pessoas, gere um backup e teste a restauração em um banco separado.

```bash
pg_dump -h localhost -U postgres -W -Fc -f vereda.backup vereda
createdb -h localhost -U postgres -W vereda_restauracao
pg_restore -h localhost -U postgres -W -d vereda_restauracao vereda.backup
```

Backups contêm dados pessoais e hashes de senhas e devem ficar fora do repositório. O arquivo docs/operacao.md detalha variáveis, implantação com HTTPS, criação do administrador de produção e diagnóstico de falhas comuns.

### Limites desta versão

O projeto não inclui cobrança, fórum, videoconferência, envio de arquivos ou recuperação de senha por e-mail. A administração consulta alunos, matrículas e conclusões; não edita contas de terceiros. O catálogo retorna até cem cursos e a consulta de alunos até quinhentos registros. Uma implantação maior precisa de paginação e rotinas próprias de suporte, retenção e monitoramento.

A entrega é composta por código-fonte, migrações, conteúdo inicial, testes, recursos visuais e documentação. O histórico do Git separa as etapas de construção por assunto. O GitHub disponibiliza o repositório; a aplicação depende de um servidor Node.js e de PostgreSQL para executar. Não foi incluída hospedagem pública do sistema.

### Arquivos de referência

- README.md: instalação, acessos e comandos principais.
- docs/relatorio-operacional.pdf: este relatório para envio da atividade.
- docs/relatorio-operacional.md: versão editável do relatório.
- docs/arquitetura.md: organização do código e modelo de dados.
- docs/api.md: endpoints e formatos de entrada.
- docs/operacao.md: manutenção, backup, implantação e limitações.
- CREDITOS-IMAGENS.md e LICENSE: origens dos recursos e licença do código.

Repositório do projeto: https://github.com/useazyx/vereda-ead

Autores: Arthur Roberto Weege Pontes, Lucas Alves e Felipe Moreira Silva.

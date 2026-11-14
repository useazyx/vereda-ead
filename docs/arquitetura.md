# Arquitetura

A aplicação possui dois projetos. O frontend React apresenta as telas e chama caminhos relativos a `/api`. Durante o desenvolvimento, o Vite encaminha essas chamadas para o Fastify na porta 3333. Em produção, o Fastify também pode servir o frontend compilado, mantendo os dois na mesma origem.

O backend separa entrada HTTP, validação e regras de negócio. Controllers recebem e validam dados com Zod. Services executam matrícula, conclusão, correção e gestão. O Prisma acessa o PostgreSQL. Operações simples de leitura de perfil e relatórios ficam nas rotas.

```text
Navegador
  React + React Router
       |
  /api (cookie de sessão)
       |
  Fastify -> autenticação -> controller -> service
                                            |
                                         Prisma
                                            |
                                       PostgreSQL
```

## Estrutura

| Pasta | Responsabilidade |
| --- | --- |
| backend/src/controllers | Entrada HTTP e validação dos dados |
| backend/src/services | Regras de negócio por domínio |
| backend/src/config | Banco, sessão e controle de acesso |
| backend/prisma | Modelo, migrações e conteúdo inicial |
| backend/scripts | Preparação do banco e criação de administrador |
| backend/tests | Testes de API e instalação |
| frontend/src/pages | Telas do aluno e da administração |
| frontend/src/components | Navegação e componentes compartilhados |
| frontend/src/context | Estado da sessão |
| frontend/src/lib | Cliente HTTP e carregamento de dados |
| frontend/public | Marca e fotografias locais |
| tests | Fluxos completos no navegador |
| docs | Relatório, operação, arquitetura e capturas |

## Modelo de dados

| Entidade | Dados principais | Relações e restrições |
| --- | --- | --- |
| User | Nome, e-mail, hash da senha, papel | E-mail único; possui matrículas |
| Course | Título, descrição, categoria, nível, duração, publicação | Slug único; possui aulas, questões e matrículas |
| Lesson | Título, módulo, posição, conteúdo e vídeo opcional | Curso obrigatório; posição única dentro do curso |
| Question | Enunciado, alternativas, índice correto e explicação | Pertence a um curso; 2 a 6 alternativas |
| Enrollment | Aluno, curso e data | Combinação aluno/curso única |
| Completion | Matrícula, aula e data | Combinação matrícula/aula única |
| Attempt | Matrícula, nota inteira e data | Mantém histórico de tentativas |
| Certificate | Código UUID, nome, curso, duração e emissão | Um por matrícula; preserva dados da emissão |
| SeedState | Identificador da carga inicial e data | Impede recriar cursos de demonstração excluídos |

## Regras e consistência

O cadastro público sempre cria um aluno. O papel enviado pelo cliente é descartado. A sessão usa JWT em cookie `httpOnly`, com validade de oito horas e `sameSite=lax`. Em produção, o cookie também exige HTTPS. O papel é consultado no banco antes de autorizar operações administrativas.

Matrícula e conclusão de aula usam chaves compostas únicas e operações idempotentes. Repetir a solicitação não duplica o registro. O serviço de matrícula e a gestão bloqueiam a mesma linha de curso durante a transação, evitando alterar o currículo enquanto uma matrícula é criada.

A avaliação exige matrícula e todas as aulas concluídas. As respostas são validadas e corrigidas no servidor. A nota inteira é o percentual de acerto arredondado para baixo; a aprovação exige pelo menos 70%. O certificado é criado na mesma transação da tentativa aprovada. Uma trava na matrícula e a restrição de unicidade evitam emitir dois certificados em envios simultâneos.

Cursos com matrículas não podem ter aulas ou questões alteradas, nem ser excluídos. É permitido corrigir seus metadados e retirar o curso do catálogo. Alunos já matriculados continuam com acesso. Para mudar o currículo, a administração cria outra edição do curso.

A consulta pública de certificado devolve apenas código, nome do aluno, título do curso, carga de conteúdo e data. E-mail, senha, respostas e notas não aparecem nessa consulta. A troca de nome no perfil não altera certificados antigos.

## Decisões de interface

A navegação separa descoberta, cursos pessoais e certificados. A sala de aula reúne índice, conteúdo e conclusão em uma tela. Estados de carregamento, falha, lista vazia e acesso negado têm mensagens próprias. O menu se recolhe em telas pequenas, e formulários e cartões se reorganizam sem rolagem horizontal.

As fotografias e fontes ficam no projeto. As aulas iniciais são textuais e não dependem de serviços externos. A gestão aceita, opcionalmente, vídeos incorporados pelo domínio `www.youtube-nocookie.com`.

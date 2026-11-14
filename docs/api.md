# API

Base local: `http://localhost:3333/api`. Corpo JSON quando a rota recebe dados. Sessão enviada automaticamente por cookie. Erros usam `{ "error": "Codigo", "message": "Descrição" }`; erros de validação incluem `details` com o campo e o motivo.

| Método | Caminho | Acesso | Resultado |
| --- | --- | --- | --- |
| GET | /health | Público | Estado da API e conexão com o banco |
| POST | /auth/register | Público | Cria aluno, inicia sessão, retorna `user` (201) |
| POST | /auth/login | Público | Inicia sessão e retorna `user` |
| POST | /auth/logout | Público | Remove cookie da sessão |
| GET | /courses?q=&category= | Público | Lista cursos publicados, até 100 itens |
| GET | /courses/:id | Público | Metadados e índice de aulas, sem conteúdo ou gabarito |
| GET | /certificates/:id | Público | Consulta autenticidade e dados mínimos do certificado |
| GET | /me | Aluno ou admin | Perfil da conta atual |
| PATCH | /me | Aluno ou admin | Atualiza `full_name` |
| GET | /enrollments | Aluno ou admin | Matrículas próprias, progresso e última tentativa |
| POST | /courses/:id/enroll | Aluno ou admin | Matrícula idempotente (201) |
| GET | /courses/:id/learn | Matriculado | Aulas, questões sem gabarito e progresso próprio |
| POST | /courses/:id/lessons/:lesson/complete | Matriculado | Conclusão idempotente da aula |
| POST | /courses/:id/assessment | Matriculado | Nota, explicações e certificado se aprovado |
| GET | /certificates | Aluno ou admin | Certificados próprios |
| GET | /admin/stats | Admin | Totais de alunos, cursos, matrículas e certificados |
| GET | /admin/courses | Admin | Cursos, aulas, questões e contagens |
| POST | /admin/courses | Admin | Cria curso em rascunho (201) |
| PATCH | /admin/courses/:id | Admin | Atualiza metadados e publicação |
| DELETE | /admin/courses/:id | Admin | Exclui curso sem matrículas |
| POST | /admin/courses/:id/lessons | Admin | Adiciona aula (201) |
| PATCH | /admin/courses/:id/lessons/:item | Admin | Edita aula |
| DELETE | /admin/courses/:id/lessons/:item | Admin | Exclui aula |
| POST | /admin/courses/:id/questions | Admin | Adiciona questão (201), máximo de 100 por curso |
| PATCH | /admin/courses/:id/questions/:item | Admin | Edita questão |
| DELETE | /admin/courses/:id/questions/:item | Admin | Exclui questão |
| GET | /admin/students | Admin | Até 500 alunos, com matrículas e conclusões |

## Exemplos de entrada

Cadastro:

```json
{ "full_name": "Nome do estudante", "email": "estudante@example.com", "password": "UmaSenhaDeExemplo123" }
```

Curso:

```json
{
  "title": "Introdução à comunicação",
  "description": "Aprenda a organizar uma apresentação para um público definido.",
  "category": "Desenvolvimento pessoal",
  "level": "Iniciante",
  "instructor": "Equipe Vereda",
  "duration_minutes": 60,
  "image": "/images/study.jpg"
}
```

Aula:

```json
{
  "title": "Conheça seu público",
  "module_title": "01 · Preparação",
  "position": 1,
  "duration_minutes": 20,
  "content": "Defina o objetivo da apresentação e as informações de que o público precisa.",
  "video_url": null
}
```

Questão:

```json
{
  "prompt": "O que deve orientar a escolha do conteúdo?",
  "options": ["O público e o objetivo", "A quantidade de efeitos"],
  "correct_index": 0,
  "explanation": "O conteúdo deve ajudar o público a compreender o objetivo proposto."
}
```

Avaliação:

```json
{ "answers": [{ "question_id": "identificador-real-da-questao", "answer_index": 0 }] }
```

Os índices das respostas começam em zero na API; o editor apresenta a numeração a partir de um. Todas as questões devem ser respondidas exatamente uma vez. Campos extras não são usados para conceder permissões ou alterar IDs.

## Respostas de erro

`400`: entrada inválida, avaliação incompleta, aulas pendentes ou publicação sem conteúdo. `401`: sessão ausente ou credencial inválida. `403`: papel insuficiente, matrícula ausente ou origem não autorizada. `404`: recurso não encontrado. `409`: duplicidade ou tentativa de alterar currículo com matrículas. `429`: limite de solicitações excedido. `500`: falha interna com mensagem genérica.

Cadastro e login aceitam até 15 solicitações por minuto por IP. Avaliações aceitam até 20 envios por minuto. O limite geral é 300 solicitações por minuto. A API valida o cabeçalho `Origin` em operações de escrita feitas por navegadores.

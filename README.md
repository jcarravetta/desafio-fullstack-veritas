# Desafio Fullstack Veritas — Mini Kanban

Aplicação fullstack desenvolvida para o desafio técnico da **Veritas Consultoria Empresarial**, utilizando React no frontend e Go no backend.

## Tecnologias

- React 18
- Vite
- JavaScript
- CSS
- Go 1.22+
- API REST
- JSON
- Drag and Drop nativo do HTML5

## Funcionalidades

- Três colunas fixas:
  - A Fazer
  - Em Progresso
  - Concluídas
- Criar tarefas
- Editar tarefas
- Excluir tarefas
- Mover tarefas entre colunas
- Drag and drop
- Validação de título obrigatório
- Validação de status
- Loading
- Tratamento visual de erros
- Persistência em arquivo JSON
- API RESTful

## Estrutura

```text
desafio-fullstack-veritas/
├── backend/
│   ├── main.go
│   ├── handlers.go
│   ├── models.go
│   ├── store.go
│   ├── go.mod
│   └── tasks.json
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   └── src/
├── docs/
│   ├── user-flow.svg
│   └── data-flow.svg
└── README.md
```

## Como executar

### 1. Backend

Abra um terminal:

```bash
cd backend
go run .
```

A API será iniciada em:

```text
http://localhost:8080
```

Endpoint principal:

```text
http://localhost:8080/tasks
```

### 2. Frontend

Abra outro terminal:

```bash
cd frontend
npm install
npm run dev
```

Acesse:

```text
http://localhost:5173
```

## Endpoints

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/tasks` | Lista tarefas |
| POST | `/tasks` | Cria tarefa |
| PUT | `/tasks/:id` | Atualiza tarefa |
| DELETE | `/tasks/:id` | Exclui tarefa |

### Exemplo de criação

```json
{
  "title": "Criar tela de login",
  "description": "Implementar formulário de autenticação",
  "status": "todo"
}
```

## Decisões técnicas

### Backend

O backend foi implementado em Go utilizando apenas recursos da biblioteca padrão, mantendo a aplicação simples e fácil de executar.

O armazenamento possui uma camada `Store` responsável pelo controle das tarefas. Os dados são mantidos em memória e sincronizados com o arquivo `tasks.json`, permitindo persistência sem necessidade de banco de dados.

### Frontend

O frontend utiliza React com Vite. A aplicação foi dividida conceitualmente entre apresentação, estado e comunicação com a API.

A comunicação HTTP foi centralizada em `src/api.js`, evitando duplicação de código.

Para o drag and drop foi utilizada a API nativa do HTML5, evitando dependências desnecessárias.

## CORS

O backend permite requisições originadas do frontend local:

```text
http://localhost:5173
```

## Validações

- Título obrigatório.
- Status deve ser `todo`, `in_progress` ou `done`.
- IDs precisam ser numéricos e positivos.
- Erros da API são exibidos na interface.

## Documentação

O User Flow está em:

```text
docs/user-flow.svg
```

O Fluxo de Dados está em:

```text
docs/data-flow.svg
```

## Limitações conhecidas

- O armazenamento em JSON não é indicado para aplicações com muitos usuários ou alta concorrência.
- Não existe autenticação.
- Não existe banco de dados.
- A API está configurada para ambiente local.
- Não foram implementados testes automatizados.

## Melhorias futuras

- Implementar PostgreSQL ou MySQL.
- Adicionar autenticação e autorização.
- Criar testes unitários e de integração.
- Dockerizar frontend e backend.
- Adicionar busca e filtros.
- Criar usuários e múltiplos quadros.
- Adicionar ordenação das tarefas.
- Implementar notificações e histórico de alterações.

## Git

Sugestão de commits:

```text
feat: cria estrutura inicial do projeto
feat: implementa API REST de tarefas
feat: adiciona persistência em JSON
feat: cria interface inicial do kanban
feat: implementa CRUD de tarefas
feat: adiciona movimentação entre colunas
feat: adiciona drag and drop
docs: adiciona user flow e data flow
docs: atualiza README
```

## Autor

**Joelmir Carravetta Matthes**

Projeto desenvolvido para o desafio técnico Fullstack da Veritas Consultoria Empresarial.

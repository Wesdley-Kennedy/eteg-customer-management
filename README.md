# Gestão de clientes — ETEG

Aplicação full stack desenvolvida para o teste técnico da ETEG. O sistema permite cadastrar, listar, editar e excluir clientes, com persistência em PostgreSQL e feedback visual para as principais ações.

## Funcionalidades

- Cadastro de nome completo, CPF, e-mail, cor preferida e observações.
- CPF com máscara no navegador, validação dos dígitos verificadores na API e armazenamento somente dos números.
- Bloqueio de cadastro duplicado pelo CPF.
- Cores do arco-íris carregadas do banco, sem lista fixa no frontend.
- Listagem e edição de clientes.
- Confirmação antes da exclusão.
- Mensagens de sucesso e erro.
- Migration e seed idempotente das cores.
- Ambiente completo em Docker.

## Tecnologias

### API

- Node.js 24
- TypeScript
- NestJS 11
- Prisma 7 com adapter PostgreSQL
- PostgreSQL 17
- Jest

### Frontend

- React 19
- TypeScript
- Vite 8
- Tailwind CSS 4
- shadcn/ui com Base UI
- Sonner

## Arquitetura

```text
apps/
├── api/                 API NestJS
│   ├── prisma/          schema, migrations e seed
│   └── src/
│       ├── colors/      consulta das cores disponíveis
│       ├── customers/   regras e endpoints de clientes
│       ├── common/      validações compartilhadas
│       └── prisma/      conexão com o banco
└── web/                 aplicação React
    └── src/
        ├── api/         cliente HTTP
        ├── components/  formulário, tabela, dialogs e UI
        ├── lib/         máscara e normalização do CPF
        └── types/       contratos do frontend
```

O backend é a fonte de verdade das validações. O frontend aplica máscara e validações HTML para melhorar a experiência, mas os dados sempre são validados novamente antes de chegar ao banco.

## Executando com Docker

Requisitos:

- Docker
- Docker Compose

Na raiz do projeto:

```bash
docker compose up --build
```

Depois que os containers estiverem saudáveis:

- Aplicação: http://localhost:5173
- API: http://localhost:3003
- Health check: http://localhost:3003/health
- PostgreSQL: localhost:5432

Na inicialização, a API aplica as migrations pendentes e executa o seed das cores. O seed usa `upsert`, então pode rodar mais de uma vez sem duplicar registros.

Para encerrar:

```bash
docker compose down
```

Para remover também o volume e começar com um banco vazio:

```bash
docker compose down -v
```

## Executando localmente

Requisitos:

- Node.js 24 ou superior
- pnpm 11
- Docker, apenas para o PostgreSQL

### 1. Banco de dados

```bash
docker compose up -d postgres
```

### 2. API

```bash
cd apps/api
cp .env.example .env
pnpm install
pnpm exec prisma generate
pnpm exec prisma migrate deploy
pnpm exec prisma db seed
pnpm run start:dev
```

A API usa a porta `3003` por padrão.

### 3. Frontend

Em outro terminal:

```bash
cd apps/web
cp .env.example .env
pnpm install
pnpm run dev
```

O frontend usa a porta `5173` por padrão.

## Variáveis de ambiente

### API

| Variável       | Descrição                                 | Exemplo                                      |
| -------------- | ----------------------------------------- | -------------------------------------------- |
| `DATABASE_URL` | Conexão PostgreSQL                        | `postgresql://eteg:eteg@localhost:5432/eteg` |
| `PORT`         | Porta da API                              | `3003`                                       |
| `CORS_ORIGIN`  | Origens permitidas, separadas por vírgula | `http://localhost:5173`                      |

### Frontend

| Variável       | Descrição       | Exemplo                 |
| -------------- | --------------- | ----------------------- |
| `VITE_API_URL` | URL base da API | `http://localhost:3003` |

No Docker, o frontend utiliza `/api` e o Nginx encaminha as requisições para o container da API.

## Endpoints

| Método   | Rota             | Descrição                         |
| -------- | ---------------- | --------------------------------- |
| `GET`    | `/health`        | Verifica se a API está disponível |
| `GET`    | `/colors`        | Lista cores ativas                |
| `POST`   | `/customers`     | Cadastra um cliente               |
| `GET`    | `/customers`     | Lista clientes                    |
| `GET`    | `/customers/:id` | Busca um cliente                  |
| `PATCH`  | `/customers/:id` | Atualiza um cliente               |
| `DELETE` | `/customers/:id` | Exclui um cliente                 |

Exemplo de cadastro:

```json
{
  "fullName": "John Doe",
  "cpf": "529.982.247-25",
  "email": "john@example.com",
  "colorId": "UUID_DA_COR",
  "observations": "Cliente prefere contato por e-mail"
}
```

A API aceita CPF com ou sem máscara e persiste apenas `52998224725`.

## Testes e build

Na raiz do projeto, depois de instalar as dependências de cada aplicação:

```bash
pnpm run test
pnpm run test:e2e
pnpm run build
```

Também é possível executar diretamente:

```bash
cd apps/api
pnpm run test
pnpm run test:e2e

cd ../web
pnpm run build
pnpm run lint
```

Os testes unitários cobrem a validação de CPF e as principais regras do `CustomersService`, como duplicidade, cores indisponíveis, atualização e cliente inexistente. O teste E2E cobre o health check da aplicação.

## Decisões técnicas

- **CPF como chave de negócio:** o campo possui índice único no banco e também é verificado pelo service para retornar uma mensagem compreensível.
- **Validação sem biblioteca de CPF:** a regra foi mantida em uma função pequena e coberta por testes.
- **Cores persistidas:** as opções podem mudar no futuro sem exigir uma nova versão do frontend.
- **PrismaModule global:** mantém uma única forma de acessar o banco nos módulos da API.
- **Componentes separados:** `App.tsx` coordena estado e chamadas HTTP; formulário, tabela e edição ficam isolados.
- **Proxy no Docker:** o navegador acessa frontend e API pela mesma origem, simplificando o deploy.

## Limites do escopo

Autenticação e autorização não foram adicionadas porque não fazem parte do caso de uso proposto. Em um ambiente público, a listagem e a alteração de clientes devem ficar atrás de autenticação devido aos dados pessoais exibidos.

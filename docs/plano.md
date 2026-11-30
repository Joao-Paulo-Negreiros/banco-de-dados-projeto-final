# Plano de implementação: API Lanchonete

Contexto: trabalho de Banco de Dados. API REST em Java 21 + Spring Boot,
PostgreSQL 16, tudo rodando em Docker. **Sem JPA/Hibernate/Spring Data**:
todo acesso a dados com Spring JDBC (`JdbcClient`) e SQL escrito à mão.

Modelo de dados (fonte da verdade): `docs/modelo.dbml`.
Regras permanentes (stack, Git, proibições): `AGENTS.md`.

## Como executar este plano

- Uma fase por vez. Ao final de cada fase: commit, resumo, e **esperar confirmação**.
- Branch por fase (`feat/fase-N-nome`), commits pequenos em Conventional Commits,
  merge em `main` com `--no-ff` após confirmação, depois apagar a branch.
- Antes de cada commit: `git status` e conferir que não entram `target/`, `.env`, arquivos de IDE.
- Ao fim de cada fase: `git log --oneline --graph -n 15`.
- Sem push, sem `--force`, sem reescrever histórico.
- Não adicionar dependências além de: Spring Web, Spring JDBC, PostgreSQL Driver,
  Validation, Lombok.

## Mapeamento com a avaliação

| Item da avaliação | Pontos | Onde é atendido |
|---|---|---|
| Diagrama conceitual | 1,5 | `docs/` (feito manualmente, brModelo) |
| Diagrama lógico | 1,5 | `docs/` (feito manualmente, pgAdmin/DBeaver/dbdiagram.io) |
| SQL DDL + DML | 2 | Fase 1: `sql/01_ddl.sql`, `sql/02_dml.sql` |
| 3 relatórios (1 com JOIN) | 2 | Fase 1: `sql/03_relatorios.sql`, Fase 4: endpoints |
| CRUD em linguagem + SQL | até 3 | Fase 3: API REST (front web virá em etapa posterior) |

---

## Fase 0: Repositório

Branch: `chore/fase-0-repo` (ou direto em `main` no primeiro commit).

- [ ] `git init` (se ainda não houver repositório)
- [ ] `.gitignore` com: `target/`, `.env`, `.idea/`, `.vscode/`, `*.iml`, `*.log`, `HELP.md`
- [ ] Pasta `docs/` com `modelo.dbml` e `plano.md` (e `.gitkeep` se vazia)
- [ ] Commit: `chore: estrutura inicial do projeto Spring`
- [ ] Conferir `pom.xml`: se houver `spring-boot-starter-data-jpa`, remover e
      commitar à parte (`chore: remove Spring Data JPA`)
- [ ] Conferir que as dependências são exatamente as listadas acima
- [ ] Commit da configuração do opencode (`chore: configura opencode`)

## Fase 1: Banco de dados (SQL)

Branch: `feat/fase-1-sql`. Pasta `sql/`.

### `01_ddl.sql`
- [ ] `CREATE TYPE` para `status_pedido`, `status_entrega`, `forma_pagamento`
- [ ] `DROP TABLE IF EXISTS ... CASCADE` na ordem inversa das dependências
- [ ] `CREATE TABLE` das 9 tabelas: clientes, enderecos, entregadores, categorias,
      cardapio, pedidos, itens_pedido, entregas, pagamentos
- [ ] PKs `GENERATED ALWAYS AS IDENTITY`
- [ ] FKs explícitas e nomeadas
- [ ] `NOT NULL`, `UNIQUE` e `CHECK` onde fizer sentido
      (`preco >= 0`, `quantidade > 0`, `valor >= 0`)
- [ ] `ON DELETE CASCADE`: `enderecos -> clientes`, `itens_pedido -> pedidos`
- [ ] `ON DELETE RESTRICT`: `pedidos -> clientes`, `itens_pedido -> cardapio`
- [ ] Ao menos um `ALTER TABLE` (ex.: `ADD COLUMN email` em `clientes`)
- [ ] Ao menos um `CREATE INDEX` (ex.: `pedidos(cliente_id)`)
- [ ] Commit: `feat(sql): cria DDL das tabelas e enums`

### `02_dml.sql`
- [ ] 5 clientes, cada um com endereço(s)
- [ ] 3 categorias, 10 itens de cardápio
- [ ] 3 entregadores
- [ ] 8 pedidos com itens, entregas e pagamentos coerentes
      (`valor_total` bate com a soma dos itens; status variados)
- [ ] Exemplos comentados de `UPDATE` (ex.: mudar status do pedido) e `DELETE`
- [ ] Commit: `feat(sql): adiciona dados de teste (DML)`

### `03_relatorios.sql`
- [ ] (a) `WHERE` + `LIKE` em `cardapio` (disponível, preço mínimo, termo no nome)
- [ ] (b) `COUNT`/`MIN`/`MAX`/`SUM` com `GROUP BY` por status de pedido
- [ ] (c) `JOIN` entre pedidos, clientes, enderecos, entregas, entregadores e pagamentos
- [ ] Consultas com parâmetros nomeados (`:termo`, `:precoMin`) documentados em comentário
- [ ] Commit: `feat(sql): adiciona consultas de relatório`

### Validação
- [ ] Os scripts rodam do zero em um Postgres limpo, sem erro

## Fase 2: Docker

Branch: `feat/fase-2-docker`.

- [ ] `Dockerfile` multi-stage (build: Maven + JDK 21; runtime: JRE 21 slim)
- [ ] `.dockerignore` (`target/`, `.git/`, `.env`)
- [ ] `docker-compose.yml`:
  - [ ] `db`: `postgres:16`, volume nomeado, healthcheck com `pg_isready`,
        `sql/01_ddl.sql` e `sql/02_dml.sql` montados em `/docker-entrypoint-initdb.d`
        (o `03_relatorios.sql` **não** é montado)
  - [ ] `api`: build local, `depends_on` com `condition: service_healthy`, porta 8080
- [ ] `.env` e `.env.example` (`DB_URL`, `DB_USER`, `DB_PASSWORD`, etc.)
- [ ] `application.properties` lendo as variáveis (`spring.datasource.url=${DB_URL}`)
- [ ] Validar com `docker compose up --build`: banco sobe com os dados de teste
- [ ] Commits: `build: adiciona Dockerfile e .dockerignore`;
      `build: adiciona docker-compose e variáveis de ambiente`

## Fase 3: API (CRUD em camadas)

Branch: `feat/fase-3-api`.

Estrutura em `br.edu.lanchonete`: `model`, `repository` (JdbcClient + SQL em string),
`controller` (`@RestController`), `dto` quando necessário, `exception` (handler global).

### Categorias (necessário para popular o cardápio)
- [ ] `GET /api/categorias`, `GET /api/categorias/{id}`
- [ ] `POST`, `PUT /{id}`, `DELETE /{id}`
- [ ] Commit: `feat(categorias): adiciona CRUD de categorias`

### Cardápio
- [ ] `GET /api/cardapio` com JOIN em `categorias` (traz o nome da categoria)
- [ ] Filtros opcionais: `?categoriaId=` e `?disponivel=`
- [ ] `GET /api/cardapio/{id}`, `POST`, `PUT /{id}`, `DELETE /{id}`
- [ ] `POST` retorna `201` + header `Location`; `DELETE` retorna `204`
- [ ] Commit: `feat(cardapio): adiciona CRUD do cardápio`

### Validação e erros
- [ ] Bean Validation nos DTOs de entrada
- [ ] `@RestControllerAdvice` com respostas de erro padronizadas em JSON:
  - [ ] `404`: registro não encontrado
  - [ ] `400`: erro de validação
  - [ ] `409`: `DataIntegrityViolationException` (ex.: excluir item já presente em
        `itens_pedido`, mensagem sugerindo marcar `disponivel=false`)
- [ ] Commit: `feat(api): adiciona tratamento global de erros`

## Fase 4: Endpoints de relatório

Branch: `feat/fase-4-relatorios`.

- [ ] `GET /api/relatorios/itens?termo=&precoMin=` (consulta a)
- [ ] `GET /api/relatorios/pedidos-por-status` (consulta b)
- [ ] `GET /api/relatorios/pedidos-detalhados` (consulta c, com JOIN)
- [ ] Usar exatamente o SQL de `03_relatorios.sql`, com parâmetros nomeados
- [ ] Commit: `feat(relatorios): adiciona endpoints de relatório`

## Fase 5: Entrega

Branch: `docs/fase-5-entrega`.

- [ ] `README.md`: como subir (`docker compose up --build`), portas, exemplos de `curl`
      para cada endpoint, acesso ao banco (`docker exec ... psql`), seção
      "Fluxo de trabalho Git"
- [ ] `requests.http` (ou coleção Postman/Bruno) com todas as chamadas
- [ ] Adicionar os diagramas finais em `docs/` (conceitual e lógico, `.png` + fonte)
- [ ] Merge em `main` e tag: `git tag -a v1.0.0 -m "Entrega do trabalho"`
- [ ] Commits: `docs: adiciona README`; `docs: adiciona requests.http`

---

## Pendências fora do opencode (manuais)

- [ ] **Diagrama conceitual** (brModelo). Entidades: Cliente, Endereço, Pedido,
      Item do Cardápio, Categoria, Entregador, Entrega, Pagamento. Relacionamento
      N:M Pedido x Item com atributos `quantidade` e `preco_unitario`.
- [ ] **Diagrama lógico**: gerar o ERD a partir do Postgres já criado (pgAdmin,
      DBeaver) ou importar `docs/modelo.dbml` no dbdiagram.io.
- [ ] Commit: `docs: adiciona diagramas conceitual e lógico`
- [ ] Front-end web (etapa futura, fora do escopo deste plano).
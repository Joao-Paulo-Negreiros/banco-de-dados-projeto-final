# API Lanchonete

API REST para o trabalho final de Banco de Dados. Java 21, Spring Boot,
PostgreSQL 16 e Docker. Todo acesso a dados é feito com `JdbcClient` e SQL
escrito à mão — **sem JPA, Hibernate ou Spring Data**.

## Stack

- Java 21 / Spring Boot 3.3.5
- Spring Web, Spring JDBC, PostgreSQL Driver, Bean Validation, Lombok
- PostgreSQL 16
- Docker e Docker Compose

## Pré-requisitos

- Docker com o plugin `docker compose`
- Opcional: JDK 21 e Maven para compilar fora do Docker

## Como subir

```bash
cp .env.example .env
docker compose up --build
```

Depois que tudo subir, abra **http://localhost:5173** para usar o painel web
(front-end). A API continua em http://localhost:8080.

O banco é inicializado automaticamente com `sql/01_ddl.sql` e `sql/02_dml.sql`
na primeira vez em que o volume é criado. O script `sql/03_relatorios.sql`
**não** é executado na inicialização; suas consultas estão disponíveis nos
endpoints de relatório.

Para parar:

```bash
docker compose down
```

Para recriar tudo do zero, apagando os dados:

```bash
docker compose down -v
docker compose up --build
```

## Portas e variáveis

| Serviço | Porta no host | Descrição |
|---|---:|---|
| `web` | 5173 | Front-end (painel da lanchonete) |
| `api` | 8080 | API REST |
| `db` | 5432 | PostgreSQL 16 |

| Variável | Exemplo | Uso |
|---|---|---|
| `DB_NAME` | `lanchonete` | Nome do banco criado |
| `DB_USER` | `lanchonete` | Usuário do banco |
| `DB_PASSWORD` | `senha` | Senha do banco |
| `DB_PORT` | `5432` | Porta publicada do Postgres |
| `DB_URL` | `jdbc:postgresql://db:5432/lanchonete` | URL usada pela API |

## Front-end

Painel web em HTML, CSS e JavaScript puro (sem framework e sem build), na pasta
`frontend/`. Ele consome a API REST e tem três telas:

- **Cardápio**: CRUD completo da tabela `cardapio` (cadastrar, listar com
  filtros, editar e excluir). Se o prato já está em algum pedido, o banco
  bloqueia a exclusão e o painel oferece marcar o prato como indisponível.
- **Categorias**: CRUD da tabela `categorias`.
- **Relatórios**: busca por nome e preço (`WHERE` + `ILIKE`), pedidos por
  status (`COUNT`, `MIN`, `MAX`, `SUM`, `GROUP BY`), pedidos detalhados
  (`JOIN` de 6 tabelas) e os 9 relatórios administrativos.

O quadro **SQL executado**, no rodapé, mostra o comando que o backend envia ao
PostgreSQL em cada operação, com os valores preenchidos.

Rodar só o front, sem Docker (com a API já no ar):

```bash
cd frontend
python3 -m http.server 5173
```

O endereço da API fica em `frontend/js/config.js`. A porta 5173 já está
liberada no CORS da API.

## Endpoints

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/api/categorias` | Lista categorias |
| `GET` | `/api/categorias/{id}` | Busca uma categoria |
| `POST` | `/api/categorias` | Cria categoria (`201` + `Location`) |
| `PUT` | `/api/categorias/{id}` | Atualiza categoria |
| `DELETE` | `/api/categorias/{id}` | Exclui categoria (`204`) |
| `GET` | `/api/cardapio` | Lista o cardápio com o nome da categoria |
| `GET` | `/api/cardapio?categoriaId=&disponivel=` | Lista com filtros opcionais |
| `GET` | `/api/cardapio/{id}` | Busca um item |
| `POST` | `/api/cardapio` | Cria item (`201` + `Location`) |
| `PUT` | `/api/cardapio/{id}` | Atualiza item |
| `DELETE` | `/api/cardapio/{id}` | Exclui item (`204`) |
| `GET` | `/api/relatorios/itens?termo=&precoMin=` | Itens disponíveis por nome e preço |
| `GET` | `/api/relatorios/pedidos-por-status` | Agregados por status de pedido |
| `GET` | `/api/relatorios/pedidos-detalhados` | Pedidos com cliente, entrega e pagamento |

## Exemplos de curl

### Categorias

```bash
curl -i http://localhost:8080/api/categorias

curl -i http://localhost:8080/api/categorias/1

curl -i -X POST http://localhost:8080/api/categorias \
  -H 'Content-Type: application/json' \
  -d '{"nome":"Sobremesas"}'

curl -i -X PUT http://localhost:8080/api/categorias/1 \
  -H 'Content-Type: application/json' \
  -d '{"nome":"Lanches e Sanduiches"}'

curl -i -X DELETE http://localhost:8080/api/categorias/1
```

### Cardápio

```bash
curl -i http://localhost:8080/api/cardapio

curl -i 'http://localhost:8080/api/cardapio?categoriaId=1'

curl -i 'http://localhost:8080/api/cardapio?disponivel=true'

curl -i 'http://localhost:8080/api/cardapio?categoriaId=1&disponivel=true'

curl -i http://localhost:8080/api/cardapio/1

curl -i -X POST http://localhost:8080/api/cardapio \
  -H 'Content-Type: application/json' \
  -d '{"categoriaId":1,"nomePrato":"Sanduiche de Frango","descricao":"Frango grelhado","preco":19.90,"disponivel":true}'

curl -i -X PUT http://localhost:8080/api/cardapio/1 \
  -H 'Content-Type: application/json' \
  -d '{"categoriaId":2,"nomePrato":"Pizza Quatro Queijos","descricao":"Molho e queijos","preco":48.00,"disponivel":true}'

curl -i -X DELETE http://localhost:8080/api/cardapio/1
```

### Relatórios

```bash
curl -i 'http://localhost:8080/api/relatorios/itens?termo=hamburger&precoMin=0'

curl -i 'http://localhost:8080/api/relatorios/itens?termo=&precoMin=30'

curl -i http://localhost:8080/api/relatorios/pedidos-por-status

curl -i http://localhost:8080/api/relatorios/pedidos-detalhados
```

O parâmetro `termo` do relatório de itens aceita texto simples (a API envolve
em `%...%`) ou um padrão `ILIKE` completo, como `%hamburger%`.

Também há uma coleção pronta para o IntelliJ HTTP Client em `requests.http`.

## Erros padronizados

Respostas de erro usam o formato:

```json
{
  "timestamp": "2026-11-30T01:11:58.646Z",
  "status": 404,
  "error": "Not Found",
  "message": "Categoria 9999 não encontrada",
  "path": "/api/categorias/9999",
  "campos": null
}
```

- `404`: registro não encontrado.
- `400`: erro de validação; `campos` traz o motivo por atributo.
- `409`: violação de integridade. Ao tentar excluir um item presente em
  `itens_pedido`, a mensagem sugere marcar `disponivel = false`.

## Acesso ao banco

```bash
docker compose exec db psql -U lanchonete -d lanchonete
```

Dentro do `psql`:

```sql
\dt
SELECT count(*) FROM clientes;
SELECT codigo_pedido, valor_total FROM pedidos ORDER BY codigo_pedido;
```

Para reaplicar os scripts do zero (isso apaga os dados atuais):

```bash
docker compose exec -T db psql -U lanchonete -d lanchonete < sql/01_ddl.sql
docker compose exec -T db psql -U lanchonete -d lanchonete < sql/02_dml.sql
```

## Estrutura do projeto

```text
frontend/        painel web (index.html, css/, js/, fonts/)
docs/            modelo.dbml (fonte da verdade) e plano.md
sql/             01_ddl.sql, 02_dml.sql, 03_relatorios.sql
src/main/java/br/edu/lanchonete/
  controller/    endpoints REST
  dto/           requisições e respostas de relatório
  exception/     handler global de erros
  model/         registros mapeados do banco
  repository/    JdbcClient + SQL nomeado
  service/       regras de negócio (controller → service → repository)
Dockerfile       build multi-stage (Maven/JDK 21 → JRE 21)
docker-compose.yml   api + postgres:16
requests.http    coleção de chamadas
```

## Diagramas

- `docs/der_conceitual.png`: DER conceitual na notação de Heuser (a mesma do
  brModelo), com entidades, relacionamentos, atributos e cardinalidades.
- `docs/diagrama_logico.png`: modelo lógico com as 9 tabelas, colunas, tipos,
  chaves primárias e estrangeiras, NOT NULL e UNIQUE, igual ao
  `sql/01_ddl.sql`.
- `docs/modelo.dbml`: o modelo em DBML, que pode ser importado no
  dbdiagram.io.

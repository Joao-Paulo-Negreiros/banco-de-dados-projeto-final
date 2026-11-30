# Contrato da API — Lanchonete

Documento para integração do front-end. Versão: `v1.1.0`.

## Geral

- Base URL: `http://localhost:8080`
- Sem autenticação (não há token nem login).
- `POST` e `PUT` exigem `Content-Type: application/json`.
- Todas as respostas são JSON, exceto `204`, que não tem corpo.
- Listas sem paginação: a API devolve todos os registros; quando não há dados, devolve `[]`.
- Decimais vêm como número JSON (`25.9`, `537.0`).
- Datas: `yyyy-MM-dd` (`2026-11-01`).
- Date-times: ISO-8601 sem fuso (`2026-11-29T22:06:11.622696`).
- Durações: ISO-8601 (`PT1H`, `PT3H50M46.303406S`).
- Campos que não existem no banco voltam `null`.

CORS habilitado para as origens em `CORS_ALLOWED_ORIGINS` (padrão: `http://localhost:5173` e `http://localhost:3000`). Se o front usar outra porta, ajuste essa variável no `.env` e reinicie a API.

## Modelos de resposta

### Categoria

| Campo | Tipo | Nulo? |
|---|---|---|
| `id` | inteiro | não |
| `nome` | texto | não |

### CardapioItem

| Campo | Tipo | Nulo? |
|---|---|---|
| `codigoItem` | inteiro | não |
| `categoriaId` | inteiro | não |
| `nomePrato` | texto | não |
| `descricao` | texto | sim |
| `preco` | número | não |
| `disponivel` | booleano | não |
| `categoriaNome` | texto | não |

### ItemRelatorio

| Campo | Tipo | Nulo? |
|---|---|---|
| `codigoItem` | inteiro | não |
| `nomePrato` | texto | não |
| `preco` | número | não |

### PedidoStatusRelatorio

| Campo | Tipo | Nulo? |
|---|---|---|
| `status` | texto | não |
| `totalPedidos` | inteiro | não |
| `menorValor` | número | não |
| `maiorValor` | número | não |
| `totalFaturado` | número | não |

Valores possíveis de `status`: `aberto`, `em_preparo`, `saiu_para_entrega`, `finalizado`, `cancelado`.

### PedidoDetalhado

| Campo | Tipo | Nulo? |
|---|---|---|
| `codigoPedido` | inteiro | não |
| `data` | date-time | não |
| `statusPedido` | texto | não |
| `valorTotal` | número | não |
| `cliente` | texto | não |
| `cep` | texto | sim |
| `rua` | texto | sim |
| `numero` | texto | sim |
| `bairro` | texto | sim |
| `cidade` | texto | sim |
| `statusEntrega` | texto | sim |
| `dataSaida` | date-time | sim |
| `dataEntrega` | date-time | sim |
| `entregador` | texto | sim |
| `formaPagamento` | texto | sim |
| `valorPago` | número | sim |

Valores possíveis de `statusEntrega`: `pendente`, `em_transito`, `entregue`.
Valores possíveis de `formaPagamento`: `dinheiro`, `pix`, `credito`, `debito`.

### Administrativos

| Modelo | Campos |
|---|---|
| `FaturamentoMensal` | `mes` (date), `pedidos` (inteiro), `faturado` (número) |
| `PratoVendido` | `nomePrato` (texto), `unidades` (inteiro), `receita` (número) |
| `PratoNaoPedido` | `codigoItem` (inteiro), `nomePrato` (texto), `preco` (número) |
| `ClienteConsumo` | `nome` (texto), `pedidos` (inteiro), `totalGasto` (número) |
| `PedidoParado` | `codigoPedido` (inteiro), `status` (texto), `data` (date-time), `paradoA` (duração) |
| `TempoEntrega` | `concluidas` (inteiro), `tempoMedio` (duração ou `null`), `maisLenta` (duração ou `null`) |
| `EntregadorResumo` | `nome` (texto), `entregas` (inteiro), `entregues` (inteiro) |
| `FormaPagamentoResumo` | `forma` (texto), `pagamentos` (inteiro), `total` (número) |
| `ClienteSemEndereco` | `codigoCliente` (inteiro), `nome` (texto), `telefone` (texto ou `null`) |

Todos os campos acima são não nulos, exceto onde indicado.

## Modelos de requisição

### CategoriaInput

```json
{ "nome": "Sobremesas" }
```

| Campo | Tipo | Regra |
|---|---|---|
| `nome` | texto | obrigatório, não vazio, máx. 50 caracteres, único |

### CardapioInput

```json
{
  "categoriaId": 1,
  "nomePrato": "Sanduiche de Frango",
  "descricao": "Frango grelhado",
  "preco": 19.90,
  "disponivel": true
}
```

| Campo | Tipo | Regra |
|---|---|---|
| `categoriaId` | inteiro | obrigatório, positivo, categoria precisa existir |
| `nomePrato` | texto | obrigatório, máx. 100 caracteres |
| `descricao` | texto | opcional, máx. 255 caracteres |
| `preco` | número | obrigatório, `>= 0` |
| `disponivel` | booleano | obrigatório |

## Erros

Existem dois formatos de erro. O front precisa tratar os dois.

### Formato da API

Usado em `404`, `409` e `400` de validação de corpo ou de parâmetro com valor fora da regra (ex.: `horas=0`).

| Campo | Tipo | Nulo? |
|---|---|---|
| `timestamp` | date-time | não |
| `status` | inteiro | não |
| `error` | texto | não |
| `message` | texto | não |
| `path` | texto | não |
| `campos` | objeto | sim |

`campos` é um mapa `campo → mensagem` quando o erro é de validação; nos demais é `null`.

### Formato do Spring

Usado quando a requisição não pode ser interpretada: `id=abc`, `categoriaId=abc`, `precoMin=abc`, `disponivel=abc` ou JSON quebrado.

| Campo | Tipo | Nulo? |
|---|---|---|
| `timestamp` | date-time | não |
| `status` | inteiro | não |
| `error` | texto | não |
| `path` | texto | não |

Aqui não vem `message` nem `campos`. O front deve mostrar uma mensagem genérica.

## Endpoints

### Categorias

| Método | Rota | Descrição | Sucesso |
|---|---|---|---|
| `GET` | `/api/categorias` | Lista todas, ordenadas por `id` | `200` — `Categoria[]` |
| `GET` | `/api/categorias/{id}` | Busca por código | `200` — `Categoria` / `404` |
| `POST` | `/api/categorias` | Cria categoria | `201` — `Categoria` + header `Location` |
| `PUT` | `/api/categorias/{id}` | Altera o nome | `200` — `Categoria` / `404` |
| `DELETE` | `/api/categorias/{id}` | Exclui categoria | `204` / `404` / `409` |

Exemplo de listagem:

```json
[{"id":1,"nome":"Lanches"},{"id":2,"nome":"Pizzas"}]
```

`Location` do POST: `/api/categorias/4`.

Regras: excluir categoria que ainda tem itens no cardápio retorna `409`. Criar ou alterar com um nome que já existe retorna `409`. `POST` e `PUT` usam o mesmo corpo (`CategoriaInput`).

### Cardápio

| Método | Rota | Descrição | Sucesso |
|---|---|---|---|
| `GET` | `/api/cardapio` | Lista pratos com o nome da categoria | `200` — `CardapioItem[]` |
| `GET` | `/api/cardapio?categoriaId=1&disponivel=true` | Filtros opcionais, isolados ou combinados | `200` — `CardapioItem[]` |
| `GET` | `/api/cardapio/{id}` | Busca por código | `200` — `CardapioItem` / `404` |
| `POST` | `/api/cardapio` | Cria prato | `201` — `CardapioItem` + `Location` |
| `PUT` | `/api/cardapio/{id}` | Atualiza prato | `200` — `CardapioItem` / `404` |
| `DELETE` | `/api/cardapio/{id}` | Exclui prato | `204` / `404` / `409` |

Filtros: `categoriaId` inteiro; `disponivel` booleano (`true`/`false`).

Exemplo de item:

```json
{
  "codigoItem": 1,
  "categoriaId": 1,
  "nomePrato": "Hamburger Classico",
  "descricao": "Pao, carne, queijo e salada",
  "preco": 25.9,
  "disponivel": true,
  "categoriaNome": "Lanches"
}
```

Regras: excluir prato presente em `itens_pedido` retorna `409` com mensagem sugerindo enviar `disponivel: false` via `PUT`. Não pode haver dois pratos com o mesmo nome na mesma categoria; se houver, `POST` e `PUT` retornam `409`. `POST` e `PUT` usam o mesmo corpo (`CardapioInput`).

### Relatórios

| Método | Rota | Parâmetros | Retorno |
|---|---|---|---|
| `GET` | `/api/relatorios/itens` | `termo` (texto, padrão `""`), `precoMin` (número, padrão `0`) | `200` — `ItemRelatorio[]` |
| `GET` | `/api/relatorios/pedidos-por-status` | nenhum | `200` — `PedidoStatusRelatorio[]` |
| `GET` | `/api/relatorios/pedidos-detalhados` | nenhum | `200` — `PedidoDetalhado[]` |

`termo` é buscado sem diferenciar maiúsculas/minúsculas e corresponde a qualquer parte do nome (`hamburger` encontra `Hamburger Classico`). Se o termo contiver `%`, ele é usado como padrão completo.

Exemplo de `pedidos-por-status`:

```json
[{"status":"aberto","totalPedidos":1,"menorValor":53.5,"maiorValor":53.5,"totalFaturado":53.5}]
```

### Relatórios administrativos

Prefixo comum: `/api/relatorios/administrativos`. Todos retornam `200` com lista.

| Rota | Retorno | Observação |
|---|---|---|
| `/faturamento-mensal` | `FaturamentoMensal[]` | Pedidos cancelados fora do cálculo |
| `/pratos-mais-vendidos` | `PratoVendido[]` | Ordenado por unidades, decrescente |
| `/pratos-nunca-pedidos` | `PratoNaoPedido[]` | Pode vir `[]` |
| `/clientes-consumo` | `ClienteConsumo[]` | Ordenado por gasto, decrescente |
| `/pedidos-parados?horas=1` | `PedidoParado[]` | `horas` inteiro, padrão `1`, mínimo `1` |
| `/tempo-medio-entrega` | `TempoEntrega[]` | Uma linha; durações `null` se não houver entregas concluídas |
| `/entregadores` | `EntregadorResumo[]` | Inclui entregadores sem entrega |
| `/formas-pagamento` | `FormaPagamentoResumo[]` | Ordenado por quantidade, decrescente |
| `/clientes-sem-endereco` | `ClienteSemEndereco[]` | Pode vir `[]` |

Exemplos:

```json
[{"mes":"2026-11-01","pedidos":7,"faturado":537.0}]
[{"nomePrato":"Batata Frita","unidades":6,"receita":89.4}]
[{"codigoPedido":2,"status":"em_preparo","data":"2026-11-29T23:06:11.622696","paradoA":"PT3H50M46.303406S"}]
[{"concluidas":3,"tempoMedio":"PT1H","maisLenta":"PT1H"}]
```

`horas=0` retorna `400` com `campos: {"pedidosParados.horas": "horas deve ser maior que zero"}`.

## Exemplos de erro

`404`:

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

`400` (corpo inválido):

```json
{
  "timestamp": "2026-11-30T01:11:58.747Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Erro de validação",
  "path": "/api/categorias",
  "campos": { "nome": "nome é obrigatório" }
}
```

`400` (parâmetro ou JSON inválido — formato do Spring):

```json
{
  "timestamp": "2026-11-30T03:13:19.503+00:00",
  "status": 400,
  "error": "Bad Request",
  "path": "/api/categorias/abc"
}
```

`409` (nome duplicado):

```json
{
  "timestamp": "2026-11-30T03:13:29.836650979Z",
  "status": 409,
  "error": "Conflict",
  "message": "Conflito de integridade de dados.",
  "path": "/api/categorias",
  "campos": null
}
```

`409` (prato usado em pedido):

```json
{
  "timestamp": "2026-11-30T01:11:58.799Z",
  "status": 409,
  "error": "Conflict",
  "message": "Não é possível excluir este item do cardápio porque ele está em itens_pedido. Marque disponivel=false em vez de excluí-lo.",
  "path": "/api/cardapio/1",
  "campos": null
}
```

## Resumo para o front

- Nem todo `400` traz `campos`: se não houver `message`, mostrar mensagem genérica.
- Tratar `campos` do erro `400` para mostrar mensagem por input.
- `409` de nome duplicado usa a mensagem genérica; `409` de exclusão explica o motivo.
- Usar o header `Location` do `POST` para navegar ao registro criado.
- Não assumir que alguma lista tem itens: todas podem vir `[]`.
- Durações vêm em formato ISO (`PT1H`); converter para texto legível na tela.
- Sem paginação e sem autenticação nesta versão.

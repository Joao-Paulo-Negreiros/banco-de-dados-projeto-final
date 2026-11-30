# O que dá para consultar na API

A API fica em `http://localhost:8080`. Você usa o navegador ou o `curl` para fazer as perguntas e ela devolve os dados do banco em JSON.

## Categorias

- **Listar todas** — `GET /api/categorias`. Traz todas as categorias cadastradas, em ordem de código. Hoje são 3: Lanches, Pizzas e Bebidas e Sobremesas.

- **Buscar uma** — `GET /api/categorias/1`. Traz o nome da categoria daquele código. Se o código não existir, responde `404` (não encontrado).

- **Criar** — `POST /api/categorias`. Você manda só o nome. Ela cria, devolve a categoria com o código novo e responde `201`. O nome não pode ficar vazio nem repetir outro já existente.

- **Alterar o nome** — `PUT /api/categorias/1`. Você manda o nome novo. Se o código não existir, responde `404`.

- **Excluir** — `DELETE /api/categorias/1`. Apaga a categoria e responde `204` (sem conteúdo). Se ainda existir prato do cardápio usando essa categoria, ela não apaga e responde `409`.

## Cardápio

- **Listar tudo** — `GET /api/cardapio`. Traz todos os pratos, cada um com o nome da sua categoria.

- **Filtrar** — `GET /api/cardapio?categoriaId=1&disponivel=true`. Você pode usar só um filtro ou os dois. `categoriaId` escolhe a categoria; `disponivel=true` traz só os que estão sendo vendidos, `false` traz só os indisponíveis. Sem filtro, traz todos.

- **Buscar um prato** — `GET /api/cardapio/1`. Traz os dados daquele prato, incluindo a categoria. Se não existir, responde `404`.

- **Criar prato** — `POST /api/cardapio`. Você informa a categoria, o nome, uma descrição, o preço e se está disponível. A categoria precisa existir e o preço não pode ser negativo. Devolve o prato criado com o código novo e responde `201`.

- **Alterar prato** — `PUT /api/cardapio/1`. Você manda os mesmos dados do cadastro. Se o código não existir, responde `404`.

- **Excluir prato** — `DELETE /api/cardapio/1`. Responde `204` quando apaga. Se o prato já aparece em algum pedido, a API não deixa apagar e responde `409`, sugerindo marcar `disponivel` como `false` em vez de excluir.

## Relatórios

- **Pratos por nome e preço** — `GET /api/relatorios/itens?termo=hamburger&precoMin=0`. Traz só os pratos disponíveis cujo nome contém o texto digitado, com preço a partir do valor informado. Não importa maiúscula ou minúscula: `hamburger` encontra `Hamburger Classico`. Se você deixar o `termo` vazio, traz todos os disponíveis acima do preço mínimo. O padrão do preço é `0`.

- **Pedidos por status** — `GET /api/relatorios/pedidos-por-status`. Agrupa os pedidos por situação (aberto, em preparo, saiu para entrega, finalizado, cancelado). Para cada situação mostra quantos pedidos existem, o menor valor, o maior valor e o total faturado.

- **Pedidos detalhados** — `GET /api/relatorios/pedidos-detalhados`. Traz um registro por pedido, já com o nome do cliente, o endereço, o status da entrega, a data de saída, a data de entrega, o nome do entregador, a forma de pagamento e o valor pago. Se algum pedido ainda não tem entrega ou pagamento, ele continua aparecendo e esses campos vêm vazios (`null`).

## Quando dá erro

- `400`: você mandou um dado inválido, como nome vazio ou preço negativo. A resposta diz qual campo está errado.
- `404`: o código que você pediu não existe.
- `409`: você tentou apagar algo que ainda está sendo usado por outro cadastro.

## O que a API não mostra

Não tem endpoint para consultar clientes, endereços, entregadores, entregas, itens de um pedido ou pagamentos separadamente. Esses dados aparecem dentro do relatório de pedidos detalhados. Para ver as tabelas direto, use:

```bash
docker compose exec db psql -U lanchonete -d lanchonete
```

## Consultas administrativas

Na API, todas ficam em `/api/relatorios/administrativos` e devolvem uma lista:

- `GET /faturamento-mensal` — quanto foi faturado em cada mês.
- `GET /pratos-mais-vendidos` — unidades vendidas e receita de cada prato.
- `GET /pratos-nunca-pedidos` — itens do cardápio que nunca apareceram em pedido.
- `GET /clientes-consumo` — pedidos e gasto total de cada cliente.
- `GET /pedidos-parados?horas=1` — pedidos abertos ou em preparo há mais de X horas.
- `GET /tempo-medio-entrega` — tempo médio e maior tempo das entregas concluídas.
- `GET /entregadores` — entregas recebidas e entregues por entregador.
- `GET /formas-pagamento` — quantidade e total movimentado por forma de pagamento.
- `GET /clientes-sem-endereco` — clientes sem endereço cadastrado.

Para rodar direto no banco:

```bash
docker compose exec db psql -U lanchonete -d lanchonete
```

### 1. Faturamento por mês

Quanto a lanchonete faturou em cada mês? Pedidos cancelados ficam de fora.

```sql
SELECT date_trunc('month', data)::date AS mes,
       count(*) AS pedidos,
       sum(valor_total) AS faturado
FROM pedidos
WHERE status <> 'cancelado'
GROUP BY 1
ORDER BY 1;
```

Hoje: 7 pedidos, R$ 537,00 em novembro/2026.

### 2. Pratos mais vendidos

Quais pratos venderam mais unidades e quanto cada um gerou?

```sql
SELECT m.nome_prato,
       sum(pi.quantidade) AS unidades,
       sum(pi.quantidade * pi.preco_unitario) AS receita
FROM itens_pedido pi
JOIN cardapio m ON m.codigo_item = pi.item_id
JOIN pedidos p ON p.codigo_pedido = pi.pedido_id
WHERE p.status <> 'cancelado'
GROUP BY m.nome_prato
ORDER BY unidades DESC;
```

Hoje: Batata Frita e Refrigerante lideram com 6 unidades cada.

### 3. Pratos nunca pedidos

Quais itens do cardápio nunca apareceram em nenhum pedido?

```sql
SELECT m.codigo_item, m.nome_prato, m.preco
FROM cardapio m
LEFT JOIN itens_pedido pi ON pi.item_id = m.codigo_item
WHERE pi.id IS NULL
ORDER BY m.codigo_item;
```

Hoje: nenhum. Todos os 10 itens já foram pedidos.

### 4. Clientes que mais consomem

Quais clientes fizeram mais pedidos e quanto gastaram? Clientes sem pedido também aparecem, com zero.

```sql
SELECT c.nome,
       count(p.codigo_pedido) AS pedidos,
       coalesce(sum(p.valor_total), 0) AS total_gasto
FROM clientes c
LEFT JOIN pedidos p ON p.cliente_id = c.codigo_cliente AND p.status <> 'cancelado'
GROUP BY c.codigo_cliente, c.nome
ORDER BY total_gasto DESC;
```

Hoje: Carla Dias lidera com 2 pedidos e R$ 163,00.

### 5. Pedidos parados

Quais pedidos estão abertos ou em preparo há mais de uma hora?

```sql
SELECT codigo_pedido,
       status::text AS status,
       data,
       now() - data AS parado_a
FROM pedidos
WHERE status IN ('aberto', 'em_preparo')
  AND data < now() - interval '1 hour'
ORDER BY data;
```

Hoje: pedidos 2, 3 e 7.

### 6. Tempo médio de entrega

Quanto tempo leva, em média, entre a saída para entrega e a entrega efetiva? Só entregas concluídas entram.

```sql
SELECT count(*) AS concluidas,
       avg(data_entrega - data_saida) AS tempo_medio,
       max(data_entrega - data_saida) AS mais_lenta
FROM entregas
WHERE data_saida IS NOT NULL
  AND data_entrega IS NOT NULL;
```

Hoje: 3 entregas concluídas, média de 1 hora.

### 7. Entregadores com mais entregas

Cada entregador recebeu quantas entregas, e quantas já foram concluídas?

```sql
SELECT ed.nome,
       count(*) AS entregas,
       count(*) FILTER (WHERE en.status = 'entregue') AS entregues
FROM entregadores ed
LEFT JOIN entregas en ON en.entregador_id = ed.codigo_entregador
GROUP BY ed.codigo_entregador, ed.nome
ORDER BY entregas DESC;
```

Hoje: Joao Motoca tem 4 entregas, 3 concluídas.

### 8. Formas de pagamento

Quais formas de pagamento são mais usadas e quanto cada uma movimentou?

```sql
SELECT forma_pagamento::text AS forma,
       count(*) AS pagamentos,
       sum(valor) AS total
FROM pagamentos
GROUP BY forma_pagamento
ORDER BY pagamentos DESC;
```

Hoje: pix lidera com 3 pagamentos e R$ 226,90.

### 12. Clientes sem endereço

Quais clientes não têm nenhum endereço cadastrado?

```sql
SELECT c.codigo_cliente, c.nome, c.telefone
FROM clientes c
LEFT JOIN enderecos e ON e.cliente_id = c.codigo_cliente
WHERE e.codigo_endereco IS NULL
ORDER BY c.codigo_cliente;
```

Hoje: nenhum. Os 5 clientes têm endereço.

### Notas rápidas

- `GROUP BY 1` agrupa pela primeira coluna do `SELECT`.
- `count(*) FILTER (WHERE ...)` conta só as linhas que satisfazem a condição.
- `LEFT JOIN ... WHERE coluna IS NULL` encontra quem **não** tem registro ligado (consultas 3 e 12).
- `coalesce(valor, 0)` troca `null` por zero.

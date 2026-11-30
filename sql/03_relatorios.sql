-- (a) Parâmetros nomeados: :termo (padrão ILIKE, ex.: '%Hamburger%') e :precoMin (ex.: 0).
SELECT codigo_item,
       nome_prato,
       preco
FROM cardapio
WHERE disponivel = true
  AND preco >= :precoMin
  AND nome_prato ILIKE :termo
ORDER BY preco, nome_prato;

SELECT status::text AS status,
       COUNT(*) AS total_pedidos,
       MIN(valor_total) AS menor_valor,
       MAX(valor_total) AS maior_valor,
       SUM(valor_total) AS total_faturado
FROM pedidos
GROUP BY status
ORDER BY status;

SELECT p.codigo_pedido,
       p.data,
       p.status::text AS status_pedido,
       p.valor_total,
       c.nome AS cliente,
       e.cep,
       e.rua,
       e.numero,
       e.bairro,
       e.cidade,
       en.status::text AS status_entrega,
       en.data_saida,
       en.data_entrega,
       ed.nome AS entregador,
       pg.forma_pagamento::text AS forma_pagamento,
       pg.valor AS valor_pago
FROM pedidos p
JOIN clientes c ON c.codigo_cliente = p.cliente_id
JOIN enderecos e ON e.codigo_endereco = p.endereco_id
LEFT JOIN entregas en ON en.pedido_id = p.codigo_pedido
LEFT JOIN entregadores ed ON ed.codigo_entregador = en.entregador_id
LEFT JOIN pagamentos pg ON pg.pedido_id = p.codigo_pedido
ORDER BY p.codigo_pedido;

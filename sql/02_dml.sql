INSERT INTO clientes (codigo_cliente, nome, telefone, email) OVERRIDING SYSTEM VALUE VALUES
    (1, 'Ana Silva', '(85) 99999-0001', 'ana@exemplo.com'),
    (2, 'Bruno Costa', '(85) 99999-0002', 'bruno@exemplo.com'),
    (3, 'Carla Dias', '(85) 99999-0003', 'carla@exemplo.com'),
    (4, 'Diego Alves', '(85) 99999-0004', 'diego@exemplo.com'),
    (5, 'Elisa Rocha', '(85) 99999-0005', 'elisa@exemplo.com');

INSERT INTO enderecos (codigo_endereco, cliente_id, cep, rua, numero, bairro, cidade) OVERRIDING SYSTEM VALUE VALUES
    (1, 1, '60000-001', 'Rua A', '100', 'Centro', 'Fortaleza'),
    (2, 1, '60000-002', 'Rua B', '200', 'Aldeota', 'Fortaleza'),
    (3, 2, '60000-003', 'Rua C', '300', 'Centro', 'Fortaleza'),
    (4, 3, '60000-004', 'Rua D', '400', 'Meireles', 'Fortaleza'),
    (5, 4, '60000-005', 'Rua E', '500', 'Centro', 'Fortaleza'),
    (6, 5, '60000-006', 'Rua F', '600', 'Papicu', 'Fortaleza');

INSERT INTO entregadores (codigo_entregador, nome, telefone, ativo) OVERRIDING SYSTEM VALUE VALUES
    (1, 'Joao Motoca', '(85) 88888-0001', true),
    (2, 'Maria Entrega', '(85) 88888-0002', true),
    (3, 'Pedro Bikes', '(85) 88888-0003', false);

INSERT INTO categorias (id, nome) OVERRIDING SYSTEM VALUE VALUES
    (1, 'Lanches'),
    (2, 'Pizzas'),
    (3, 'Bebidas e Sobremesas');

INSERT INTO cardapio (codigo_item, categoria_id, nome_prato, descricao, preco, disponivel) OVERRIDING SYSTEM VALUE VALUES
    (1, 1, 'Hamburger Classico', 'Pao, carne, queijo e salada', 25.90, true),
    (2, 1, 'Hamburger Duplo', 'Duas carnes e queijo cheddar', 32.90, true),
    (3, 1, 'Batata Frita', 'Porcao grande com sal', 14.90, true),
    (4, 1, 'Onion Rings', 'Cebola empanada crocante', 16.90, true),
    (5, 2, 'Pizza Calabresa', 'Molho, mussarela e calabresa', 45.00, true),
    (6, 2, 'Pizza Margherita', 'Molho, mussarela e manjericao', 42.00, true),
    (7, 3, 'Refrigerante', 'Lata 350ml gelada', 8.50, true),
    (8, 3, 'Suco Natural', 'Copo 300ml', 9.90, true),
    (9, 3, 'Brownie', 'Brownie de chocolate', 12.00, true),
    (10, 1, 'Pao de Alho', 'Pao com manteiga de alho', 11.50, false);

INSERT INTO pedidos (codigo_pedido, cliente_id, endereco_id, data, status, valor_total, observacao) OVERRIDING SYSTEM VALUE VALUES
    (1, 1, 1, now() - interval '3 hours', 'finalizado', 83.70, 'Pedido 1'),
    (2, 2, 3, now() - interval '2 hours', 'em_preparo', 69.60, 'Pedido 2'),
    (3, 3, 4, now() - interval '1 hour', 'aberto', 53.50, 'Pedido 3'),
    (4, 4, 5, now() - interval '30 minutes', 'saiu_para_entrega', 77.50, 'Pedido 4'),
    (5, 5, 6, now() - interval '4 hours', 'finalizado', 88.60, 'Pedido 5'),
    (6, 1, 2, now() - interval '5 hours', 'cancelado', 45.00, 'Pedido 6'),
    (7, 2, 3, now() - interval '10 minutes', 'em_preparo', 54.60, 'Pedido 7'),
    (8, 3, 4, now() - interval '6 hours', 'finalizado', 109.50, 'Pedido 8');

INSERT INTO itens_pedido (id, pedido_id, item_id, quantidade, preco_unitario) OVERRIDING SYSTEM VALUE VALUES
    (1, 1, 1, 2, 25.90),
    (2, 1, 3, 1, 14.90),
    (3, 1, 7, 2, 8.50),
    (4, 2, 2, 1, 32.90),
    (5, 2, 4, 1, 16.90),
    (6, 2, 8, 2, 9.90),
    (7, 3, 5, 1, 45.00),
    (8, 3, 7, 1, 8.50),
    (9, 4, 6, 1, 42.00),
    (10, 4, 10, 1, 11.50),
    (11, 4, 9, 2, 12.00),
    (12, 5, 1, 1, 25.90),
    (13, 5, 2, 1, 32.90),
    (14, 5, 3, 2, 14.90),
    (15, 6, 5, 1, 45.00),
    (16, 7, 3, 3, 14.90),
    (17, 7, 8, 1, 9.90),
    (18, 8, 6, 2, 42.00),
    (19, 8, 7, 3, 8.50);

INSERT INTO entregas (id, pedido_id, entregador_id, status, data_saida, data_entrega) OVERRIDING SYSTEM VALUE VALUES
    (1, 1, 1, 'entregue', now() - interval '2 hours', now() - interval '1 hour'),
    (2, 2, 2, 'pendente', null, null),
    (3, 3, 1, 'pendente', null, null),
    (4, 4, 2, 'em_transito', now() - interval '15 minutes', null),
    (5, 5, 1, 'entregue', now() - interval '4 hours', now() - interval '3 hours'),
    (6, 6, 3, 'pendente', null, null),
    (7, 7, 2, 'pendente', null, null),
    (8, 8, 1, 'entregue', now() - interval '6 hours', now() - interval '5 hours');

INSERT INTO pagamentos (id, pedido_id, forma_pagamento, valor, data_pagamento) OVERRIDING SYSTEM VALUE VALUES
    (1, 1, 'pix', 83.70, now() - interval '2 hours'),
    (2, 2, 'credito', 69.60, now() - interval '1 hour'),
    (3, 3, 'dinheiro', 53.50, now() - interval '30 minutes'),
    (4, 4, 'debito', 77.50, now() - interval '20 minutes'),
    (5, 5, 'pix', 88.60, now() - interval '3 hours'),
    (6, 6, 'credito', 45.00, now() - interval '4 hours'),
    (7, 7, 'pix', 54.60, now() - interval '10 minutes'),
    (8, 8, 'debito', 109.50, now() - interval '5 hours');

SELECT setval(pg_get_serial_sequence('clientes', 'codigo_cliente'), (SELECT MAX(codigo_cliente) FROM clientes));
SELECT setval(pg_get_serial_sequence('enderecos', 'codigo_endereco'), (SELECT MAX(codigo_endereco) FROM enderecos));
SELECT setval(pg_get_serial_sequence('entregadores', 'codigo_entregador'), (SELECT MAX(codigo_entregador) FROM entregadores));
SELECT setval(pg_get_serial_sequence('categorias', 'id'), (SELECT MAX(id) FROM categorias));
SELECT setval(pg_get_serial_sequence('cardapio', 'codigo_item'), (SELECT MAX(codigo_item) FROM cardapio));
SELECT setval(pg_get_serial_sequence('pedidos', 'codigo_pedido'), (SELECT MAX(codigo_pedido) FROM pedidos));
SELECT setval(pg_get_serial_sequence('itens_pedido', 'id'), (SELECT MAX(id) FROM itens_pedido));
SELECT setval(pg_get_serial_sequence('entregas', 'id'), (SELECT MAX(id) FROM entregas));
SELECT setval(pg_get_serial_sequence('pagamentos', 'id'), (SELECT MAX(id) FROM pagamentos));

-- Exemplo de UPDATE: UPDATE pedidos SET status = 'finalizado' WHERE codigo_pedido = 2;
-- Exemplo de DELETE: DELETE FROM cardapio WHERE codigo_item = 10;
-- O DELETE acima falha se o item estiver em itens_pedido; nesse caso, marque disponivel = false.

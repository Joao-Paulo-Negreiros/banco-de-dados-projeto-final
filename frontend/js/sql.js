// Comandos SQL que o backend executa para cada operação.
// São cópias exatas das constantes dos arquivos *Repository.java,
// exibidas no quadro "SQL executado" com os valores preenchidos.

export const SQL = {
  categorias: {
    origem: 'CategoriaRepository.java',
    LISTAR: 'SELECT id, nome FROM categorias ORDER BY id;',
    INSERIR: 'INSERT INTO categorias (nome) VALUES (:nome) RETURNING id, nome;',
    ATUALIZAR: 'UPDATE categorias SET nome = :nome WHERE id = :id;',
    EXCLUIR: 'DELETE FROM categorias WHERE id = :id;',
  },
  cardapio: {
    origem: 'CardapioRepository.java',
    LISTAR: `SELECT m.codigo_item, m.categoria_id, m.nome_prato, m.descricao, m.preco,
       m.disponivel, c.nome AS categoria_nome
FROM cardapio m
JOIN categorias c ON c.id = m.categoria_id
WHERE (CAST(:categoriaId AS integer) IS NULL OR m.categoria_id = :categoriaId)
  AND (CAST(:disponivel AS boolean) IS NULL OR m.disponivel = :disponivel)
ORDER BY m.codigo_item;`,
    INSERIR: `INSERT INTO cardapio (categoria_id, nome_prato, descricao, preco, disponivel)
VALUES (:categoriaId, :nomePrato, :descricao, :preco, :disponivel)
RETURNING codigo_item;`,
    ATUALIZAR: `UPDATE cardapio
SET categoria_id = :categoriaId,
    nome_prato = :nomePrato,
    descricao = :descricao,
    preco = :preco,
    disponivel = :disponivel
WHERE codigo_item = :id;`,
    EXCLUIR: 'DELETE FROM cardapio WHERE codigo_item = :id;',
  },
  relatorios: {
    origem: 'RelatorioRepository.java',
    ITENS: `SELECT codigo_item, nome_prato, preco
FROM cardapio
WHERE disponivel = true
  AND preco >= :precoMin
  AND nome_prato ILIKE :termo
ORDER BY preco, nome_prato;`,
    PEDIDOS_POR_STATUS: `SELECT status::text AS status,
       COUNT(*) AS total_pedidos,
       MIN(valor_total) AS menor_valor,
       MAX(valor_total) AS maior_valor,
       SUM(valor_total) AS total_faturado
FROM pedidos
GROUP BY status
ORDER BY status;`,
    PEDIDOS_DETALHADOS: `SELECT p.codigo_pedido, p.data, p.status::text AS status_pedido, p.valor_total,
       c.nome AS cliente, e.cep, e.rua, e.numero, e.bairro, e.cidade,
       en.status::text AS status_entrega, en.data_saida, en.data_entrega,
       ed.nome AS entregador,
       pg.forma_pagamento::text AS forma_pagamento, pg.valor AS valor_pago
FROM pedidos p
JOIN clientes c ON c.codigo_cliente = p.cliente_id
JOIN enderecos e ON e.codigo_endereco = p.endereco_id
LEFT JOIN entregas en ON en.pedido_id = p.codigo_pedido
LEFT JOIN entregadores ed ON ed.codigo_entregador = en.entregador_id
LEFT JOIN pagamentos pg ON pg.pedido_id = p.codigo_pedido
ORDER BY p.codigo_pedido;`,
  },
  administrativos: {
    origem: 'RelatorioAdministrativoRepository.java',
    'faturamento-mensal': `SELECT date_trunc('month', data)::date AS mes,
       count(*) AS pedidos,
       sum(valor_total) AS faturado
FROM pedidos
WHERE status <> 'cancelado'
GROUP BY 1
ORDER BY 1;`,
    'pratos-mais-vendidos': `SELECT m.nome_prato,
       sum(pi.quantidade) AS unidades,
       sum(pi.quantidade * pi.preco_unitario) AS receita
FROM itens_pedido pi
JOIN cardapio m ON m.codigo_item = pi.item_id
JOIN pedidos p ON p.codigo_pedido = pi.pedido_id
WHERE p.status <> 'cancelado'
GROUP BY m.nome_prato
ORDER BY unidades DESC;`,
    'pratos-nunca-pedidos': `SELECT m.codigo_item, m.nome_prato, m.preco
FROM cardapio m
LEFT JOIN itens_pedido pi ON pi.item_id = m.codigo_item
WHERE pi.id IS NULL
ORDER BY m.codigo_item;`,
    'clientes-consumo': `SELECT c.nome,
       count(p.codigo_pedido) AS pedidos,
       coalesce(sum(p.valor_total), 0) AS total_gasto
FROM clientes c
LEFT JOIN pedidos p ON p.cliente_id = c.codigo_cliente AND p.status <> 'cancelado'
GROUP BY c.codigo_cliente, c.nome
ORDER BY total_gasto DESC;`,
    'pedidos-parados': `SELECT codigo_pedido, status::text AS status, data,
       extract(epoch from now() - data) AS parado_segundos
FROM pedidos
WHERE status IN ('aberto', 'em_preparo')
  AND data < now() - make_interval(hours => :horas)
ORDER BY data;`,
    'tempo-medio-entrega': `SELECT count(*) AS concluidas,
       extract(epoch from avg(data_entrega - data_saida)) AS tempo_medio_segundos,
       extract(epoch from max(data_entrega - data_saida)) AS mais_lenta_segundos
FROM entregas
WHERE data_saida IS NOT NULL
  AND data_entrega IS NOT NULL;`,
    entregadores: `SELECT ed.nome,
       count(*) AS entregas,
       count(*) FILTER (WHERE en.status = 'entregue') AS entregues
FROM entregadores ed
LEFT JOIN entregas en ON en.entregador_id = ed.codigo_entregador
GROUP BY ed.codigo_entregador, ed.nome
ORDER BY entregas DESC;`,
    'formas-pagamento': `SELECT forma_pagamento::text AS forma,
       count(*) AS pagamentos,
       sum(valor) AS total
FROM pagamentos
GROUP BY forma_pagamento
ORDER BY pagamentos DESC;`,
    'clientes-sem-endereco': `SELECT c.codigo_cliente, c.nome, c.telefone
FROM clientes c
LEFT JOIN enderecos e ON e.cliente_id = c.codigo_cliente
WHERE e.codigo_endereco IS NULL
ORDER BY c.codigo_cliente;`,
  },
};

// Troca :parametro pelo valor, no formato que o PostgreSQL entende.
export function preencher(sql, valores = {}) {
  return sql.replace(/:([a-zA-Z]+)\b/g, (trecho, nome) => {
    if (!(nome in valores)) return trecho;
    const v = valores[nome];
    if (v === null || v === undefined || v === '') return 'NULL';
    if (typeof v === 'number' || typeof v === 'boolean') return String(v);
    return "'" + String(v).replace(/'/g, "''") + "'";
  });
}

// Mostra o comando no quadro do rodapé.
export function mostrarSql(origem, sql, resultado) {
  const codigo = document.getElementById('sql-codigo');
  const rotulo = document.getElementById('sql-origem');
  codigo.textContent = sql + (resultado ? '\n\n-- ' + resultado : '');
  rotulo.textContent = origem;
  const quadro = document.getElementById('quadro-sql');
  quadro.classList.remove('piscar');
  void quadro.offsetWidth; // reinicia a animação
  quadro.classList.add('piscar');
}

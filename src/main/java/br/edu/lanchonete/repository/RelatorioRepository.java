package br.edu.lanchonete.repository;

import br.edu.lanchonete.dto.ItemRelatorio;
import br.edu.lanchonete.dto.PedidoDetalhado;
import br.edu.lanchonete.dto.PedidoStatusRelatorio;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public class RelatorioRepository {

    private static final String ITENS = """
            SELECT codigo_item,
                   nome_prato,
                   preco
            FROM cardapio
            WHERE disponivel = true
              AND preco >= :precoMin
              AND nome_prato ILIKE :termo
            ORDER BY preco, nome_prato
            """;

    private static final String PEDIDOS_POR_STATUS = """
            SELECT status::text AS status,
                   COUNT(*) AS total_pedidos,
                   MIN(valor_total) AS menor_valor,
                   MAX(valor_total) AS maior_valor,
                   SUM(valor_total) AS total_faturado
            FROM pedidos
            GROUP BY status
            ORDER BY status
            """;

    private static final String PEDIDOS_DETALHADOS = """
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
            ORDER BY p.codigo_pedido
            """;

    private static final RowMapper<ItemRelatorio> ITENS_MAPPER = (rs, rowNum) -> new ItemRelatorio(
            rs.getInt("codigo_item"),
            rs.getString("nome_prato"),
            rs.getBigDecimal("preco"));

    private static final RowMapper<PedidoStatusRelatorio> STATUS_MAPPER = (rs, rowNum) -> new PedidoStatusRelatorio(
            rs.getString("status"),
            rs.getLong("total_pedidos"),
            rs.getBigDecimal("menor_valor"),
            rs.getBigDecimal("maior_valor"),
            rs.getBigDecimal("total_faturado"));

    private static final RowMapper<PedidoDetalhado> DETALHADOS_MAPPER = (rs, rowNum) -> new PedidoDetalhado(
            rs.getInt("codigo_pedido"),
            rs.getObject("data", java.time.LocalDateTime.class),
            rs.getString("status_pedido"),
            rs.getBigDecimal("valor_total"),
            rs.getString("cliente"),
            rs.getString("cep"),
            rs.getString("rua"),
            rs.getString("numero"),
            rs.getString("bairro"),
            rs.getString("cidade"),
            rs.getString("status_entrega"),
            rs.getObject("data_saida", java.time.LocalDateTime.class),
            rs.getObject("data_entrega", java.time.LocalDateTime.class),
            rs.getString("entregador"),
            rs.getString("forma_pagamento"),
            rs.getBigDecimal("valor_pago"));

    private final JdbcClient jdbcClient;

    public RelatorioRepository(JdbcClient jdbcClient) {
        this.jdbcClient = jdbcClient;
    }

    public List<ItemRelatorio> itens(String termo, BigDecimal precoMin) {
        MapSqlParameterSource params = new MapSqlParameterSource()
                .addValue("termo", termo)
                .addValue("precoMin", precoMin);
        return jdbcClient.sql(ITENS).paramSource(params).query(ITENS_MAPPER).list();
    }

    public List<PedidoStatusRelatorio> pedidosPorStatus() {
        return jdbcClient.sql(PEDIDOS_POR_STATUS).query(STATUS_MAPPER).list();
    }

    public List<PedidoDetalhado> pedidosDetalhados() {
        return jdbcClient.sql(PEDIDOS_DETALHADOS).query(DETALHADOS_MAPPER).list();
    }
}

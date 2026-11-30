package br.edu.lanchonete.repository;

import br.edu.lanchonete.dto.ClienteConsumo;
import br.edu.lanchonete.dto.ClienteSemEndereco;
import br.edu.lanchonete.dto.EntregadorResumo;
import br.edu.lanchonete.dto.FaturamentoMensal;
import br.edu.lanchonete.dto.FormaPagamentoResumo;
import br.edu.lanchonete.dto.PedidoParado;
import br.edu.lanchonete.dto.PratoNaoPedido;
import br.edu.lanchonete.dto.PratoVendido;
import br.edu.lanchonete.dto.TempoEntrega;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public class RelatorioAdministrativoRepository {

    private static final String FATURAMENTO = """
            SELECT date_trunc('month', data)::date AS mes,
                   count(*) AS pedidos,
                   sum(valor_total) AS faturado
            FROM pedidos
            WHERE status <> 'cancelado'
            GROUP BY 1
            ORDER BY 1
            """;

    private static final String MAIS_VENDIDOS = """
            SELECT m.nome_prato,
                   sum(pi.quantidade) AS unidades,
                   sum(pi.quantidade * pi.preco_unitario) AS receita
            FROM itens_pedido pi
            JOIN cardapio m ON m.codigo_item = pi.item_id
            JOIN pedidos p ON p.codigo_pedido = pi.pedido_id
            WHERE p.status <> 'cancelado'
            GROUP BY m.nome_prato
            ORDER BY unidades DESC
            """;

    private static final String NUNCA_PEDIDOS = """
            SELECT m.codigo_item, m.nome_prato, m.preco
            FROM cardapio m
            LEFT JOIN itens_pedido pi ON pi.item_id = m.codigo_item
            WHERE pi.id IS NULL
            ORDER BY m.codigo_item
            """;

    private static final String CLIENTES = """
            SELECT c.nome,
                   count(p.codigo_pedido) AS pedidos,
                   coalesce(sum(p.valor_total), 0) AS total_gasto
            FROM clientes c
            LEFT JOIN pedidos p ON p.cliente_id = c.codigo_cliente AND p.status <> 'cancelado'
            GROUP BY c.codigo_cliente, c.nome
            ORDER BY total_gasto DESC
            """;

    private static final String PARADOS = """
            SELECT codigo_pedido,
                   status::text AS status,
                   data,
                   extract(epoch from now() - data) AS parado_segundos
            FROM pedidos
            WHERE status IN ('aberto', 'em_preparo')
              AND data < now() - make_interval(hours => :horas)
            ORDER BY data
            """;

    private static final String TEMPO_ENTREGA = """
            SELECT count(*) AS concluidas,
                   extract(epoch from avg(data_entrega - data_saida)) AS tempo_medio_segundos,
                   extract(epoch from max(data_entrega - data_saida)) AS mais_lenta_segundos
            FROM entregas
            WHERE data_saida IS NOT NULL
              AND data_entrega IS NOT NULL
            """;

    private static final String ENTREGADORES = """
            SELECT ed.nome,
                   count(*) AS entregas,
                   count(*) FILTER (WHERE en.status = 'entregue') AS entregues
            FROM entregadores ed
            LEFT JOIN entregas en ON en.entregador_id = ed.codigo_entregador
            GROUP BY ed.codigo_entregador, ed.nome
            ORDER BY entregas DESC
            """;

    private static final String FORMAS_PAGAMENTO = """
            SELECT forma_pagamento::text AS forma,
                   count(*) AS pagamentos,
                   sum(valor) AS total
            FROM pagamentos
            GROUP BY forma_pagamento
            ORDER BY pagamentos DESC
            """;

    private static final String CLIENTES_SEM_ENDERECO = """
            SELECT c.codigo_cliente, c.nome, c.telefone
            FROM clientes c
            LEFT JOIN enderecos e ON e.cliente_id = c.codigo_cliente
            WHERE e.codigo_endereco IS NULL
            ORDER BY c.codigo_cliente
            """;

    private static final RowMapper<FaturamentoMensal> FATURAMENTO_MAPPER = (rs, rowNum) -> new FaturamentoMensal(
            rs.getObject("mes", LocalDate.class),
            rs.getLong("pedidos"),
            rs.getBigDecimal("faturado"));

    private static final RowMapper<PratoVendido> MAIS_VENDIDOS_MAPPER = (rs, rowNum) -> new PratoVendido(
            rs.getString("nome_prato"),
            rs.getLong("unidades"),
            rs.getBigDecimal("receita"));

    private static final RowMapper<PratoNaoPedido> NUNCA_PEDIDOS_MAPPER = (rs, rowNum) -> new PratoNaoPedido(
            rs.getInt("codigo_item"),
            rs.getString("nome_prato"),
            rs.getBigDecimal("preco"));

    private static final RowMapper<ClienteConsumo> CLIENTES_MAPPER = (rs, rowNum) -> new ClienteConsumo(
            rs.getString("nome"),
            rs.getLong("pedidos"),
            rs.getBigDecimal("total_gasto"));

    private static final RowMapper<PedidoParado> PARADOS_MAPPER = (rs, rowNum) -> new PedidoParado(
            rs.getInt("codigo_pedido"),
            rs.getString("status"),
            rs.getObject("data", LocalDateTime.class),
            duracao(rs, "parado_segundos"));

    private static final RowMapper<TempoEntrega> TEMPO_ENTREGA_MAPPER = (rs, rowNum) -> new TempoEntrega(
            rs.getLong("concluidas"),
            duracao(rs, "tempo_medio_segundos"),
            duracao(rs, "mais_lenta_segundos"));

    private static final RowMapper<EntregadorResumo> ENTREGADORES_MAPPER = (rs, rowNum) -> new EntregadorResumo(
            rs.getString("nome"),
            rs.getLong("entregas"),
            rs.getLong("entregues"));

    private static final RowMapper<FormaPagamentoResumo> FORMAS_MAPPER = (rs, rowNum) -> new FormaPagamentoResumo(
            rs.getString("forma"),
            rs.getLong("pagamentos"),
            rs.getBigDecimal("total"));

    private static final RowMapper<ClienteSemEndereco> CLIENTES_SEM_ENDERECO_MAPPER = (rs, rowNum) -> new ClienteSemEndereco(
            rs.getInt("codigo_cliente"),
            rs.getString("nome"),
            rs.getString("telefone"));

    private static Duration duracao(ResultSet rs, String coluna) throws SQLException {
        BigDecimal segundos = rs.getBigDecimal(coluna);
        return segundos == null ? null : Duration.ofNanos(segundos.movePointRight(9).longValue());
    }

    private final JdbcClient jdbcClient;

    public RelatorioAdministrativoRepository(JdbcClient jdbcClient) {
        this.jdbcClient = jdbcClient;
    }

    public List<FaturamentoMensal> faturamentoMensal() {
        return jdbcClient.sql(FATURAMENTO).query(FATURAMENTO_MAPPER).list();
    }

    public List<PratoVendido> pratosMaisVendidos() {
        return jdbcClient.sql(MAIS_VENDIDOS).query(MAIS_VENDIDOS_MAPPER).list();
    }

    public List<PratoNaoPedido> pratosNuncaPedidos() {
        return jdbcClient.sql(NUNCA_PEDIDOS).query(NUNCA_PEDIDOS_MAPPER).list();
    }

    public List<ClienteConsumo> clientesConsumo() {
        return jdbcClient.sql(CLIENTES).query(CLIENTES_MAPPER).list();
    }

    public List<PedidoParado> pedidosParados(int horas) {
        return jdbcClient.sql(PARADOS).param("horas", horas).query(PARADOS_MAPPER).list();
    }

    public List<TempoEntrega> tempoMedioEntrega() {
        return jdbcClient.sql(TEMPO_ENTREGA).query(TEMPO_ENTREGA_MAPPER).list();
    }

    public List<EntregadorResumo> entregadores() {
        return jdbcClient.sql(ENTREGADORES).query(ENTREGADORES_MAPPER).list();
    }

    public List<FormaPagamentoResumo> formasPagamento() {
        return jdbcClient.sql(FORMAS_PAGAMENTO).query(FORMAS_MAPPER).list();
    }

    public List<ClienteSemEndereco> clientesSemEndereco() {
        return jdbcClient.sql(CLIENTES_SEM_ENDERECO).query(CLIENTES_SEM_ENDERECO_MAPPER).list();
    }
}

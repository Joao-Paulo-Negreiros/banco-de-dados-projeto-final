package br.edu.lanchonete.repository;

import br.edu.lanchonete.dto.CardapioRequest;
import br.edu.lanchonete.model.CardapioItem;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import java.sql.Types;
import java.util.List;
import java.util.Optional;

@Repository
public class CardapioRepository {

    private static final String LISTAR = """
            SELECT m.codigo_item, m.categoria_id, m.nome_prato, m.descricao, m.preco,
                   m.disponivel, c.nome AS categoria_nome
            FROM cardapio m
            JOIN categorias c ON c.id = m.categoria_id
            WHERE (CAST(:categoriaId AS integer) IS NULL OR m.categoria_id = :categoriaId)
              AND (CAST(:disponivel AS boolean) IS NULL OR m.disponivel = :disponivel)
            ORDER BY m.codigo_item
            """;

    private static final String BUSCAR = """
            SELECT m.codigo_item, m.categoria_id, m.nome_prato, m.descricao, m.preco,
                   m.disponivel, c.nome AS categoria_nome
            FROM cardapio m
            JOIN categorias c ON c.id = m.categoria_id
            WHERE m.codigo_item = :id
            """;

    private static final String INSERIR = """
            INSERT INTO cardapio (categoria_id, nome_prato, descricao, preco, disponivel)
            VALUES (:categoriaId, :nomePrato, :descricao, :preco, :disponivel)
            RETURNING codigo_item
            """;

    private static final String ATUALIZAR = """
            UPDATE cardapio
            SET categoria_id = :categoriaId,
                nome_prato = :nomePrato,
                descricao = :descricao,
                preco = :preco,
                disponivel = :disponivel
            WHERE codigo_item = :id
            """;

    private static final String EXCLUIR = "DELETE FROM cardapio WHERE codigo_item = :id";

    private static final RowMapper<CardapioItem> MAPPER = (rs, rowNum) -> new CardapioItem(
            rs.getInt("codigo_item"),
            rs.getInt("categoria_id"),
            rs.getString("nome_prato"),
            rs.getString("descricao"),
            rs.getBigDecimal("preco"),
            rs.getBoolean("disponivel"),
            rs.getString("categoria_nome"));

    private final JdbcClient jdbcClient;

    public CardapioRepository(JdbcClient jdbcClient) {
        this.jdbcClient = jdbcClient;
    }

    public List<CardapioItem> listar(Integer categoriaId, Boolean disponivel) {
        MapSqlParameterSource params = new MapSqlParameterSource()
                .addValue("categoriaId", categoriaId, Types.INTEGER)
                .addValue("disponivel", disponivel, Types.BOOLEAN);
        return jdbcClient.sql(LISTAR).paramSource(params).query(MAPPER).list();
    }

    public Optional<CardapioItem> buscar(int id) {
        return jdbcClient.sql(BUSCAR).param("id", id).query(MAPPER).optional();
    }

    public CardapioItem criar(CardapioRequest request) {
        MapSqlParameterSource params = new MapSqlParameterSource()
                .addValue("categoriaId", request.categoriaId())
                .addValue("nomePrato", request.nomePrato())
                .addValue("descricao", request.descricao())
                .addValue("preco", request.preco())
                .addValue("disponivel", request.disponivel());
        int id = jdbcClient.sql(INSERIR)
                .paramSource(params)
                .query((rs, rowNum) -> rs.getInt("codigo_item"))
                .single();
        return buscar(id).orElseThrow();
    }

    public boolean atualizar(int id, CardapioRequest request) {
        MapSqlParameterSource params = new MapSqlParameterSource()
                .addValue("id", id)
                .addValue("categoriaId", request.categoriaId())
                .addValue("nomePrato", request.nomePrato())
                .addValue("descricao", request.descricao())
                .addValue("preco", request.preco())
                .addValue("disponivel", request.disponivel());
        return jdbcClient.sql(ATUALIZAR).paramSource(params).update() == 1;
    }

    public boolean excluir(int id) {
        return jdbcClient.sql(EXCLUIR).param("id", id).update() == 1;
    }
}

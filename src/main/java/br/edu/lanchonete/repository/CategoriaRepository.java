package br.edu.lanchonete.repository;

import br.edu.lanchonete.model.Categoria;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public class CategoriaRepository {

    private static final String LISTAR = "SELECT id, nome FROM categorias ORDER BY id";
    private static final String BUSCAR = "SELECT id, nome FROM categorias WHERE id = :id";
    private static final String INSERIR = "INSERT INTO categorias (nome) VALUES (:nome) RETURNING id, nome";
    private static final String ATUALIZAR = "UPDATE categorias SET nome = :nome WHERE id = :id";
    private static final String EXCLUIR = "DELETE FROM categorias WHERE id = :id";

    private static final RowMapper<Categoria> MAPPER = (rs, rowNum) ->
            new Categoria(rs.getInt("id"), rs.getString("nome"));

    private final JdbcClient jdbcClient;

    public CategoriaRepository(JdbcClient jdbcClient) {
        this.jdbcClient = jdbcClient;
    }

    public List<Categoria> listar() {
        return jdbcClient.sql(LISTAR).query(MAPPER).list();
    }

    public Optional<Categoria> buscar(int id) {
        return jdbcClient.sql(BUSCAR).param("id", id).query(MAPPER).optional();
    }

    public Categoria criar(String nome) {
        return jdbcClient.sql(INSERIR).param("nome", nome).query(MAPPER).single();
    }

    public boolean atualizar(int id, String nome) {
        return jdbcClient.sql(ATUALIZAR)
                .param("id", id)
                .param("nome", nome)
                .update() == 1;
    }

    public boolean excluir(int id) {
        return jdbcClient.sql(EXCLUIR).param("id", id).update() == 1;
    }
}

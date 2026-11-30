package br.edu.lanchonete.model;

import java.math.BigDecimal;

public record CardapioItem(
        Integer codigoItem,
        Integer categoriaId,
        String nomePrato,
        String descricao,
        BigDecimal preco,
        Boolean disponivel,
        String categoriaNome) {
}

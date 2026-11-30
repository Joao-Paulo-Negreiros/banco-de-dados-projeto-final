package br.edu.lanchonete.dto;

import java.math.BigDecimal;

public record PratoNaoPedido(Integer codigoItem, String nomePrato, BigDecimal preco) {
}

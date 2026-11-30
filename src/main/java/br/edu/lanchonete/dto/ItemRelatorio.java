package br.edu.lanchonete.dto;

import java.math.BigDecimal;

public record ItemRelatorio(Integer codigoItem, String nomePrato, BigDecimal preco) {
}

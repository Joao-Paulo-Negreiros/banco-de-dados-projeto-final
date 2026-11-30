package br.edu.lanchonete.dto;

import java.math.BigDecimal;

public record PratoVendido(String nomePrato, long unidades, BigDecimal receita) {
}

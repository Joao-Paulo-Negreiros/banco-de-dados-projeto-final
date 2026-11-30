package br.edu.lanchonete.dto;

import java.math.BigDecimal;

public record ClienteConsumo(String nome, long pedidos, BigDecimal totalGasto) {
}

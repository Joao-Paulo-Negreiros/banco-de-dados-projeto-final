package br.edu.lanchonete.dto;

import java.math.BigDecimal;

public record PedidoStatusRelatorio(
        String status,
        Long totalPedidos,
        BigDecimal menorValor,
        BigDecimal maiorValor,
        BigDecimal totalFaturado) {
}

package br.edu.lanchonete.dto;

import java.math.BigDecimal;

public record FormaPagamentoResumo(String forma, long pagamentos, BigDecimal total) {
}

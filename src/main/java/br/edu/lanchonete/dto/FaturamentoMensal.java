package br.edu.lanchonete.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record FaturamentoMensal(LocalDate mes, long pedidos, BigDecimal faturado) {
}

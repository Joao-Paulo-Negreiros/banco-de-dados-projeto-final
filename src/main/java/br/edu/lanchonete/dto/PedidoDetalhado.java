package br.edu.lanchonete.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PedidoDetalhado(
        Integer codigoPedido,
        LocalDateTime data,
        String statusPedido,
        BigDecimal valorTotal,
        String cliente,
        String cep,
        String rua,
        String numero,
        String bairro,
        String cidade,
        String statusEntrega,
        LocalDateTime dataSaida,
        LocalDateTime dataEntrega,
        String entregador,
        String formaPagamento,
        BigDecimal valorPago) {
}

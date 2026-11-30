package br.edu.lanchonete.dto;

import java.time.Duration;
import java.time.LocalDateTime;

public record PedidoParado(
        Integer codigoPedido,
        String status,
        LocalDateTime data,
        Duration paradoA) {
}

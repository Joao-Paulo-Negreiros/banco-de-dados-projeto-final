package br.edu.lanchonete.dto;

import java.time.Duration;

public record TempoEntrega(long concluidas, Duration tempoMedio, Duration maisLenta) {
}

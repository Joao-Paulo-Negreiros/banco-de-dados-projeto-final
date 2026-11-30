package br.edu.lanchonete.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record CardapioRequest(
        @NotNull(message = "categoriaId é obrigatório")
        @Positive(message = "categoriaId deve ser positivo")
        Integer categoriaId,

        @NotBlank(message = "nomePrato é obrigatório")
        @Size(max = 100, message = "nomePrato deve ter no máximo 100 caracteres")
        String nomePrato,

        @Size(max = 255, message = "descricao deve ter no máximo 255 caracteres")
        String descricao,

        @NotNull(message = "preco é obrigatório")
        @DecimalMin(value = "0.00", message = "preco não pode ser negativo")
        BigDecimal preco,

        @NotNull(message = "disponivel é obrigatório")
        Boolean disponivel) {
}

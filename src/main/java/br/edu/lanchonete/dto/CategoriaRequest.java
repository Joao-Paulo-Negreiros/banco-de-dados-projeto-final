package br.edu.lanchonete.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CategoriaRequest(
        @NotBlank(message = "nome é obrigatório")
        @Size(max = 50, message = "nome deve ter no máximo 50 caracteres")
        String nome) {
}

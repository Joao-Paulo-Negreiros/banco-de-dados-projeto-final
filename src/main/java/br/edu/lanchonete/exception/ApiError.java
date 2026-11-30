package br.edu.lanchonete.exception;

import org.springframework.http.HttpStatus;

import java.time.Instant;
import java.util.Map;

public record ApiError(
        Instant timestamp,
        int status,
        String error,
        String message,
        String path,
        Map<String, String> campos) {

    public static ApiError of(HttpStatus status, String message, String path) {
        return new ApiError(Instant.now(), status.value(), status.getReasonPhrase(), message, path, null);
    }

    public static ApiError validacao(String message, String path, Map<String, String> campos) {
        return new ApiError(Instant.now(), 400, "Bad Request", message, path, campos);
    }
}

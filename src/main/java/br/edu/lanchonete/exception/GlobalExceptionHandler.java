package br.edu.lanchonete.exception;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolationException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.LinkedHashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ApiError> tratarNaoEncontrado(ResourceNotFoundException ex, HttpServletRequest request) {
        ApiError erro = ApiError.of(HttpStatus.NOT_FOUND, ex.getMessage(), request.getRequestURI());
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(erro);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiError> tratarValidacao(MethodArgumentNotValidException ex, HttpServletRequest request) {
        Map<String, String> campos = new LinkedHashMap<>();
        ex.getBindingResult().getFieldErrors().forEach(erro -> campos.put(erro.getField(), erro.getDefaultMessage()));
        ApiError erro = ApiError.validacao("Erro de validação", request.getRequestURI(), campos);
        return ResponseEntity.badRequest().body(erro);
    }

    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<ApiError> tratarParametros(ConstraintViolationException ex, HttpServletRequest request) {
        Map<String, String> campos = new LinkedHashMap<>();
        ex.getConstraintViolations().forEach(violacao ->
                campos.put(violacao.getPropertyPath().toString(), violacao.getMessage()));
        ApiError erro = ApiError.validacao("Erro de validação", request.getRequestURI(), campos);
        return ResponseEntity.badRequest().body(erro);
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ApiError> tratarConflito(DataIntegrityViolationException ex, HttpServletRequest request) {
        String causa = String.valueOf(ex.getMostSpecificCause().getMessage());
        String mensagem = causa.contains("itens_pedido")
                ? "Não é possível excluir este item do cardápio porque ele está em itens_pedido. Marque disponivel=false em vez de excluí-lo."
                : "Conflito de integridade de dados.";
        ApiError erro = ApiError.of(HttpStatus.CONFLICT, mensagem, request.getRequestURI());
        return ResponseEntity.status(HttpStatus.CONFLICT).body(erro);
    }
}

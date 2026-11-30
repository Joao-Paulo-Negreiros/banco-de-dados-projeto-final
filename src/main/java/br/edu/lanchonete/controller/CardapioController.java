package br.edu.lanchonete.controller;

import br.edu.lanchonete.dto.CardapioRequest;
import br.edu.lanchonete.model.CardapioItem;
import br.edu.lanchonete.service.CardapioService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/cardapio")
public class CardapioController {

    private final CardapioService service;

    public CardapioController(CardapioService service) {
        this.service = service;
    }

    @GetMapping
    public List<CardapioItem> listar(
            @RequestParam(required = false) Integer categoriaId,
            @RequestParam(required = false) Boolean disponivel) {
        return service.listar(categoriaId, disponivel);
    }

    @GetMapping("/{id}")
    public CardapioItem buscar(@PathVariable int id) {
        return service.buscar(id);
    }

    @PostMapping
    public ResponseEntity<CardapioItem> criar(@Valid @RequestBody CardapioRequest request) {
        CardapioItem criado = service.criar(request);
        return ResponseEntity.created(URI.create("/api/cardapio/" + criado.codigoItem())).body(criado);
    }

    @PutMapping("/{id}")
    public CardapioItem atualizar(@PathVariable int id, @Valid @RequestBody CardapioRequest request) {
        return service.atualizar(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable int id) {
        service.excluir(id);
        return ResponseEntity.noContent().build();
    }
}

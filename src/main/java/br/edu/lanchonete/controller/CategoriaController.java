package br.edu.lanchonete.controller;

import br.edu.lanchonete.dto.CategoriaRequest;
import br.edu.lanchonete.exception.ResourceNotFoundException;
import br.edu.lanchonete.model.Categoria;
import br.edu.lanchonete.repository.CategoriaRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/categorias")
public class CategoriaController {

    private final CategoriaRepository repository;

    public CategoriaController(CategoriaRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<Categoria> listar() {
        return repository.listar();
    }

    @GetMapping("/{id}")
    public Categoria buscar(@PathVariable int id) {
        return repository.buscar(id)
                .orElseThrow(() -> new ResourceNotFoundException("Categoria " + id + " não encontrada"));
    }

    @PostMapping
    public ResponseEntity<Categoria> criar(@Valid @RequestBody CategoriaRequest request) {
        Categoria criada = repository.criar(request.nome());
        return ResponseEntity.created(URI.create("/api/categorias/" + criada.id())).body(criada);
    }

    @PutMapping("/{id}")
    public Categoria atualizar(@PathVariable int id, @Valid @RequestBody CategoriaRequest request) {
        if (!repository.atualizar(id, request.nome())) {
            throw new ResourceNotFoundException("Categoria " + id + " não encontrada");
        }
        return repository.buscar(id).orElseThrow();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable int id) {
        if (!repository.excluir(id)) {
            throw new ResourceNotFoundException("Categoria " + id + " não encontrada");
        }
        return ResponseEntity.noContent().build();
    }
}

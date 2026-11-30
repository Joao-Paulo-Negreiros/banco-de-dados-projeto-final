package br.edu.lanchonete.service;

import br.edu.lanchonete.dto.CategoriaRequest;
import br.edu.lanchonete.exception.ResourceNotFoundException;
import br.edu.lanchonete.model.Categoria;
import br.edu.lanchonete.repository.CategoriaRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CategoriaService {

    private final CategoriaRepository repository;

    public CategoriaService(CategoriaRepository repository) {
        this.repository = repository;
    }

    public List<Categoria> listar() {
        return repository.listar();
    }

    public Categoria buscar(int id) {
        return repository.buscar(id)
                .orElseThrow(() -> new ResourceNotFoundException("Categoria " + id + " não encontrada"));
    }

    public Categoria criar(CategoriaRequest request) {
        return repository.criar(request.nome());
    }

    public Categoria atualizar(int id, CategoriaRequest request) {
        if (!repository.atualizar(id, request.nome())) {
            throw new ResourceNotFoundException("Categoria " + id + " não encontrada");
        }
        return repository.buscar(id).orElseThrow();
    }

    public void excluir(int id) {
        if (!repository.excluir(id)) {
            throw new ResourceNotFoundException("Categoria " + id + " não encontrada");
        }
    }
}

package br.edu.lanchonete.service;

import br.edu.lanchonete.dto.CardapioRequest;
import br.edu.lanchonete.exception.ResourceNotFoundException;
import br.edu.lanchonete.model.CardapioItem;
import br.edu.lanchonete.repository.CardapioRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CardapioService {

    private final CardapioRepository repository;

    public CardapioService(CardapioRepository repository) {
        this.repository = repository;
    }

    public List<CardapioItem> listar(Integer categoriaId, Boolean disponivel) {
        return repository.listar(categoriaId, disponivel);
    }

    public CardapioItem buscar(int id) {
        return repository.buscar(id)
                .orElseThrow(() -> new ResourceNotFoundException("Item do cardápio " + id + " não encontrado"));
    }

    public CardapioItem criar(CardapioRequest request) {
        return repository.criar(request);
    }

    public CardapioItem atualizar(int id, CardapioRequest request) {
        if (!repository.atualizar(id, request)) {
            throw new ResourceNotFoundException("Item do cardápio " + id + " não encontrado");
        }
        return repository.buscar(id).orElseThrow();
    }

    public void excluir(int id) {
        if (!repository.excluir(id)) {
            throw new ResourceNotFoundException("Item do cardápio " + id + " não encontrado");
        }
    }
}

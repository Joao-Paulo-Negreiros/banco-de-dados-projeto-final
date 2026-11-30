package br.edu.lanchonete.service;

import br.edu.lanchonete.dto.ItemRelatorio;
import br.edu.lanchonete.dto.PedidoDetalhado;
import br.edu.lanchonete.dto.PedidoStatusRelatorio;
import br.edu.lanchonete.repository.RelatorioRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
public class RelatorioService {

    private final RelatorioRepository repository;

    public RelatorioService(RelatorioRepository repository) {
        this.repository = repository;
    }

    public List<ItemRelatorio> itens(String termo, BigDecimal precoMin) {
        String padrao;
        if (termo == null || termo.isBlank()) {
            padrao = "%%";
        } else if (termo.contains("%")) {
            padrao = termo;
        } else {
            padrao = "%" + termo + "%";
        }
        return repository.itens(padrao, precoMin);
    }

    public List<PedidoStatusRelatorio> pedidosPorStatus() {
        return repository.pedidosPorStatus();
    }

    public List<PedidoDetalhado> pedidosDetalhados() {
        return repository.pedidosDetalhados();
    }
}

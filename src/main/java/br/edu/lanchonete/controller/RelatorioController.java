package br.edu.lanchonete.controller;

import br.edu.lanchonete.dto.ItemRelatorio;
import br.edu.lanchonete.dto.PedidoDetalhado;
import br.edu.lanchonete.dto.PedidoStatusRelatorio;
import br.edu.lanchonete.repository.RelatorioRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/relatorios")
public class RelatorioController {

    private final RelatorioRepository repository;

    public RelatorioController(RelatorioRepository repository) {
        this.repository = repository;
    }

    @GetMapping("/itens")
    public List<ItemRelatorio> itens(
            @RequestParam(required = false, defaultValue = "") String termo,
            @RequestParam(required = false, defaultValue = "0") BigDecimal precoMin) {
        String padrao = termo.contains("%") ? termo : "%" + termo + "%";
        return repository.itens(padrao, precoMin);
    }

    @GetMapping("/pedidos-por-status")
    public List<PedidoStatusRelatorio> pedidosPorStatus() {
        return repository.pedidosPorStatus();
    }

    @GetMapping("/pedidos-detalhados")
    public List<PedidoDetalhado> pedidosDetalhados() {
        return repository.pedidosDetalhados();
    }
}

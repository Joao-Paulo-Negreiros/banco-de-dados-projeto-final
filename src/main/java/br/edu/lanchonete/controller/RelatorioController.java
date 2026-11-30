package br.edu.lanchonete.controller;

import br.edu.lanchonete.dto.ItemRelatorio;
import br.edu.lanchonete.dto.PedidoDetalhado;
import br.edu.lanchonete.dto.PedidoStatusRelatorio;
import br.edu.lanchonete.service.RelatorioService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/relatorios")
public class RelatorioController {

    private final RelatorioService service;

    public RelatorioController(RelatorioService service) {
        this.service = service;
    }

    @GetMapping("/itens")
    public List<ItemRelatorio> itens(
            @RequestParam(required = false, defaultValue = "") String termo,
            @RequestParam(required = false, defaultValue = "0") BigDecimal precoMin) {
        return service.itens(termo, precoMin);
    }

    @GetMapping("/pedidos-por-status")
    public List<PedidoStatusRelatorio> pedidosPorStatus() {
        return service.pedidosPorStatus();
    }

    @GetMapping("/pedidos-detalhados")
    public List<PedidoDetalhado> pedidosDetalhados() {
        return service.pedidosDetalhados();
    }
}

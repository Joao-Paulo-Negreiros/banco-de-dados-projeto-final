package br.edu.lanchonete.controller;

import br.edu.lanchonete.dto.ClienteConsumo;
import br.edu.lanchonete.dto.ClienteSemEndereco;
import br.edu.lanchonete.dto.EntregadorResumo;
import br.edu.lanchonete.dto.FaturamentoMensal;
import br.edu.lanchonete.dto.FormaPagamentoResumo;
import br.edu.lanchonete.dto.PedidoParado;
import br.edu.lanchonete.dto.PratoNaoPedido;
import br.edu.lanchonete.dto.PratoVendido;
import br.edu.lanchonete.dto.TempoEntrega;
import br.edu.lanchonete.service.RelatorioAdministrativoService;
import jakarta.validation.constraints.Min;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@Validated
@RestController
@RequestMapping("/api/relatorios/administrativos")
public class RelatorioAdministrativoController {

    private final RelatorioAdministrativoService service;

    public RelatorioAdministrativoController(RelatorioAdministrativoService service) {
        this.service = service;
    }

    @GetMapping("/faturamento-mensal")
    public List<FaturamentoMensal> faturamentoMensal() {
        return service.faturamentoMensal();
    }

    @GetMapping("/pratos-mais-vendidos")
    public List<PratoVendido> pratosMaisVendidos() {
        return service.pratosMaisVendidos();
    }

    @GetMapping("/pratos-nunca-pedidos")
    public List<PratoNaoPedido> pratosNuncaPedidos() {
        return service.pratosNuncaPedidos();
    }

    @GetMapping("/clientes-consumo")
    public List<ClienteConsumo> clientesConsumo() {
        return service.clientesConsumo();
    }

    @GetMapping("/pedidos-parados")
    public List<PedidoParado> pedidosParados(
            @RequestParam(defaultValue = "1") @Min(value = 1, message = "horas deve ser maior que zero") int horas) {
        return service.pedidosParados(horas);
    }

    @GetMapping("/tempo-medio-entrega")
    public List<TempoEntrega> tempoMedioEntrega() {
        return service.tempoMedioEntrega();
    }

    @GetMapping("/entregadores")
    public List<EntregadorResumo> entregadores() {
        return service.entregadores();
    }

    @GetMapping("/formas-pagamento")
    public List<FormaPagamentoResumo> formasPagamento() {
        return service.formasPagamento();
    }

    @GetMapping("/clientes-sem-endereco")
    public List<ClienteSemEndereco> clientesSemEndereco() {
        return service.clientesSemEndereco();
    }
}

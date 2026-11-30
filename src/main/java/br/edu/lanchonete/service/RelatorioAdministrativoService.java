package br.edu.lanchonete.service;

import br.edu.lanchonete.dto.ClienteConsumo;
import br.edu.lanchonete.dto.ClienteSemEndereco;
import br.edu.lanchonete.dto.EntregadorResumo;
import br.edu.lanchonete.dto.FaturamentoMensal;
import br.edu.lanchonete.dto.FormaPagamentoResumo;
import br.edu.lanchonete.dto.PedidoParado;
import br.edu.lanchonete.dto.PratoNaoPedido;
import br.edu.lanchonete.dto.PratoVendido;
import br.edu.lanchonete.dto.TempoEntrega;
import br.edu.lanchonete.repository.RelatorioAdministrativoRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RelatorioAdministrativoService {

    private final RelatorioAdministrativoRepository repository;

    public RelatorioAdministrativoService(RelatorioAdministrativoRepository repository) {
        this.repository = repository;
    }

    public List<FaturamentoMensal> faturamentoMensal() {
        return repository.faturamentoMensal();
    }

    public List<PratoVendido> pratosMaisVendidos() {
        return repository.pratosMaisVendidos();
    }

    public List<PratoNaoPedido> pratosNuncaPedidos() {
        return repository.pratosNuncaPedidos();
    }

    public List<ClienteConsumo> clientesConsumo() {
        return repository.clientesConsumo();
    }

    public List<PedidoParado> pedidosParados(int horas) {
        return repository.pedidosParados(horas);
    }

    public List<TempoEntrega> tempoMedioEntrega() {
        return repository.tempoMedioEntrega();
    }

    public List<EntregadorResumo> entregadores() {
        return repository.entregadores();
    }

    public List<FormaPagamentoResumo> formasPagamento() {
        return repository.formasPagamento();
    }

    public List<ClienteSemEndereco> clientesSemEndereco() {
        return repository.clientesSemEndereco();
    }
}

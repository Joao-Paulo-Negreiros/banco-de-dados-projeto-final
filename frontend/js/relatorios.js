// Tela de Relatórios: consultas com WHERE/LIKE, agregações e JOIN.
import { api } from './api.js';
import { SQL, preencher, mostrarSql } from './sql.js';
import { esc, reais, dataHora, mesAno, duracao, rotulo, carregando, falha } from './ui.js';

const R = SQL.relatorios;
const A = SQL.administrativos;

const ABAS = [
  { id: 'itens', nome: 'Buscar pratos', recursos: ['WHERE', 'ILIKE', 'ORDER BY'], desenhar: abaItens },
  { id: 'status', nome: 'Pedidos por status', recursos: ['COUNT', 'MIN', 'MAX', 'SUM', 'GROUP BY'], desenhar: abaStatus },
  { id: 'detalhados', nome: 'Pedidos detalhados', recursos: ['JOIN', 'LEFT JOIN', '6 tabelas'], desenhar: abaDetalhados },
  { id: 'admin', nome: 'Administrativos', recursos: ['9 consultas extras'], desenhar: abaAdmin },
];
let abaAtual = 'itens';

export async function telaRelatorios(raiz) {
  raiz.innerHTML = `
    <header class="topo">
      <div>
        <h1>Relatórios</h1>
        <p class="topo-desc">Consultas de leitura sobre todas as tabelas. O comando de cada uma aparece no quadro de SQL.</p>
      </div>
    </header>
    <div class="abas" role="tablist">
      ${ABAS.map((a) => `<button role="tab" class="aba" data-aba="${a.id}">${esc(a.nome)}</button>`).join('')}
    </div>
    <div id="aba-conteudo" class="aba-conteudo" role="tabpanel"></div>`;

  raiz.querySelectorAll('[data-aba]').forEach((b) => {
    b.onclick = () => { abaAtual = b.dataset.aba; trocarAba(raiz); };
  });
  trocarAba(raiz);
}

function trocarAba(raiz) {
  raiz.querySelectorAll('[data-aba]').forEach((b) =>
    b.setAttribute('aria-selected', String(b.dataset.aba === abaAtual)));
  const aba = ABAS.find((a) => a.id === abaAtual);
  const el = raiz.querySelector('#aba-conteudo');
  el.innerHTML = `<p class="recursos">Usa ${aba.recursos.map((r) => `<span class="chip">${esc(r)}</span>`).join('')}</p><div id="aba-corpo"></div>`;
  aba.desenhar(el.querySelector('#aba-corpo'));
}

function tabela(colunas, linhas, vazio, classe = '') {
  if (!linhas.length) return `<p class="vazio">${esc(vazio)}</p>`;
  return `
    <div class="tabela-rolagem ${classe}">
      <table class="tabela">
        <thead><tr>${colunas.map((c) => `<th class="${c.num ? 'num' : ''}">${esc(c.titulo)}</th>`).join('')}</tr></thead>
        <tbody>
          ${linhas.map((l) => `<tr>${colunas.map((c) =>
            `<td class="${c.num ? 'num' : ''}${c.forte ? ' forte' : ''}">${c.html ? c.valor(l) : esc(c.valor(l))}</td>`).join('')}</tr>`).join('')}
        </tbody>
      </table>
    </div>`;
}

// 1) WHERE + LIKE
function abaItens(el) {
  el.innerHTML = `
    <form class="filtros" id="form-itens">
      <label>Nome contém
        <input name="termo" placeholder="ex.: hamburger" autocomplete="off">
      </label>
      <label>Preço mínimo (R$)
        <input name="precoMin" type="number" min="0" step="0.01" value="0">
      </label>
      <button class="btn btn-pri" type="submit">Buscar</button>
    </form>
    <div id="res-itens"></div>`;
  const form = el.querySelector('#form-itens');
  const buscar = async () => {
    const out = el.querySelector('#res-itens');
    carregando(out);
    const termo = form.termo.value.trim();
    const precoMin = form.precoMin.value === '' ? 0 : +form.precoMin.value;
    try {
      const linhas = await api.relatorioItens(termo, precoMin);
      const padrao = termo.includes('%') ? termo : `%${termo}%`;
      mostrarSql(R.origem, preencher(R.ITENS, { termo: padrao, precoMin }), `${linhas.length} linha(s) retornada(s)`);
      out.innerHTML = tabela([
        { titulo: 'Código', valor: (l) => l.codigoItem, num: true },
        { titulo: 'Prato', valor: (l) => l.nomePrato, forte: true },
        { titulo: 'Preço', valor: (l) => reais(l.preco), num: true },
      ], linhas, 'Nenhum prato disponível com esse nome e preço.', 'compacta');
    } catch (e) { falha(out, e); }
  };
  form.onsubmit = (ev) => { ev.preventDefault(); buscar(); };
  buscar();
}

// 2) Agregações
async function abaStatus(el) {
  carregando(el);
  try {
    const linhas = await api.pedidosPorStatus();
    mostrarSql(R.origem, R.PEDIDOS_POR_STATUS, `${linhas.length} grupo(s)`);
    const maior = Math.max(...linhas.map((l) => l.totalFaturado), 1);
    el.innerHTML = tabela([
      { titulo: 'Status', valor: (l) => rotulo(l.status), forte: true },
      { titulo: 'Pedidos (COUNT)', valor: (l) => l.totalPedidos, num: true },
      { titulo: 'Menor (MIN)', valor: (l) => reais(l.menorValor), num: true },
      { titulo: 'Maior (MAX)', valor: (l) => reais(l.maiorValor), num: true },
      { titulo: 'Total (SUM)', html: true, num: true, valor: (l) =>
        `<span class="barra-celula"><span class="barra" style="width:${Math.round((l.totalFaturado / maior) * 120)}px"></span>${esc(reais(l.totalFaturado))}</span>` },
    ], linhas, 'Ainda não há pedidos.', 'compacta');
  } catch (e) { falha(el, e); }
}

// 3) JOIN
async function abaDetalhados(el) {
  carregando(el);
  try {
    const linhas = await api.pedidosDetalhados();
    mostrarSql(R.origem, R.PEDIDOS_DETALHADOS, `${linhas.length} linha(s) retornada(s)`);
    el.innerHTML = tabela([
      { titulo: 'Pedido', valor: (l) => '#' + l.codigoPedido, num: true },
      { titulo: 'Data', valor: (l) => dataHora(l.data) },
      { titulo: 'Cliente', valor: (l) => l.cliente, forte: true },
      { titulo: 'Endereço', valor: (l) => [l.rua && `${l.rua}, ${l.numero || 's/n'}`, l.bairro].filter(Boolean).join(' – ') || '—' },
      { titulo: 'Status', html: true, valor: (l) => `<span class="estado estado-${esc(l.statusPedido)}">${esc(rotulo(l.statusPedido))}</span>` },
      { titulo: 'Entrega', valor: (l) => rotulo(l.statusEntrega) },
      { titulo: 'Entregador', valor: (l) => l.entregador || '—' },
      { titulo: 'Pagamento', valor: (l) => rotulo(l.formaPagamento) },
      { titulo: 'Total', valor: (l) => reais(l.valorTotal), num: true },
    ], linhas, 'Ainda não há pedidos.');
  } catch (e) { falha(el, e); }
}

// 4) Relatórios administrativos
const ADMIN = [
  { rota: 'faturamento-mensal', nome: 'Faturamento por mês', cols: [
    { titulo: 'Mês', valor: (l) => mesAno(l.mes) },
    { titulo: 'Pedidos', valor: (l) => l.pedidos, num: true },
    { titulo: 'Faturado', valor: (l) => reais(l.faturado), num: true }] },
  { rota: 'pratos-mais-vendidos', nome: 'Pratos mais vendidos', cols: [
    { titulo: 'Prato', valor: (l) => l.nomePrato },
    { titulo: 'Unid.', valor: (l) => l.unidades, num: true },
    { titulo: 'Receita', valor: (l) => reais(l.receita), num: true }] },
  { rota: 'clientes-consumo', nome: 'Clientes que mais compram', cols: [
    { titulo: 'Cliente', valor: (l) => l.nome },
    { titulo: 'Pedidos', valor: (l) => l.pedidos, num: true },
    { titulo: 'Gasto', valor: (l) => reais(l.totalGasto), num: true }] },
  { rota: 'formas-pagamento', nome: 'Formas de pagamento', cols: [
    { titulo: 'Forma', valor: (l) => rotulo(l.forma) },
    { titulo: 'Qtd.', valor: (l) => l.pagamentos, num: true },
    { titulo: 'Total', valor: (l) => reais(l.total), num: true }] },
  { rota: 'entregadores', nome: 'Entregadores', cols: [
    { titulo: 'Entregador', valor: (l) => l.nome },
    { titulo: 'Entregas', valor: (l) => l.entregas, num: true },
    { titulo: 'Concluídas', valor: (l) => l.entregues, num: true }] },
  { rota: 'tempo-medio-entrega', nome: 'Tempo de entrega', cols: [
    { titulo: 'Concluídas', valor: (l) => l.concluidas, num: true },
    { titulo: 'Média', valor: (l) => duracao(l.tempoMedio), num: true },
    { titulo: 'Mais lenta', valor: (l) => duracao(l.maisLenta), num: true }] },
  { rota: 'pedidos-parados', nome: 'Pedidos parados há mais de 1 h', params: { horas: 1 }, cols: [
    { titulo: 'Pedido', valor: (l) => '#' + l.codigoPedido, num: true },
    { titulo: 'Status', valor: (l) => rotulo(l.status) },
    { titulo: 'Parado há', valor: (l) => duracao(l.paradoA), num: true }] },
  { rota: 'pratos-nunca-pedidos', nome: 'Pratos nunca pedidos', cols: [
    { titulo: 'Cód.', valor: (l) => l.codigoItem, num: true },
    { titulo: 'Prato', valor: (l) => l.nomePrato },
    { titulo: 'Preço', valor: (l) => reais(l.preco), num: true }] },
  { rota: 'clientes-sem-endereco', nome: 'Clientes sem endereço', cols: [
    { titulo: 'Cód.', valor: (l) => l.codigoCliente, num: true },
    { titulo: 'Cliente', valor: (l) => l.nome },
    { titulo: 'Telefone', valor: (l) => l.telefone || '—' }] },
];

function abaAdmin(el) {
  el.innerHTML = `<div class="grade-admin">${ADMIN.map((r) => `
    <section class="painel" id="adm-${r.rota}">
      <header class="painel-topo">
        <h2>${esc(r.nome)}</h2>
        <button class="link" data-sql="${r.rota}">Ver SQL</button>
      </header>
      <div class="painel-corpo"><p class="vazio">Carregando…</p></div>
    </section>`).join('')}</div>`;

  el.querySelectorAll('[data-sql]').forEach((b) => {
    b.onclick = () => {
      const r = ADMIN.find((x) => x.rota === b.dataset.sql);
      mostrarSql(A.origem, preencher(A[r.rota], r.params || {}));
    };
  });

  for (const r of ADMIN) {
    const corpo = el.querySelector(`#adm-${r.rota} .painel-corpo`);
    api.administrativo(r.rota, r.params)
      .then((linhas) => { corpo.innerHTML = tabela(r.cols, linhas, 'Nada para mostrar.'); })
      .catch((e) => falha(corpo, e));
  }
  mostrarSql(A.origem, '-- Clique em "Ver SQL" em qualquer painel para ver a consulta.');
}

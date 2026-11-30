// Utilidades de tela: formatação, avisos e janela (modal).

export function esc(valor) {
  return String(valor ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
export const reais = (v) => (v === null || v === undefined ? '—' : moeda.format(v));

export function dataHora(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d)) return iso;
  return d.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function mesAno(iso) {
  if (!iso) return '—';
  const [a, m] = iso.split('-');
  const nomes = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  return `${nomes[+m - 1]}/${a}`;
}

// "PT3H50M46.3S" -> "3 h 50 min"
export function duracao(iso) {
  if (!iso) return '—';
  const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:([\d.]+)S)?/.exec(iso);
  if (!m) return iso;
  const h = +(m[1] || 0), min = +(m[2] || 0), s = Math.round(+(m[3] || 0));
  const partes = [];
  if (h) partes.push(h + ' h');
  if (min) partes.push(min + ' min');
  if (!h && !min) partes.push(s + ' s');
  return partes.join(' ');
}

const ROTULOS = {
  aberto: 'Aberto', em_preparo: 'Em preparo', saiu_para_entrega: 'Saiu para entrega',
  finalizado: 'Finalizado', cancelado: 'Cancelado',
  pendente: 'Pendente', em_transito: 'Em trânsito', entregue: 'Entregue',
  dinheiro: 'Dinheiro', pix: 'Pix', credito: 'Crédito', debito: 'Débito',
};
export const rotulo = (v) => (v ? ROTULOS[v] || v : '—');

// Avisos no canto da tela
export function avisar(texto, tipo = 'ok') {
  const caixa = document.getElementById('avisos');
  const el = document.createElement('div');
  el.className = 'aviso aviso-' + tipo;
  el.textContent = texto;
  caixa.appendChild(el);
  setTimeout(() => el.classList.add('saindo'), 4200);
  setTimeout(() => el.remove(), 4600);
}

// Janela modal genérica. `montar` recebe o <form> e devolve nada.
// `aoConfirmar` recebe os dados e pode lançar erro (a janela continua aberta).
export function abrirJanela({ titulo, corpo, botao, perigo = false, aoConfirmar }) {
  const janela = document.getElementById('janela');
  const form = document.getElementById('janela-form');
  form.innerHTML = `
    <h2 class="janela-titulo">${esc(titulo)}</h2>
    <div class="janela-conteudo">${corpo}</div>
    <p class="janela-erro" role="alert" hidden></p>
    <div class="janela-acoes">
      <button type="button" class="btn btn-sec" data-cancelar>Cancelar</button>
      <button type="submit" class="btn ${perigo ? 'btn-perigo' : 'btn-pri'}" data-confirmar>${esc(botao)}</button>
    </div>`;

  const erro = form.querySelector('.janela-erro');
  const confirmar = form.querySelector('[data-confirmar]');
  form.querySelector('[data-cancelar]').onclick = () => janela.close();

  form.onsubmit = async (ev) => {
    ev.preventDefault();
    erro.hidden = true;
    form.querySelectorAll('.campo-erro').forEach((e) => (e.textContent = ''));
    form.querySelectorAll('[aria-invalid]').forEach((e) => e.removeAttribute('aria-invalid'));
    confirmar.disabled = true;
    try {
      await aoConfirmar(new FormData(form), form);
      janela.close();
    } catch (e) {
      mostrarErrosNoForm(form, e);
    } finally {
      confirmar.disabled = false;
    }
  };

  janela.showModal();
  const primeiro = form.querySelector('input, select, textarea');
  (primeiro || confirmar).focus();
  return form;
}

// Coloca os erros de validação (campos) embaixo de cada input.
export function mostrarErrosNoForm(form, e) {
  const erro = form.querySelector('.janela-erro');
  let algumCampo = false;
  if (e.campos) {
    for (const [campo, msg] of Object.entries(e.campos)) {
      const alvo = form.querySelector(`[data-erro="${campo}"]`);
      const input = form.querySelector(`[name="${campo}"]`);
      if (alvo) { alvo.textContent = msg; algumCampo = true; }
      if (input) input.setAttribute('aria-invalid', 'true');
    }
  }
  if (!algumCampo || e.status !== 400) {
    erro.textContent = e.message;
    erro.hidden = false;
  }
}

export function carregando(el) {
  el.innerHTML = '<p class="vazio">Carregando…</p>';
}

export function falha(el, e) {
  el.innerHTML = `<p class="vazio vazio-erro">${esc(e.message)}</p>`;
}

// Ponto de entrada: troca de telas pelo endereço (#/cardapio, #/categorias, #/relatorios).
import { api } from './api.js';
import { telaCardapio } from './cardapio.js';
import { telaCategorias } from './categorias.js';
import { telaRelatorios } from './relatorios.js';

const TELAS = {
  cardapio: telaCardapio,
  categorias: telaCategorias,
  relatorios: telaRelatorios,
};

function rotaAtual() {
  const nome = location.hash.replace('#/', '');
  return TELAS[nome] ? nome : 'cardapio';
}

async function navegar() {
  const rota = rotaAtual();
  document.querySelectorAll('[data-rota]').forEach((a) => {
    if (a.dataset.rota === rota) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  const pagina = document.getElementById('pagina');
  await TELAS[rota](pagina);
}

async function verificarApi() {
  const el = document.getElementById('status-api');
  try {
    await api.listarCategorias();
    el.textContent = 'API conectada';
    el.className = 'status-api ok';
  } catch (e) {
    el.textContent = 'API fora do ar';
    el.title = e.message;
    el.className = 'status-api erro';
  }
}

// Mostrar/ocultar o quadro de SQL
const botao = document.getElementById('sql-alternar');
botao.onclick = () => {
  const quadro = document.getElementById('quadro-sql');
  const aberto = quadro.classList.toggle('recolhido') === false;
  botao.textContent = aberto ? 'Ocultar' : 'Mostrar';
  botao.setAttribute('aria-expanded', String(aberto));
};

window.addEventListener('hashchange', navegar);
verificarApi();
navegar();

// Comunicação com a API REST. Toda chamada passa por aqui.

const BASE = window.API_URL || 'http://localhost:8080';

// Erro padronizado para as telas: status HTTP, mensagem e erros por campo.
export class ErroApi extends Error {
  constructor(status, mensagem, campos) {
    super(mensagem);
    this.status = status;
    this.campos = campos || null;
  }
}

async function requisitar(metodo, caminho, corpo) {
  let resposta;
  try {
    resposta = await fetch(BASE + caminho, {
      method: metodo,
      headers: corpo ? { 'Content-Type': 'application/json' } : {},
      body: corpo ? JSON.stringify(corpo) : undefined,
    });
  } catch {
    throw new ErroApi(0, 'Não foi possível falar com a API. Confira se ela está rodando em ' + BASE + '.');
  }

  if (resposta.status === 204) return null;

  let dados = null;
  try { dados = await resposta.json(); } catch { /* resposta sem corpo */ }

  if (!resposta.ok) {
    // A API tem dois formatos de erro: o dela (com message/campos) e o do Spring (sem message).
    const mensagem = dados && dados.message
      ? dados.message
      : mensagemGenerica(resposta.status);
    throw new ErroApi(resposta.status, mensagem, dados && dados.campos);
  }
  return dados;
}

function mensagemGenerica(status) {
  if (status === 400) return 'A requisição tem um valor inválido.';
  if (status === 404) return 'Registro não encontrado.';
  if (status === 409) return 'Conflito de integridade de dados.';
  return 'Erro inesperado na API (HTTP ' + status + ').';
}

function consulta(params) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') p.set(k, v);
  }
  const s = p.toString();
  return s ? '?' + s : '';
}

export const api = {
  // Categorias
  listarCategorias: () => requisitar('GET', '/api/categorias'),
  criarCategoria: (nome) => requisitar('POST', '/api/categorias', { nome }),
  atualizarCategoria: (id, nome) => requisitar('PUT', `/api/categorias/${id}`, { nome }),
  excluirCategoria: (id) => requisitar('DELETE', `/api/categorias/${id}`),

  // Cardápio
  listarCardapio: (filtros = {}) => requisitar('GET', '/api/cardapio' + consulta(filtros)),
  buscarItem: (id) => requisitar('GET', `/api/cardapio/${id}`),
  criarItem: (item) => requisitar('POST', '/api/cardapio', item),
  atualizarItem: (id, item) => requisitar('PUT', `/api/cardapio/${id}`, item),
  excluirItem: (id) => requisitar('DELETE', `/api/cardapio/${id}`),

  // Relatórios
  relatorioItens: (termo, precoMin) => requisitar('GET', '/api/relatorios/itens' + consulta({ termo, precoMin })),
  pedidosPorStatus: () => requisitar('GET', '/api/relatorios/pedidos-por-status'),
  pedidosDetalhados: () => requisitar('GET', '/api/relatorios/pedidos-detalhados'),
  administrativo: (rota, params = {}) => requisitar('GET', '/api/relatorios/administrativos/' + rota + consulta(params)),
};

// Tela do Cardápio: CRUD completo da tabela `cardapio`.
import { api } from './api.js';
import { SQL, preencher, mostrarSql } from './sql.js';
import { esc, reais, avisar, abrirJanela, carregando, falha } from './ui.js';

const S = SQL.cardapio;
let categorias = [];
let filtros = { categoriaId: '', disponivel: '' };

export async function telaCardapio(raiz) {
  raiz.innerHTML = `
    <header class="topo">
      <div>
        <h1>Cardápio</h1>
        <p class="topo-desc">Pratos à venda, com preço e categoria. Cada mudança aqui grava direto na tabela <code>cardapio</code>.</p>
      </div>
      <button class="btn btn-pri" id="novo-item">Novo prato</button>
    </header>

    <form class="filtros" id="filtros" aria-label="Filtrar cardápio">
      <label>Categoria
        <select name="categoriaId" id="filtro-categoria"><option value="">Todas</option></select>
      </label>
      <label>Situação
        <select name="disponivel">
          <option value="">Todos</option>
          <option value="true">Disponíveis</option>
          <option value="false">Indisponíveis</option>
        </select>
      </label>
      <span class="filtros-total" id="total-itens"></span>
    </form>

    <div id="lista-cardapio" class="menu-impresso"></div>`;

  raiz.querySelector('#novo-item').onclick = () => abrirFormulario();
  const form = raiz.querySelector('#filtros');
  form.categoriaId.value = filtros.categoriaId;
  form.disponivel.value = filtros.disponivel;
  form.onchange = () => {
    filtros = { categoriaId: form.categoriaId.value, disponivel: form.disponivel.value };
    carregarLista();
  };

  try {
    categorias = await api.listarCategorias();
    const sel = raiz.querySelector('#filtro-categoria');
    sel.insertAdjacentHTML('beforeend', categorias.map((c) =>
      `<option value="${c.id}">${esc(c.nome)}</option>`).join(''));
    sel.value = filtros.categoriaId;
  } catch { /* a lista mostra o erro */ }

  await carregarLista();
}

// mostrarConsulta=false mantém no quadro o INSERT/UPDATE/DELETE que acabou de rodar.
async function carregarLista(mostrarConsulta = true) {
  const lista = document.getElementById('lista-cardapio');
  if (!lista) return;
  carregando(lista);
  try {
    const itens = await api.listarCardapio(filtros);
    if (mostrarConsulta) mostrarSql(S.origem, preencher(S.LISTAR, {
      categoriaId: filtros.categoriaId ? +filtros.categoriaId : null,
      disponivel: filtros.disponivel === '' ? null : filtros.disponivel === 'true',
    }), `${itens.length} linha(s) retornada(s)`);
    desenhar(lista, itens);
  } catch (e) {
    falha(lista, e);
  }
}

function desenhar(lista, itens) {
  document.getElementById('total-itens').textContent =
    itens.length === 1 ? '1 prato' : `${itens.length} pratos`;

  if (!itens.length) {
    lista.innerHTML = `<p class="vazio">Nenhum prato com esses filtros. Mude os filtros ou cadastre um prato novo.</p>`;
    return;
  }

  // Agrupa por categoria, mantendo a ordem de código.
  const grupos = new Map();
  for (const it of itens) {
    if (!grupos.has(it.categoriaNome)) grupos.set(it.categoriaNome, []);
    grupos.get(it.categoriaNome).push(it);
  }

  lista.innerHTML = [...grupos].map(([nome, pratos]) => `
    <section class="menu-grupo">
      <h2 class="menu-categoria">${esc(nome)}</h2>
      <ul class="menu-itens">
        ${pratos.map(linha).join('')}
      </ul>
    </section>`).join('');

  lista.querySelectorAll('[data-editar]').forEach((b) => {
    b.onclick = () => abrirFormulario(itens.find((i) => i.codigoItem === +b.dataset.editar));
  });
  lista.querySelectorAll('[data-excluir]').forEach((b) => {
    b.onclick = () => confirmarExclusao(itens.find((i) => i.codigoItem === +b.dataset.excluir));
  });
}

function linha(it) {
  return `
    <li class="menu-item${it.disponivel ? '' : ' fora'}">
      <div class="menu-linha">
        <span class="menu-nome">${esc(it.nomePrato)}</span>
        <span class="menu-pontos" aria-hidden="true"></span>
        <span class="menu-preco">${reais(it.preco)}</span>
      </div>
      <div class="menu-detalhe">
        <span class="menu-desc">${esc(it.descricao || 'Sem descrição')}</span>
        <span class="menu-cod">cód. ${it.codigoItem}</span>
        ${it.disponivel ? '' : '<span class="selo">Indisponível</span>'}
        <span class="menu-acoes">
          <button class="link" data-editar="${it.codigoItem}">Editar</button>
          <button class="link link-perigo" data-excluir="${it.codigoItem}">Excluir</button>
        </span>
      </div>
    </li>`;
}

function abrirFormulario(item) {
  const editando = Boolean(item);
  const opcoes = categorias.map((c) =>
    `<option value="${c.id}" ${item && item.categoriaId === c.id ? 'selected' : ''}>${esc(c.nome)}</option>`).join('');

  abrirJanela({
    titulo: editando ? `Editar prato #${item.codigoItem}` : 'Novo prato',
    botao: editando ? 'Salvar alterações' : 'Cadastrar prato',
    corpo: `
      <label class="campo">Nome do prato
        <input name="nomePrato" maxlength="100" required value="${esc(item?.nomePrato)}">
        <span class="campo-erro" data-erro="nomePrato"></span>
      </label>
      <label class="campo">Categoria
        <select name="categoriaId" required>
          ${editando ? '' : '<option value="">Escolha…</option>'}${opcoes}
        </select>
        <span class="campo-erro" data-erro="categoriaId"></span>
      </label>
      <label class="campo">Descrição <span class="opcional">opcional</span>
        <textarea name="descricao" maxlength="255" rows="2">${esc(item?.descricao)}</textarea>
        <span class="campo-erro" data-erro="descricao"></span>
      </label>
      <div class="campo-duplo">
        <label class="campo">Preço (R$)
          <input name="preco" type="number" min="0" step="0.01" inputmode="decimal" value="${item ? item.preco : ''}">
          <span class="campo-erro" data-erro="preco"></span>
        </label>
        <label class="campo-check">
          <input name="disponivel" type="checkbox" ${!item || item.disponivel ? 'checked' : ''}>
          Disponível para venda
        </label>
      </div>`,
    aoConfirmar: async (dados) => {
      const corpo = {
        categoriaId: dados.get('categoriaId') ? +dados.get('categoriaId') : null,
        nomePrato: dados.get('nomePrato').trim(),
        descricao: dados.get('descricao').trim() || null,
        preco: dados.get('preco') === '' ? null : +dados.get('preco'),
        disponivel: dados.get('disponivel') === 'on',
      };
      const sql = preencher(editando ? S.ATUALIZAR : S.INSERIR, { ...corpo, id: item?.codigoItem });
      try {
        if (editando) {
          await api.atualizarItem(item.codigoItem, corpo);
          mostrarSql(S.origem, sql, '1 linha alterada');
          avisar(`Prato "${corpo.nomePrato}" salvo.`);
        } else {
          const novo = await api.criarItem(corpo);
          mostrarSql(S.origem, sql, `1 linha inserida — codigo_item = ${novo.codigoItem}`);
          avisar(`Prato "${novo.nomePrato}" cadastrado com o código ${novo.codigoItem}.`);
        }
      } catch (e) {
        if (e.status === 409) {
          mostrarSql(S.origem, sql, 'ERRO: viola uq_cardapio_categoria_nome (UNIQUE categoria_id, nome_prato)');
          e.message = 'Já existe um prato com esse nome nessa categoria.';
        }
        throw e;
      }
      await carregarLista(false);
    },
  });
}

function confirmarExclusao(item) {
  abrirJanela({
    titulo: `Excluir "${item.nomePrato}"?`,
    botao: 'Excluir prato',
    perigo: true,
    corpo: `<p>O prato <strong>#${item.codigoItem}</strong> sai do cardápio de vez. Se ele já foi vendido em algum pedido, o banco não deixa excluir.</p>`,
    aoConfirmar: async (_dados, form) => {
      const sql = preencher(S.EXCLUIR, { id: item.codigoItem });
      try {
        await api.excluirItem(item.codigoItem);
        mostrarSql(S.origem, sql, '1 linha removida');
        avisar(`Prato "${item.nomePrato}" excluído.`);
        await carregarLista(false);
      } catch (e) {
        if (e.status !== 409) throw e;
        mostrarSql(S.origem, sql,
          'ERRO: viola fk_itens_pedido_cardapio (ON DELETE RESTRICT)\n-- o prato aparece na tabela itens_pedido');
        form.querySelector('[data-confirmar]').hidden = true;
        if (item.disponivel) {
          oferecerIndisponivel(form, item);
          throw new Error('Esse prato já aparece em pedidos, então o banco bloqueia a exclusão (ON DELETE RESTRICT). Você pode tirá-lo de venda.');
        }
        throw new Error('Esse prato já aparece em pedidos, então o banco bloqueia a exclusão (ON DELETE RESTRICT). Ele já está fora de venda.');
      }
    },
  });
}

// Alternativa sugerida pela API quando a exclusão é bloqueada.
function oferecerIndisponivel(form, item) {
  const acoes = form.querySelector('.janela-acoes');
  form.querySelector('[data-confirmar]').hidden = true;
  if (acoes.querySelector('[data-indisponivel]')) return;
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'btn btn-pri';
  b.dataset.indisponivel = '';
  b.textContent = 'Marcar como indisponível';
  b.onclick = async () => {
    const corpo = {
      categoriaId: item.categoriaId, nomePrato: item.nomePrato,
      descricao: item.descricao, preco: item.preco, disponivel: false,
    };
    try {
      await api.atualizarItem(item.codigoItem, corpo);
      mostrarSql(S.origem, preencher(S.ATUALIZAR, { ...corpo, id: item.codigoItem }), '1 linha alterada');
      avisar(`"${item.nomePrato}" agora está indisponível.`);
      document.getElementById('janela').close();
      await carregarLista(false);
    } catch (e) {
      avisar(e.message, 'erro');
    }
  };
  acoes.appendChild(b);
}

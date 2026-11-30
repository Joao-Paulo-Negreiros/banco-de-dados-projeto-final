// Tela de Categorias: CRUD da tabela `categorias`.
import { api } from './api.js';
import { SQL, preencher, mostrarSql } from './sql.js';
import { esc, avisar, abrirJanela, carregando, falha } from './ui.js';

const S = SQL.categorias;

export async function telaCategorias(raiz) {
  raiz.innerHTML = `
    <header class="topo">
      <div>
        <h1>Categorias</h1>
        <p class="topo-desc">Seções do cardápio. Uma categoria só pode ser excluída quando não tem nenhum prato.</p>
      </div>
      <button class="btn btn-pri" id="nova-categoria">Nova categoria</button>
    </header>
    <div id="lista-categorias"></div>`;

  raiz.querySelector('#nova-categoria').onclick = () => abrirFormulario();
  await carregar();
}

async function carregar(mostrarConsulta = true) {
  const el = document.getElementById('lista-categorias');
  if (!el) return;
  carregando(el);
  try {
    const [cats, itens] = await Promise.all([api.listarCategorias(), api.listarCardapio()]);
    if (mostrarConsulta) mostrarSql(S.origem, S.LISTAR, `${cats.length} linha(s) retornada(s)`);
    const contagem = {};
    for (const i of itens) contagem[i.categoriaId] = (contagem[i.categoriaId] || 0) + 1;

    if (!cats.length) {
      el.innerHTML = '<p class="vazio">Nenhuma categoria cadastrada. Crie a primeira para começar o cardápio.</p>';
      return;
    }
    el.innerHTML = `
      <table class="tabela">
        <thead><tr><th class="num">Código</th><th>Nome</th><th class="num">Pratos</th><th><span class="sr">Ações</span></th></tr></thead>
        <tbody>
          ${cats.map((c) => `
            <tr>
              <td class="num">${c.id}</td>
              <td class="forte">${esc(c.nome)}</td>
              <td class="num">${contagem[c.id] || 0}</td>
              <td class="acoes">
                <button class="link" data-editar="${c.id}">Editar</button>
                <button class="link link-perigo" data-excluir="${c.id}">Excluir</button>
              </td>
            </tr>`).join('')}
        </tbody>
      </table>`;

    el.querySelectorAll('[data-editar]').forEach((b) => {
      b.onclick = () => abrirFormulario(cats.find((c) => c.id === +b.dataset.editar));
    });
    el.querySelectorAll('[data-excluir]').forEach((b) => {
      const cat = cats.find((c) => c.id === +b.dataset.excluir);
      b.onclick = () => confirmarExclusao(cat, contagem[cat.id] || 0);
    });
  } catch (e) {
    falha(el, e);
  }
}

function abrirFormulario(cat) {
  const editando = Boolean(cat);
  abrirJanela({
    titulo: editando ? `Renomear categoria #${cat.id}` : 'Nova categoria',
    botao: editando ? 'Salvar nome' : 'Criar categoria',
    corpo: `
      <label class="campo">Nome
        <input name="nome" maxlength="50" required value="${esc(cat?.nome)}">
        <span class="campo-erro" data-erro="nome"></span>
      </label>`,
    aoConfirmar: async (dados) => {
      const nome = dados.get('nome').trim();
      const sql = preencher(editando ? S.ATUALIZAR : S.INSERIR, { nome, id: cat?.id });
      try {
        if (editando) {
          await api.atualizarCategoria(cat.id, nome);
          mostrarSql(S.origem, sql, '1 linha alterada');
          avisar(`Categoria renomeada para "${nome}".`);
        } else {
          const nova = await api.criarCategoria(nome);
          mostrarSql(S.origem, sql, `1 linha inserida — id = ${nova.id}`);
          avisar(`Categoria "${nova.nome}" criada com o código ${nova.id}.`);
        }
      } catch (e) {
        if (e.status === 409) {
          mostrarSql(S.origem, sql, 'ERRO: viola uq_categorias_nome (UNIQUE nome)');
          e.message = `Já existe uma categoria chamada "${nome}".`;
        }
        throw e;
      }
      await carregar(false);
    },
  });
}

function confirmarExclusao(cat, pratos) {
  abrirJanela({
    titulo: `Excluir "${cat.nome}"?`,
    botao: 'Excluir categoria',
    perigo: true,
    corpo: pratos
      ? `<p>Essa categoria tem <strong>${pratos} prato(s)</strong>. O banco vai recusar a exclusão (ON DELETE RESTRICT). Mova ou exclua os pratos antes.</p>`
      : '<p>A categoria não tem pratos e pode ser excluída.</p>',
    aoConfirmar: async () => {
      const sql = preencher(S.EXCLUIR, { id: cat.id });
      try {
        await api.excluirCategoria(cat.id);
        mostrarSql(S.origem, sql, '1 linha removida');
        avisar(`Categoria "${cat.nome}" excluída.`);
        await carregar(false);
      } catch (e) {
        if (e.status === 409) {
          mostrarSql(S.origem, sql, 'ERRO: viola fk_cardapio_categoria (ON DELETE RESTRICT)');
          e.message = 'O banco bloqueou a exclusão: ainda há pratos nessa categoria.';
        }
        throw e;
      }
    },
  });
}

// Interface do módulo Books: GET, POST, PUT, PATCH e DELETE em /books.

const livroForm = document.getElementById('livro-form');
const livroFormTitulo = document.getElementById('livro-form-titulo');
const livroTituloInput = document.getElementById('livro-titulo');
const livroAutorInput = document.getElementById('livro-autor');
const livroAnoInput = document.getElementById('livro-ano');
const livroLidoInput = document.getElementById('livro-lido');
const livroSalvarBotao = document.getElementById('livro-salvar');
const livroCancelarBotao = document.getElementById('livro-cancelar');
const livrosLista = document.getElementById('livros-lista');

// id do livro em edição; null quando o formulário está cadastrando.
let livroEmEdicao = null;

// GET /books
async function carregarLivros() {
  try {
    const livros = await requisicao('GET', '/books');
    renderizarLivros(livros);
  } catch (erro) {
    livrosLista.replaceChildren(
      itemVazio('Não foi possível carregar os livros.'),
    );
    mostrarMensagem(erro.message, 'erro');
  }
}

function renderizarLivros(livros) {
  if (livros.length === 0) {
    livrosLista.replaceChildren(itemVazio('Nenhum livro cadastrado.'));
    return;
  }
  livrosLista.replaceChildren(...livros.map(criarItemLivro));
}

function criarItemLivro(livro) {
  const item = document.createElement('li');
  item.className = 'item';
  item.classList.toggle('feito', livro.read);

  // PATCH /books/:id ao marcar ou desmarcar.
  const caixa = document.createElement('input');
  caixa.type = 'checkbox';
  caixa.checked = livro.read;
  caixa.setAttribute('aria-label', 'Lido: ' + livro.title);
  caixa.addEventListener('change', () => alterarStatusLivro(livro, caixa));

  const texto = document.createElement('div');
  texto.className = 'item-texto';
  const titulo = document.createElement('div');
  titulo.className = 'item-titulo';
  titulo.textContent = livro.title;
  const detalhe = document.createElement('div');
  detalhe.className = 'item-detalhe';
  detalhe.textContent = livro.year
    ? livro.author + ', ' + livro.year
    : livro.author;
  texto.append(titulo, detalhe);

  const botoes = document.createElement('div');
  botoes.className = 'item-botoes';
  const editar = criarBotao('Editar', 'btn-secundario', () =>
    comBotaoOcupado(editar, () => editarLivro(livro.id)),
  );
  const excluir = criarBotao('Excluir', 'btn-perigo', () =>
    comBotaoOcupado(excluir, () => excluirLivro(livro)),
  );
  botoes.append(editar, excluir);

  item.append(caixa, texto, botoes);
  return item;
}

// POST /books (cadastro) ou PUT /books/:id (edição completa).
async function salvarLivro(evento) {
  evento.preventDefault();

  const livro = {
    title: livroTituloInput.value.trim(),
    author: livroAutorInput.value.trim(),
    read: livroLidoInput.checked,
  };
  if (livroAnoInput.value !== '') {
    livro.year = Number(livroAnoInput.value);
  }
  if (!livro.title || !livro.author) {
    mostrarMensagem('Informe o título e o autor do livro.', 'erro');
    (livro.title ? livroAutorInput : livroTituloInput).focus();
    return;
  }

  await comBotaoOcupado(livroSalvarBotao, async () => {
    try {
      if (livroEmEdicao) {
        await requisicao('PUT', '/books/' + livroEmEdicao, livro);
        mostrarMensagem('Livro atualizado.');
      } else {
        await requisicao('POST', '/books', livro);
        mostrarMensagem('Livro cadastrado.');
      }
      limparFormularioLivro();
      await carregarLivros();
    } catch (erro) {
      mostrarMensagem(erro.message, 'erro');
    }
  });
}

// GET /books/:id busca a versão atual antes de preencher o formulário.
async function editarLivro(id) {
  try {
    const livro = await requisicao('GET', '/books/' + id);
    livroEmEdicao = livro.id;
    livroTituloInput.value = livro.title;
    livroAutorInput.value = livro.author;
    livroAnoInput.value = livro.year ?? '';
    livroLidoInput.checked = livro.read;
    livroFormTitulo.textContent = 'Editar livro';
    livroSalvarBotao.textContent = 'Salvar alterações';
    livroCancelarBotao.hidden = false;
    livroTituloInput.focus();
  } catch (erro) {
    mostrarMensagem(erro.message, 'erro');
    await carregarLivros();
  }
}

// PATCH /books/:id envia só o campo alterado.
async function alterarStatusLivro(livro, caixa) {
  caixa.disabled = true;
  try {
    await requisicao('PATCH', '/books/' + livro.id, { read: caixa.checked });
    mostrarMensagem(
      caixa.checked
        ? 'Livro marcado como lido.'
        : 'Livro marcado como não lido.',
    );
  } catch (erro) {
    mostrarMensagem(erro.message, 'erro');
  }
  await carregarLivros();
}

// DELETE /books/:id
async function excluirLivro(livro) {
  if (!confirm('Excluir o livro "' + livro.title + '"?')) {
    return;
  }
  try {
    await requisicao('DELETE', '/books/' + livro.id);
    mostrarMensagem('Livro excluído.');
    if (livroEmEdicao === livro.id) {
      limparFormularioLivro();
    }
  } catch (erro) {
    mostrarMensagem(erro.message, 'erro');
  }
  await carregarLivros();
}

function limparFormularioLivro() {
  livroEmEdicao = null;
  livroForm.reset();
  livroFormTitulo.textContent = 'Novo livro';
  livroSalvarBotao.textContent = 'Cadastrar livro';
  livroCancelarBotao.hidden = true;
}

livroForm.addEventListener('submit', salvarLivro);
livroCancelarBotao.addEventListener('click', limparFormularioLivro);
document
  .getElementById('livros-atualizar')
  .addEventListener('click', carregarLivros);

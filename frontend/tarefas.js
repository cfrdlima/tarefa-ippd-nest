// Interface do módulo Tasks: GET, POST, PUT, PATCH e DELETE em /tasks.

const tarefaForm = document.getElementById('tarefa-form');
const tarefaFormTitulo = document.getElementById('tarefa-form-titulo');
const tarefaTituloInput = document.getElementById('tarefa-titulo');
const tarefaDescricaoInput = document.getElementById('tarefa-descricao');
const tarefaConcluidaInput = document.getElementById('tarefa-concluida');
const tarefaSalvarBotao = document.getElementById('tarefa-salvar');
const tarefaCancelarBotao = document.getElementById('tarefa-cancelar');
const tarefasLista = document.getElementById('tarefas-lista');

// id da tarefa em edição; null quando o formulário está cadastrando.
let tarefaEmEdicao = null;

// GET /tasks
async function carregarTarefas() {
  try {
    const tarefas = await requisicao('GET', '/tasks');
    renderizarTarefas(tarefas);
  } catch (erro) {
    tarefasLista.replaceChildren(
      itemVazio('Não foi possível carregar as tarefas.'),
    );
    mostrarMensagem(erro.message, 'erro');
  }
}

function renderizarTarefas(tarefas) {
  if (tarefas.length === 0) {
    tarefasLista.replaceChildren(itemVazio('Nenhuma tarefa cadastrada.'));
    return;
  }
  tarefasLista.replaceChildren(...tarefas.map(criarItemTarefa));
}

function criarItemTarefa(tarefa) {
  const item = document.createElement('li');
  item.className = 'item';
  item.classList.toggle('feito', tarefa.completed);

  // PATCH /tasks/:id ao marcar ou desmarcar.
  const caixa = document.createElement('input');
  caixa.type = 'checkbox';
  caixa.checked = tarefa.completed;
  caixa.setAttribute('aria-label', 'Concluída: ' + tarefa.title);
  caixa.addEventListener('change', () => alterarStatusTarefa(tarefa, caixa));

  const texto = document.createElement('div');
  texto.className = 'item-texto';
  const titulo = document.createElement('div');
  titulo.className = 'item-titulo';
  titulo.textContent = tarefa.title;
  texto.appendChild(titulo);
  if (tarefa.description) {
    const descricao = document.createElement('div');
    descricao.className = 'item-detalhe';
    descricao.textContent = tarefa.description;
    texto.appendChild(descricao);
  }

  const botoes = document.createElement('div');
  botoes.className = 'item-botoes';
  const editar = criarBotao('Editar', 'btn-secundario', () =>
    comBotaoOcupado(editar, () => editarTarefa(tarefa.id)),
  );
  const excluir = criarBotao('Excluir', 'btn-perigo', () =>
    comBotaoOcupado(excluir, () => excluirTarefa(tarefa)),
  );
  botoes.append(editar, excluir);

  item.append(caixa, texto, botoes);
  return item;
}

// POST /tasks (cadastro) ou PUT /tasks/:id (edição completa).
async function salvarTarefa(evento) {
  evento.preventDefault();

  const tarefa = {
    title: tarefaTituloInput.value.trim(),
    completed: tarefaConcluidaInput.checked,
  };
  const descricao = tarefaDescricaoInput.value.trim();
  if (descricao) {
    tarefa.description = descricao;
  }
  if (!tarefa.title) {
    mostrarMensagem('Informe o título da tarefa.', 'erro');
    tarefaTituloInput.focus();
    return;
  }

  await comBotaoOcupado(tarefaSalvarBotao, async () => {
    try {
      if (tarefaEmEdicao) {
        await requisicao('PUT', '/tasks/' + tarefaEmEdicao, tarefa);
        mostrarMensagem('Tarefa atualizada.');
      } else {
        await requisicao('POST', '/tasks', tarefa);
        mostrarMensagem('Tarefa cadastrada.');
      }
      limparFormularioTarefa();
      await carregarTarefas();
    } catch (erro) {
      mostrarMensagem(erro.message, 'erro');
    }
  });
}

// GET /tasks/:id busca a versão atual antes de preencher o formulário.
async function editarTarefa(id) {
  try {
    const tarefa = await requisicao('GET', '/tasks/' + id);
    tarefaEmEdicao = tarefa.id;
    tarefaTituloInput.value = tarefa.title;
    tarefaDescricaoInput.value = tarefa.description ?? '';
    tarefaConcluidaInput.checked = tarefa.completed;
    tarefaFormTitulo.textContent = 'Editar tarefa';
    tarefaSalvarBotao.textContent = 'Salvar alterações';
    tarefaCancelarBotao.hidden = false;
    tarefaTituloInput.focus();
  } catch (erro) {
    mostrarMensagem(erro.message, 'erro');
    await carregarTarefas();
  }
}

// PATCH /tasks/:id envia só o campo alterado.
async function alterarStatusTarefa(tarefa, caixa) {
  caixa.disabled = true;
  try {
    await requisicao('PATCH', '/tasks/' + tarefa.id, {
      completed: caixa.checked,
    });
    mostrarMensagem(caixa.checked ? 'Tarefa concluída.' : 'Tarefa reaberta.');
  } catch (erro) {
    mostrarMensagem(erro.message, 'erro');
  }
  await carregarTarefas();
}

// DELETE /tasks/:id
async function excluirTarefa(tarefa) {
  if (!confirm('Excluir a tarefa "' + tarefa.title + '"?')) {
    return;
  }
  try {
    await requisicao('DELETE', '/tasks/' + tarefa.id);
    mostrarMensagem('Tarefa excluída.');
    if (tarefaEmEdicao === tarefa.id) {
      limparFormularioTarefa();
    }
  } catch (erro) {
    mostrarMensagem(erro.message, 'erro');
  }
  await carregarTarefas();
}

function limparFormularioTarefa() {
  tarefaEmEdicao = null;
  tarefaForm.reset();
  tarefaFormTitulo.textContent = 'Nova tarefa';
  tarefaSalvarBotao.textContent = 'Cadastrar tarefa';
  tarefaCancelarBotao.hidden = true;
}

function itemVazio(texto) {
  const item = document.createElement('li');
  item.className = 'vazio';
  item.textContent = texto;
  return item;
}

tarefaForm.addEventListener('submit', salvarTarefa);
tarefaCancelarBotao.addEventListener('click', limparFormularioTarefa);
document
  .getElementById('tarefas-atualizar')
  .addEventListener('click', carregarTarefas);

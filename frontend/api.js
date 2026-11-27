// Endereço da API NestJS. Mude aqui se o backend rodar em outra porta.
const API_URL = 'http://localhost:3000';

// Faz uma requisição à API e devolve o JSON da resposta.
// Lança um Error com mensagem legível quando a API responde com erro
// ou quando não é possível conectar.
async function requisicao(metodo, caminho, corpo) {
  const opcoes = { method: metodo, headers: {} };
  if (corpo !== undefined) {
    opcoes.headers['Content-Type'] = 'application/json';
    opcoes.body = JSON.stringify(corpo);
  }

  let resposta;
  try {
    resposta = await fetch(API_URL + caminho, opcoes);
  } catch {
    throw new Error(
      'Não foi possível conectar à API em ' +
        API_URL +
        '. O servidor está rodando?',
    );
  }

  // DELETE responde 204, sem corpo.
  if (resposta.status === 204) {
    return null;
  }

  const dados = await resposta.json().catch(() => null);
  if (!resposta.ok) {
    throw new Error(mensagemDeErro(resposta.status, dados));
  }
  return dados;
}

// O ValidationPipe do Nest devolve "message" como texto ou como lista.
function mensagemDeErro(status, dados) {
  if (status === 404) {
    return 'Registro não encontrado. Ele pode ter sido excluído; atualize a lista.';
  }
  const mensagem = dados && dados.message;
  if (Array.isArray(mensagem)) {
    return 'Dados inválidos: ' + mensagem.join('; ');
  }
  return mensagem || 'Erro ' + status + ' ao falar com a API.';
}

let temporizadorMensagem;

function mostrarMensagem(texto, tipo = 'sucesso') {
  const elemento = document.getElementById('mensagem');
  elemento.textContent = texto;
  elemento.classList.toggle('erro', tipo === 'erro');
  elemento.hidden = false;

  clearTimeout(temporizadorMensagem);
  if (tipo !== 'erro') {
    temporizadorMensagem = setTimeout(() => {
      elemento.hidden = true;
    }, 3000);
  }
}

// Cria um botão com texto, classe e ação de clique.
function criarBotao(texto, classe, aoClicar) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = classe;
  botao.textContent = texto;
  botao.addEventListener('click', aoClicar);
  return botao;
}

// Desabilita o botão enquanto a ação roda, evitando cliques repetidos.
async function comBotaoOcupado(botao, acao) {
  botao.disabled = true;
  try {
    await acao();
  } finally {
    botao.disabled = false;
  }
}

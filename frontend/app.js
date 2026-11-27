// Troca entre as abas e carrega as listas ao abrir a página.

const abas = [
  {
    botao: document.getElementById('aba-tarefas'),
    painel: document.getElementById('painel-tarefas'),
  },
  {
    botao: document.getElementById('aba-livros'),
    painel: document.getElementById('painel-livros'),
  },
];

function selecionarAba(escolhida) {
  for (const aba of abas) {
    const ativa = aba === escolhida;
    aba.botao.setAttribute('aria-selected', String(ativa));
    aba.painel.hidden = !ativa;
  }
}

for (const aba of abas) {
  aba.botao.addEventListener('click', () => selecionarAba(aba));
}

carregarTarefas();
carregarLivros();

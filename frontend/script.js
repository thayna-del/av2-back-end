const formLogin = document.getElementById('form-login');
const formMercadoria = document.getElementById('form-mercadoria');
const lista = document.getElementById('lista');
const aviso = document.getElementById('aviso');
const campos = ['nome', 'preco', 'categoria', 'estoque', 'dataValidade'];

const valor = id => document.getElementById(id).value;

// Faz a requisição e devolve os dados; mostra o erro da API na tela
async function chamarAPI(url, metodo = 'GET', corpo) {
  const resposta = await fetch(url, {
    method: metodo,
    headers: { 'Content-Type': 'application/json' },
    body: corpo ? JSON.stringify(corpo) : undefined
  });
  const dados = resposta.status === 204 ? null : await resposta.json();
  if (!resposta.ok) {
    aviso.textContent = dados.erro;
    throw new Error(dados.erro);
  }
  return dados;
}

function limparFormulario() {
  formMercadoria.reset();
  document.getElementById('id').value = '';
  document.getElementById('titulo-form').textContent = 'Cadastrar mercadoria';
}

function editar(mercadoria) {
  document.getElementById('id').value = mercadoria.id;
  campos.forEach(c => document.getElementById(c).value = mercadoria[c]);
  document.getElementById('titulo-form').textContent = 'Editar mercadoria';
  window.scrollTo(0, 0);
}

async function excluir(mercadoria) {
  if (!confirm(`Excluir ${mercadoria.nome}?`)) return;
  await chamarAPI(`/mercadorias/${mercadoria.id}`, 'DELETE');
  aviso.textContent = 'Mercadoria excluída.';
  limparFormulario();
  carregarMercadorias();
}

function criarBotao(texto, acao) {
  const botao = document.createElement('button');
  botao.textContent = texto;
  botao.onclick = acao;
  return botao;
}

async function carregarMercadorias() {
  const mercadorias = await chamarAPI('/mercadorias');
  lista.innerHTML = '';

  mercadorias.forEach(m => {
    const linha = lista.insertRow();
    const validade = m.dataValidade.split('-').reverse().join('/');
    [m.nome, `R$ ${m.preco.toFixed(2).replace('.', ',')}`, m.categoria, m.estoque, validade]
      .forEach(texto => linha.insertCell().textContent = texto);
    linha.insertCell().append(
      criarBotao('Editar', () => editar(m)),
      criarBotao('Excluir', () => excluir(m))
    );
  });
}

formLogin.addEventListener('submit', async evento => {
  evento.preventDefault();
  const dados = await chamarAPI('/login', 'POST', { email: valor('email'), senha: valor('senha') });
  document.getElementById('area-login').hidden = true;
  document.getElementById('area-loja').hidden = false;
  document.getElementById('saudacao').textContent = `Olá, ${dados.usuario.nome}!`;
  aviso.textContent = '';
  carregarMercadorias();
});

formMercadoria.addEventListener('submit', async evento => {
  evento.preventDefault();
  const id = valor('id');
  const mercadoria = {
    nome: valor('nome'),
    preco: Number(valor('preco')),
    categoria: valor('categoria'),
    estoque: Number(valor('estoque')),
    dataValidade: valor('dataValidade')
  };
  const resposta = await chamarAPI(
    id ? `/mercadorias/${id}` : '/mercadorias',
    id ? 'PUT' : 'POST',
    mercadoria
  );
  aviso.textContent = resposta.mensagem;
  limparFormulario();
  carregarMercadorias();
});

document.getElementById('cancelar').onclick = limparFormulario;

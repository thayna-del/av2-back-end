// =====================================================
// Conveniência Digital - API Back-End (Node.js + Express)
// Troca o caderno de papel da loja por um sistema.
// =====================================================
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORTA = 3000;
const NOME_PROJETO = 'Conveniencia Digital'; // troque pelo nome do grupo, se quiser

const ARQUIVO_MERCADORIAS = path.join(__dirname, 'data', 'mercadorias.json');
const ARQUIVO_USUARIOS = path.join(__dirname, 'data', 'usuarios.json');

// ---------- Funções auxiliares ----------
function lerJSON(arquivo) {
  return JSON.parse(fs.readFileSync(arquivo, 'utf-8'));
}

function salvarJSON(arquivo, dados) {
  fs.writeFileSync(arquivo, JSON.stringify(dados, null, 2));
}

function gerarId(lista) {
  return lista.length > 0 ? Math.max(...lista.map(item => item.id)) + 1 : 1;
}

function textoPreenchido(valor) {
  return typeof valor === 'string' && valor.trim() !== '';
}

// ---------- Middlewares globais ----------
app.use(cors());

// Log: nome do projeto, horário, método e rota
app.use((req, res, next) => {
  const horario = new Date().toLocaleString('pt-BR');
  console.log(`[${NOME_PROJETO}] ${horario} - ${req.method} ${req.originalUrl}`);
  next();
});

app.use(express.json());

// Front-end (abre em http://localhost:3000)
app.use(express.static(path.join(__dirname, 'frontend')));

// ---------- Middlewares específicos ----------

// GET /mercadorias -> 500 se o arquivo não existir no disco
function verificarArquivo(req, res, next) {
  if (!fs.existsSync(ARQUIVO_MERCADORIAS)) {
    return res.status(500).json({ erro: 'Arquivo mercadorias.json não encontrado' });
  }
  next();
}

// Rotas com :id -> 400 se o id não for numérico
function validarId(req, res, next) {
  if (!/^\d+$/.test(req.params.id)) {
    return res.status(400).json({ erro: 'O ID deve ser numérico' });
  }
  next();
}

// Validação padrão dos campos da mercadoria
function validarMercadoria(req, res, next) {
  const { nome, preco, categoria, estoque } = req.body || {};

  if (!textoPreenchido(nome)) {
    return res.status(400).json({ erro: 'O nome é obrigatório' });
  }
  if (typeof preco !== 'number' || preco <= 0) {
    return res.status(400).json({ erro: 'O preço deve ser um número maior que zero' });
  }
  if (!textoPreenchido(categoria)) {
    return res.status(400).json({ erro: 'A categoria é obrigatória' });
  }
  if (!Number.isInteger(estoque) || estoque < 0) {
    return res.status(400).json({ erro: 'O estoque deve ser um número inteiro, zero ou maior' });
  }
  next();
}

// REGRA DE NEGÓCIO DO TEMA: a loja não pode cadastrar produto vencido
function validarValidade(req, res, next) {
  const { dataValidade } = req.body || {};

  if (!textoPreenchido(dataValidade) || !/^\d{4}-\d{2}-\d{2}$/.test(dataValidade)) {
    return res.status(400).json({ erro: 'Informe dataValidade no formato AAAA-MM-DD' });
  }

  // Confere se a data existe no calendário (ex.: 2027-02-30 não existe)
  const [ano, mes, dia] = dataValidade.split('-').map(Number);
  const validade = new Date(ano, mes - 1, dia);
  if (validade.getMonth() !== mes - 1 || validade.getDate() !== dia) {
    return res.status(400).json({ erro: 'Data de validade inexistente' });
  }

  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  if (validade < hoje) {
    return res.status(400).json({ erro: 'Produto vencido não pode ser registrado' });
  }
  next();
}

// POST /usuarios -> campos obrigatórios e @ no e-mail
function validarUsuario(req, res, next) {
  const { nome, email, senha } = req.body || {};

  if (!textoPreenchido(nome) || !textoPreenchido(email) || !textoPreenchido(senha)) {
    return res.status(400).json({ erro: 'Nome, e-mail e senha são obrigatórios' });
  }
  if (!email.includes('@')) {
    return res.status(400).json({ erro: 'E-mail inválido: falta o @' });
  }
  next();
}

// POST /login -> exige e-mail e senha
function validarLogin(req, res, next) {
  const { email, senha } = req.body || {};

  if (!textoPreenchido(email) || !textoPreenchido(senha)) {
    return res.status(400).json({ erro: 'E-mail e senha são obrigatórios' });
  }
  next();
}

// ---------- Rotas de mercadorias ----------

// Listar todas
app.get('/mercadorias', verificarArquivo, (req, res) => {
  res.status(200).json(lerJSON(ARQUIVO_MERCADORIAS));
});

// Buscar por ID
app.get('/mercadorias/:id', validarId, (req, res) => {
  const mercadorias = lerJSON(ARQUIVO_MERCADORIAS);
  const mercadoria = mercadorias.find(m => m.id === Number(req.params.id));

  if (!mercadoria) {
    return res.status(404).json({ erro: 'Mercadoria não encontrada' });
  }
  res.status(200).json(mercadoria);
});

// Cadastrar
app.post('/mercadorias', validarMercadoria, validarValidade, (req, res) => {
  const mercadorias = lerJSON(ARQUIVO_MERCADORIAS);
  const { nome, preco, categoria, estoque, dataValidade } = req.body;

  const nova = { id: gerarId(mercadorias), nome, preco, categoria, estoque, dataValidade };
  mercadorias.push(nova);
  salvarJSON(ARQUIVO_MERCADORIAS, mercadorias);

  res.status(201).json({ mensagem: 'Mercadoria cadastrada!', mercadoria: nova });
});

// Editar
app.put('/mercadorias/:id', validarId, validarMercadoria, validarValidade, (req, res) => {
  const mercadorias = lerJSON(ARQUIVO_MERCADORIAS);
  const id = Number(req.params.id);
  const indice = mercadorias.findIndex(m => m.id === id);

  if (indice === -1) {
    return res.status(404).json({ erro: 'Mercadoria não encontrada' });
  }

  const { nome, preco, categoria, estoque, dataValidade } = req.body;
  mercadorias[indice] = { id, nome, preco, categoria, estoque, dataValidade };
  salvarJSON(ARQUIVO_MERCADORIAS, mercadorias);

  res.status(200).json({ mensagem: 'Mercadoria atualizada!', mercadoria: mercadorias[indice] });
});

// Excluir
app.delete('/mercadorias/:id', validarId, (req, res) => {
  const mercadorias = lerJSON(ARQUIVO_MERCADORIAS);
  const indice = mercadorias.findIndex(m => m.id === Number(req.params.id));

  if (indice === -1) {
    return res.status(404).json({ erro: 'Mercadoria não encontrada' });
  }

  mercadorias.splice(indice, 1);
  salvarJSON(ARQUIVO_MERCADORIAS, mercadorias);

  res.status(204).send();
});

// ---------- Usuários e login ----------

app.post('/usuarios', validarUsuario, (req, res) => {
  const usuarios = lerJSON(ARQUIVO_USUARIOS);
  const { nome, email, senha } = req.body;
  const emailNormalizado = email.trim().toLowerCase();

  if (usuarios.some(u => u.email.toLowerCase() === emailNormalizado)) {
    return res.status(409).json({ erro: 'E-mail já cadastrado' });
  }

  const novo = { id: gerarId(usuarios), nome, email: emailNormalizado, senha };
  usuarios.push(novo);
  salvarJSON(ARQUIVO_USUARIOS, usuarios);

  // A senha nunca volta na resposta
  res.status(201).json({ id: novo.id, nome: novo.nome, email: novo.email });
});

app.post('/login', validarLogin, (req, res) => {
  const usuarios = lerJSON(ARQUIVO_USUARIOS);
  const email = req.body.email.trim().toLowerCase();
  const usuario = usuarios.find(
    u => u.email.toLowerCase() === email && u.senha === req.body.senha
  );

  if (!usuario) {
    return res.status(401).json({ erro: 'E-mail ou senha incorretos' });
  }

  res.status(200).json({
    mensagem: 'Login realizado com sucesso!',
    usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email }
  });
});

// ---------- Tratamento de erros ----------
app.use((erro, req, res, next) => {
  if (erro.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'JSON inválido no corpo da requisição' });
  }
  console.error(erro);
  res.status(500).json({ erro: 'Erro interno no servidor' });
});

app.listen(PORTA, () => {
  console.log(`[${NOME_PROJETO}] Servidor rodando em http://localhost:${PORTA}`);
});

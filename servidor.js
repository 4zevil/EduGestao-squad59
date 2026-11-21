// Carrega as variáveis do arquivo .env
require('dotenv').config();

// Importa o módulo HTTP nativo do Node.js para criar o servidor.
const http = require('http');

// Importa ferramentas para localizar e manipular arquivos.
const fs = require('fs');
const path = require('path');

// Define o caminho do JSON que será atualizado.
const caminhoDiarios = path.join(__dirname, 'src', 'data', 'diarios.json');
const caminhoTurmas = path.join(__dirname, 'src', 'data', 'turmas.json');
const caminhoSolicitacoes = path.join(__dirname, 'src', 'data', 'solicitacoes.json');
const caminhoPortarias = path.join(__dirname,'src','data','portarias.json');

// Define a porta utilizada pelo servidor.
const PORTA = 3001;
// Recupera o token configurado no ambiente local.
const TOKEN_API = process.env.EXPO_PUBLIC_API_TOKEN;

// Impede iniciar o servidor sem um token configurado.
if (!TOKEN_API) {
  console.error('Token da API não configurado.');
  process.exit(1);
}

// Cria o servidor HTTP.
const servidor = http.createServer(async (req, res) => {
  // Permite que o aplicativo faça requisições ao servidor.
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  // Responde às verificações de comunicação do navegador.
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  // Verifica se a requisição possui o token de acesso correto.
const tokenRecebido = req.headers.authorization;

if (tokenRecebido !== `Bearer ${TOKEN_API}`) {
  res.writeHead(401, { 'Content-Type': 'application/json' });
  return res.end(JSON.stringify({ erro: 'Acesso não autorizado.' }));
}

  // Disponibiliza a rota de consulta das turmas.
  if (req.url === '/turmas' && req.method === 'GET') {
    try {
      const conteudo = await fs.promises.readFile(caminhoTurmas, 'utf8');

      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(conteudo);
    } catch (erro) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ erro: 'Não foi possível ler as turmas.' }));
    }
  }

  // Disponibiliza a rota de consulta dos diários.
  if (req.url === '/diarios' && req.method === 'GET') {
    try {
      const conteudo = await fs.promises.readFile(caminhoDiarios, 'utf8');

      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(conteudo);
    } catch (erro) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ erro: 'Não foi possível ler os diários.' }));
    }
  }

  // Disponibiliza a rota de consulta das solicitações.
if (req.url === '/solicitacoes' && req.method === 'GET') {
  try {
    const conteudo = await fs.promises.readFile(caminhoSolicitacoes, 'utf8');

    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(conteudo);
  } catch (erro) {
    res.writeHead(500, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ erro: 'Não foi possível ler as solicitações.' }));
  }
}

  // Disponibiliza a rota de atualização das turmas.
  if (req.url === "/turmas" && req.method === "PUT") {
    try {
      let corpo = "";

      for await (const parte of req) {
        corpo += parte;
      }

      const turmasRecebidas = JSON.parse(corpo);

      if (!Array.isArray(turmasRecebidas)) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ erro: "Os dados devem ser uma lista." }));
      }

      await fs.promises.writeFile(
        caminhoTurmas,
        JSON.stringify(turmasRecebidas, null, 2),
        "utf8"
      );

      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({
        mensagem: "Turmas atualizadas com sucesso.",
        total: turmasRecebidas.length
      }));
    } catch (erro) {
      res.writeHead(500, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ erro: "Não foi possível atualizar as turmas." }));
    }
  }

  // Disponibiliza a rota de atualização dos diários.
  if (req.url === '/diarios' && req.method === 'PUT') {
    try {
      let corpo = '';

      // Recebe os dados enviados pelo aplicativo.
      for await (const parte of req) {
        corpo += parte;
      }

      const diariosRecebidos = JSON.parse(corpo);

      // Verifica se o aplicativo enviou uma lista.
      if (!Array.isArray(diariosRecebidos)) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ erro: 'Os dados devem ser uma lista.' }));
      }

      // Utiliza a lista recebida como conteúdo atualizado.
      const diariosAtualizados = diariosRecebidos;


      // Atualiza o arquivo JSON do projeto.
      await fs.promises.writeFile(
        caminhoDiarios,
        JSON.stringify(diariosAtualizados, null, 2),
        'utf8'
      );

      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({
        mensagem: 'Diários atualizados com sucesso.',
        total: diariosAtualizados.length
      }));
    } catch (erro) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ erro: 'Não foi possível atualizar os diários.' }));
    }
  }

  // Disponibiliza a rota de atualização das solicitações.
if (req.url === '/solicitacoes' && req.method === 'PUT') {
  try {
    let corpo = '';

    for await (const parte of req) {
      corpo += parte;
    }

    const solicitacoesRecebidas = JSON.parse(corpo);

    if (!Array.isArray(solicitacoesRecebidas)) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ erro: 'Os dados devem ser uma lista.' }));
    }

    await fs.promises.writeFile(
      caminhoSolicitacoes,
      JSON.stringify(solicitacoesRecebidas, null, 2),
      'utf8'
    );

    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({
      mensagem: 'Solicitações atualizadas com sucesso.',
      total: solicitacoesRecebidas.length
    }));
  } catch (erro) {
    res.writeHead(500, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ erro: 'Não foi possível atualizar as solicitações.' }));
  }
}
      // Recebe e salva uma nova portaria.
  if (req.url === '/portarias' && req.method === 'POST') {
    try {
      let corpo = '';

    // Recebe os dados enviados pelo aplicativo.
      for await (const parte of req) {
        corpo += parte;
      }

    // Converte os dados recebidos em objeto JavaScript.
      const novaPortaria = JSON.parse(corpo);

    // Verifica se o documento foi preenchido.
      if (!novaPortaria.documento || !novaPortaria.documento.trim()) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({
          erro: 'O documento da portaria é obrigatório.'
        }));
      }

    // Lê as portarias já cadastradas.
      const conteudo = await fs.promises.readFile(
        caminhoPortarias,
        'utf8'
      );

      const portarias = JSON.parse(conteudo);

    // Verifica se o arquivo contém uma lista.
      if (!Array.isArray(portarias)) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({
          erro: 'O arquivo de portarias possui formato inválido.'
        }));
      }

    // Adiciona a nova portaria à lista.
      portarias.push(novaPortaria);

    // Salva a lista atualizada no arquivo JSON.
      await fs.promises.writeFile(
        caminhoPortarias,
        JSON.stringify(portarias, null, 2),
        'utf8'
      );

      res.writeHead(201, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({
        mensagem: 'Portaria salva com sucesso!',
        portaria: novaPortaria
      }));

    } catch (erro) {
      console.error('Erro ao salvar portaria:', erro);

      res.writeHead(500, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({
        erro: 'Não foi possível salvar a portaria.'
      }));
    }
  }

  // Informa quando uma rota não existe.
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ erro: 'Rota não encontrada.' }));
});

// Inicia o servidor e permite conexões pela rede local.
servidor.listen(PORTA, '0.0.0.0', () => {
  console.log(`Servidor de diários iniciado na porta ${PORTA}.`);
});

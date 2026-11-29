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
const caminhoAulas = path.join(__dirname, 'src', 'data', 'aulas.json');
const caminhoEscolas = path.join(__dirname, 'src', 'data', 'escolas.json');
const caminhoPortarias = path.join(__dirname,'src','data','portarias.json');
const caminhoPedidosPrefeitura = path.join(__dirname, 'src', 'data', 'pedidosPrefeituraDI.json');
const caminhoPedidosEscolasDI = path.join(__dirname, 'src', 'data', 'pedidosEscolasDI.json');
const caminhoPedidosEdicao = path.join(__dirname, 'src', 'data', 'pedidosEdicao.json');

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

  // Alunos e vínculos de professores acompanham as turmas aprovadas pelo D.I.
  const recursosAcademicos = {
    '/alunos': 'alunos.json',
    '/professorTurmas': 'professorTurmas.json',
  };
  if (recursosAcademicos[req.url] && ['GET', 'PUT'].includes(req.method)) {
    const arquivo = path.join(__dirname, 'src', 'data', recursosAcademicos[req.url]);
    try {
      if (req.method === 'GET') {
        const dados = await fs.promises.readFile(arquivo, 'utf8');
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(dados);
      }
      let corpo = '';
      for await (const parte of req) corpo += parte;
      const dados = JSON.parse(corpo);
      if (!Array.isArray(dados)) throw new Error('Envie uma lista de registros.');
      await fs.promises.writeFile(arquivo, JSON.stringify(dados, null, 2), 'utf8');
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ sucesso: true }));
    } catch (erro) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ erro: 'Não foi possível consultar ou salvar os dados acadêmicos.' }));
    }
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

  // Disponibiliza a rota de consulta dos pedidos do D.I.
  if (req.url === '/pedidosEscolasDI' && req.method === 'GET') {
    try {
      const conteudo = await fs.promises.readFile(caminhoPedidosEscolasDI, 'utf8');
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(conteudo);
    } catch (erro) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ erro: 'Não foi possível ler os pedidos do D.I.' }));
    }
  }

  // Disponibiliza a rota de consulta dos pedidos de edição (escolas, turmas, currículo).
  if (req.url === '/pedidosEdicao' && req.method === 'GET') {
    try {
      if (!fs.existsSync(caminhoPedidosEdicao)) {
        await fs.promises.writeFile(caminhoPedidosEdicao, '[]', 'utf8');
      }
      const conteudo = await fs.promises.readFile(caminhoPedidosEdicao, 'utf8');
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(conteudo);
    } catch (erro) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ erro: 'Não foi possível ler os pedidos de edição.' }));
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

  // Disponibiliza a rota de consulta das aulas.
if (req.url === '/aulas' && req.method === 'GET') {
  try {
    const conteudo = await fs.promises.readFile(caminhoAulas, 'utf8');

    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(conteudo);
  } catch (erro) {
    res.writeHead(500, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ erro: 'Não foi possível ler as aulas.' }));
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

  // Disponibiliza a rota de atualização das aulas.
if (req.url === '/aulas' && req.method === 'PUT') {
  try {
    let corpo = '';

    for await (const parte of req) {
      corpo += parte;
    }

    const aulasRecebidas = JSON.parse(corpo);

    if (!Array.isArray(aulasRecebidas)) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ erro: 'Os dados devem ser uma lista.' }));
    }

    await fs.promises.writeFile(
      caminhoAulas,
      JSON.stringify(aulasRecebidas, null, 2),
      'utf8'
    );

    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({
      mensagem: 'Aulas atualizadas com sucesso.',
      total: aulasRecebidas.length
    }));
  } catch (erro) {
    res.writeHead(500, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ erro: 'Não foi possível atualizar as aulas.' }));
  }
}

  // Disponibiliza a rota de atualização dos pedidos do D.I.
  if (req.url === '/pedidosEscolasDI' && req.method === 'PUT') {
    try {
      let corpo = '';

      for await (const parte of req) {
        corpo += parte;
      }

      const pedidosRecebidos = JSON.parse(corpo);

      if (!Array.isArray(pedidosRecebidos)) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ erro: 'Os dados devem ser uma lista.' }));
      }

      await fs.promises.writeFile(
        caminhoPedidosEscolasDI,
        JSON.stringify(pedidosRecebidos, null, 2),
        'utf8'
      );

      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({
        mensagem: 'Pedidos do D.I. atualizados com sucesso.',
        total: pedidosRecebidos.length
      }));
    } catch (erro) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ erro: 'Não foi possível atualizar os pedidos do D.I.' }));
    }
  }

  // Disponibiliza a rota de atualização dos pedidos de edição.
  if (req.url === '/pedidosEdicao' && req.method === 'PUT') {
    try {
      let corpo = '';

      for await (const parte of req) {
        corpo += parte;
      }

      const pedidosRecebidos = JSON.parse(corpo);

      if (!Array.isArray(pedidosRecebidos)) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ erro: 'Os dados devem ser uma lista.' }));
      }

      await fs.promises.writeFile(
        caminhoPedidosEdicao,
        JSON.stringify(pedidosRecebidos, null, 2),
        'utf8'
      );

      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({
        mensagem: 'Pedidos de edição atualizados com sucesso.',
        total: pedidosRecebidos.length
      }));
    } catch (erro) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ erro: 'Não foi possível atualizar os pedidos de edição.' }));
    }
  }

  // Disponibiliza a rota de consulta das portarias.
  if (req.url === '/portarias' && req.method === 'GET') {
    try {
      if (!fs.existsSync(caminhoPortarias)) {
        await fs.promises.writeFile(caminhoPortarias, '[]', 'utf8');
      }
      const conteudo = await fs.promises.readFile(caminhoPortarias, 'utf8');
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(conteudo);
    } catch (erro) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ erro: 'Não foi possível ler as portarias.' }));
    }
  }

  // Recebe e salva uma nova portaria.
  if (req.url === '/portarias' && req.method === 'POST') {
    try {
      let corpo = '';

      for await (const parte of req) {
        corpo += parte;
      }

      const novaPortaria = JSON.parse(corpo);

      if (!novaPortaria.documento && !novaPortaria.texto) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({
          erro: 'O documento da portaria é obrigatório.'
        }));
      }

      if (!fs.existsSync(caminhoPortarias)) {
        await fs.promises.writeFile(caminhoPortarias, '[]', 'utf8');
      }

      const conteudo = await fs.promises.readFile(caminhoPortarias, 'utf8');
      const portarias = JSON.parse(conteudo || '[]');

      if (!Array.isArray(portarias)) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({
          erro: 'O arquivo de portarias possui formato inválido.'
        }));
      }

      // Evita duplicar se já existir o mesmo número ou id
      const filtradas = portarias.filter(
        (p) => p.id !== novaPortaria.id && p.numero !== novaPortaria.numero
      );
      filtradas.unshift(novaPortaria);

      await fs.promises.writeFile(
        caminhoPortarias,
        JSON.stringify(filtradas, null, 2),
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

  // Atualiza a lista completa de portarias.
  if (req.url === '/portarias' && req.method === 'PUT') {
    try {
      let corpo = '';
      for await (const parte of req) {
        corpo += parte;
      }
      const portariasRecebidas = JSON.parse(corpo);
      if (!Array.isArray(portariasRecebidas)) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ erro: 'Os dados devem ser uma lista.' }));
      }
      await fs.promises.writeFile(
        caminhoPortarias,
        JSON.stringify(portariasRecebidas, null, 2),
        'utf8'
      );
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({
        mensagem: 'Portarias atualizadas com sucesso.',
        total: portariasRecebidas.length
      }));
    } catch (erro) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ erro: 'Não foi possível atualizar as portarias.' }));
    }
  }

  // Consulta solicitações de prefeituras
  if (req.url === '/pedidosPrefeitura' && req.method === 'GET') {
    try {
      if (!fs.existsSync(caminhoPedidosPrefeitura)) {
        await fs.promises.writeFile(caminhoPedidosPrefeitura, '[]', 'utf8');
      }
      const conteudo = await fs.promises.readFile(caminhoPedidosPrefeitura, 'utf8');
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(conteudo);
    } catch (erro) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ erro: 'Não foi possível ler os pedidos da prefeitura.' }));
    }
  }

  // Atualiza solicitações de prefeituras
  if (req.url === '/pedidosPrefeitura' && req.method === 'PUT') {
    try {
      let corpo = '';
      for await (const parte of req) {
        corpo += parte;
      }
      const pedidosRecebidos = JSON.parse(corpo);
      if (!Array.isArray(pedidosRecebidos)) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ erro: 'Os dados devem ser uma lista.' }));
      }
      await fs.promises.writeFile(
        caminhoPedidosPrefeitura,
        JSON.stringify(pedidosRecebidos, null, 2),
        'utf8'
      );
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({
        mensagem: 'Pedidos de prefeitura atualizados com sucesso.',
        total: pedidosRecebidos.length
      }));
    } catch (erro) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ erro: 'Não foi possível atualizar os pedidos de prefeitura.' }));
    }
  }

  // Disponibiliza a rota de consulta das escolas.
  if (req.url === '/escolas' && req.method === 'GET') {
    try {
      const conteudo = await fs.promises.readFile(caminhoEscolas, 'utf8');
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(conteudo);
    } catch (erro) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ erro: 'Não foi possível ler as escolas.' }));
    }
  }

  // Disponibiliza a rota de atualização das escolas.
  if (req.url === '/escolas' && req.method === 'PUT') {
    try {
      let corpo = '';
      for await (const parte of req) {
        corpo += parte;
      }
      const escolasRecebidas = JSON.parse(corpo);
      if (!Array.isArray(escolasRecebidas)) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ erro: 'Os dados devem ser uma lista.' }));
      }
      await fs.promises.writeFile(caminhoEscolas, JSON.stringify(escolasRecebidas, null, 2), 'utf8');
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ mensagem: 'Escolas atualizadas com sucesso.', total: escolasRecebidas.length }));
    } catch (erro) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ erro: 'Não foi possível atualizar as escolas.' }));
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

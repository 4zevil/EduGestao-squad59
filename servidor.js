
// Importa o módulo HTTP nativo do Node.js para criar o servidor.
const http = require('http');

// Importa ferramentas para localizar e manipular arquivos.
const fs = require('fs');
const path = require('path');

// Define o caminho do JSON que será atualizado.
const caminhoDiarios = path.join(__dirname, 'data', 'diarios.json');

// Define a porta utilizada pelo servidor.
const PORTA = 3001;

// Cria o servidor HTTP.
const servidor = http.createServer(async (req, res) => {
  // Permite que o aplicativo faça requisições ao servidor.
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Responde às verificações de comunicação do navegador.
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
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

      // Lê os registros que já existem no projeto.
      const conteudoAtual = await fs.promises.readFile(caminhoDiarios, 'utf8');
      const diariosAtuais = JSON.parse(conteudoAtual);

      // Combina os registros usando o ID como identificador.
      const diariosCombinados = new Map();

      diariosAtuais.forEach((diario) => {
        diariosCombinados.set(diario.id, diario);
      });

      // Os dados recebidos atualizam os registros com o mesmo ID.
      diariosRecebidos.forEach((diario) => {
        if (diario.id) {
          diariosCombinados.set(diario.id, diario);
        }
      });

      // Converte os registros combinados para uma lista.
      const diariosAtualizados = Array.from(diariosCombinados.values());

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

  // Informa quando uma rota não existe.
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ erro: 'Rota não encontrada.' }));
});

// Inicia o servidor e permite conexões pela rede local.
servidor.listen(PORTA, '0.0.0.0', () => {
  console.log(`Servidor de diários iniciado na porta ${PORTA}.`);
});

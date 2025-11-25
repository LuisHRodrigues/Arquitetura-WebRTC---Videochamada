// server.js - Servidor de sinalização WebRTC
const WebSocket = require("ws");
const http = require("http"); // Para servir arquivos estáticos
const fs = require("fs"); // Para ler arquivos do disco
const path = require("path"); // Para manipular caminhos de arquivos

// --- 1. Criação do Servidor HTTP ---
// Serve os arquivos HTML e JS para o navegador
const server = http.createServer((req, res) => {
  let filePath;

  // Roteamento simples: define qual arquivo servir
  if (req.url === "/") {
    filePath = path.join(__dirname, "index.html");
  }
  else if (req.url === "/client.js") {
    filePath = path.join(__dirname, "client.js");
  }
  else {
    // Arquivo não encontrado
    res.writeHead(404);
    res.end("Arquivo não encontrado");
    return;
  }

  // Lê e envia o arquivo solicitado
  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(500);
      res.end("Erro ao carregar o arquivo");
    } else {
      // Define o tipo MIME correto
      let contentType = "text/html";
      if (filePath.endsWith(".js")) {
        contentType = "text/javascript";
      }
      res.writeHead(200, { "Content-Type": contentType });
      res.end(content);
    }
  });
});

// --- 2. Criação do Servidor WebSocket ---
// Anexa o WebSocket ao servidor HTTP para sinalização
const wss = new WebSocket.Server({ server: server });

// Armazena todas as conexões ativas
const clients = new Set();

// Quando um cliente se conecta
wss.on("connection", (ws) => {
  console.log("Cliente conectado.");
  clients.add(ws); // Adiciona à lista de clientes

  // Quando recebe uma mensagem (offer, answer, ice-candidate)
  ws.on("message", (message) => {
    console.log("Mensagem recebida. Encaminhando...");
    const messageString = message.toString();

    // Retransmite para todos os outros clientes conectados
    clients.forEach((client) => {
      if (client !== ws && client.readyState === WebSocket.OPEN) {
        client.send(messageString);
      }
    });
  });

  // Quando cliente desconecta
  ws.on("close", () => {
    console.log("Cliente desconectado.");
    clients.delete(ws); // Remove da lista
  });

  // Tratamento de erros
  ws.on("error", (error) => {
    console.error("Erro no WebSocket:", error);
  });
});

// --- 3. Inicia o Servidor ---
// Inicia tanto o HTTP quanto o WebSocket na mesma porta
const PORT = 8080;
server.listen(PORT, () => {
  console.log(`Servidor HTTP e WebSocket rodando na porta ${PORT}...`);
});

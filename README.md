# WebRTC Simples

Aplicação básica de videochamada usando WebRTC com servidor de sinalização WebSocket.

## Arquivos

- `server.js` - Servidor HTTP + WebSocket para sinalização
- `client.js` - Cliente WebRTC (navegador)
- `index.html` - Interface da aplicação

## Como Executar

1. **Instalar dependências:**

   ```bash
   npm install ws
   ```

2. **Iniciar servidor:**

   ```bash
   node server.js
   ```

3. **Abrir no navegador:**
   - Acesse: `http://localhost:8080`
   - Abra em **duas abas** para testar a videochamada

## Como Usar

1. **Em cada aba:**

   - Clique em "Iniciar Câmera"
   - Permita acesso à câmera/microfone

2. **Para fazer chamada:**
   - Em uma das abas, clique "Ligar"
   - A conexão será estabelecida automaticamente

## Tecnologias

- **WebRTC** - Comunicação peer-to-peer
- **WebSocket** - Sinalização entre peers
- **Node.js** - Servidor backend

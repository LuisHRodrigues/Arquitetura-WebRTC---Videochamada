// --- Elementos da Interface ---
const startButton = document.getElementById("startButton");
const callButton = document.getElementById("callButton");
const localVideo = document.getElementById("localVideo");
const remoteVideo = document.getElementById("remoteVideo");

// --- Conexão WebSocket ---
// Conecta ao servidor de sinalização para trocar mensagens WebRTC
const ws = new WebSocket("ws://localhost:8080");

// --- Variáveis Globais ---
let localStream; // Stream da câmera/microfone local
let pc; // Conexão peer-to-peer WebRTC

// --- Eventos WebSocket ---
// Quando conecta ao servidor
ws.onopen = () => {
  console.log("Conectado ao servidor de sinalização (WebSocket).");
};

// Quando recebe mensagens (offers, answers, ice-candidates)
ws.onmessage = async (message) => {
  console.log("Mensagem recebida do servidor:", message.data);

  // Converte JSON para objeto
  const data = JSON.parse(message.data);

  // Processa diferentes tipos de mensagens WebRTC
  switch (data.type) {
    // Recebeu uma oferta de conexão
    case "offer":
      console.log("Processando oferta recebida...");
      // Cria conexão se não existir
      if (!pc) {
        createPeerConnection();
      }

      // Define oferta como descrição remota
      await pc.setRemoteDescription(new RTCSessionDescription(data.offer));

      // Cria resposta
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      // Envia resposta de volta
      console.log("Enviando resposta (answer)...");
      ws.send(
        JSON.stringify({
          type: "answer",
          answer: answer,
        })
      );
      break;

    // Recebeu resposta à nossa oferta
    case "answer":
      console.log("Processando resposta recebida...");
      // Define resposta como descrição remota
      await pc.setRemoteDescription(new RTCSessionDescription(data.answer));
      break;

    // Recebeu candidato de rede
    case "ice-candidate":
      console.log("Processando candidato ICE recebido...");
      try {
        // Adiciona candidato de rede do outro peer
        await pc.addIceCandidate(new RTCIceCandidate(data.candidate));
      } catch (error) {
        console.warn("Erro ao adicionar candidato ICE:", error);
      }
      break;
  }
};

// --- Funções dos Botões ---
// Botão "Iniciar": pede acesso à câmera/microfone
startButton.onclick = async () => {
  try {
    console.log("Pedindo permissão para câmera/microfone...");
    // Obtém stream de vídeo e áudio
    localStream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    });

    console.log("Permissão concedida.");
    localVideo.srcObject = localStream; // Exibe vídeo local

    // Habilita botão de chamada
    callButton.disabled = false;
    startButton.disabled = true;
  } catch (error) {
    console.error("Erro ao acessar mídia (getUserMedia):", error);
  }
};

// Botão "Ligar": inicia a chamada WebRTC
callButton.onclick = async () => {
  console.log("Iniciando chamada...");
  callButton.disabled = true;

  // Configura a conexão WebRTC
  createPeerConnection();

  // Cria e envia oferta de conexão
  try {
    console.log("Criando oferta (offer)...");
    const offer = await pc.createOffer();

    // Define oferta como descrição local (inicia ICE)
    await pc.setLocalDescription(offer);

    console.log("Oferta criada. Enviando pelo WebSocket...");

    // Envia oferta para o outro peer via servidor
    ws.send(
      JSON.stringify({
        type: "offer",
        offer: offer,
      })
    );
  } catch (error) {
    console.error("Erro ao criar ou definir a oferta:", error);
  }
};

// --- Função: Configurar Conexão WebRTC ---
function createPeerConnection() {
  // Configuração com servidor STUN para NAT traversal
  const configuration = {
    iceServers: [
      {
        urls: "stun:stun.l.google.com:19302", // Servidor STUN público
      },
    ],
  };

  // Cria a conexão peer-to-peer
  pc = new RTCPeerConnection(configuration);
  console.log("RTCPeerConnection criada.");

  // Quando encontra candidatos ICE (endereços de rede)
  pc.onicecandidate = (event) => {
    if (event.candidate) {
      console.log("Enviando candidato ICE:", event.candidate);
      // Envia candidato para o outro peer via servidor
      ws.send(
        JSON.stringify({
          type: "ice-candidate",
          candidate: event.candidate,
        })
      );
    }
  };

  // Quando recebe stream do outro peer
  pc.ontrack = (event) => {
    console.log("Stream remoto recebido.");
    // Exibe vídeo remoto na tela
    remoteVideo.srcObject = event.streams[0];
  };

  // Adiciona nosso áudio/vídeo à conexão
  localStream.getTracks().forEach((track) => {
    pc.addTrack(track, localStream);
  });
}

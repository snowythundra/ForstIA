/**
 * JARVIS - Passo 1 da Parte 1 (Node.js)
 * Ouve sua voz, mostra no console exatamente o que voce falou,
 * tenta abrir o app/jogo e responde com audio.
 *
 * Como rodar:
 *  1. Instala o Node.js LTS: https://nodejs.org
 *  2. Nessa pasta, roda: node jarvis.js
 *  3. Abre no Chrome: http://localhost:3000
 *  4. Clica em "Iniciar escuta" e fala: "Frost, abre o Valorant"
 *
 * O microfone usa o reconhecimento de voz do Chrome (pt-BR, gratis,
 * sem precisar de chave de API). O Node so recebe o texto, mostra
 * no console, procura o executavel e abre.
 */

const http = require("http");
const fs = require("fs");
const path = require("path");
const { exec } = require("child_process");

const PORT = 3000;
const APPS = JSON.parse(fs.readFileSync(path.join(__dirname, "apps.json"), "utf8"));

function log(msg) {
  const hora = new Date().toLocaleTimeString("pt-BR");
  console.log(`[${hora}] ${msg}`);
}

function normalizar(texto) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function expandir(caminho) {
  return caminho.replace(/%([^%]+)%/g, (_, k) => process.env[k] || process.env[k.toLowerCase()] || "");
}

// Procura o app no apps.json e verifica se o executavel existe de verdade
function procurarApp(nomeFalado) {
  const busca = normalizar(nomeFalado);

  for (const [chave, app] of Object.entries(APPS)) {
    const nomes = [chave, app.nome, ...(app.apelidos || [])].map(normalizar);
    if (!nomes.includes(busca)) continue;

    // Se tem um comando pronto (ex: Riot Client pra abrir o Valorant)
    if (app.comando) {
      return { ...app, caminho: app.comando, viaComando: true };
    }

    for (const caminhoRaw of app.caminhos || []) {
      const caminho = expandir(caminhoRaw);
      if (fs.existsSync(caminho)) {
        return { ...app, caminho, viaComando: false };
      }
    }
    // Achou o nome na lista, mas nenhum executavel existe no PC
    return { ...app, caminho: null, naoInstalado: true };
  }
  return null;
}

function abrirApp(app) {
  return new Promise((resolve) => {
    const cmd = app.viaComando
      ? `start "" ${app.caminho}`
      : `start "" "${app.caminho}"`;
    exec(cmd, (err) => {
      if (err) {
        log(`ERRO ao abrir ${app.nome}: ${err.message}`);
        resolve(false);
      } else {
        resolve(true);
      }
    });
  });
}

async function processarComando(textoOriginal) {
  // Mostra no console EXATAMENTE o que voce falou
  log(`Voce disse: "${textoOriginal}"`);

  const texto = normalizar(textoOriginal);

  // Palavra de ativacao: Frost
  if (!texto.includes("frost")) {
    const resposta = "Nao ouvi a palavra Frost. Fala de novo, tipo: Frost, abre o Valorant.";
    log(`Jarvis: ${resposta}`);
    return { resposta, achou: false };
  }

  // Tira o "frost" e pega o comando: "abre o valorant" -> "valorant"
  const semFrost = texto.replace("frost", "").trim();
  const match = semFrost.match(/abr[aei]?\s+(?:o|a|o app|o jogo)?\s*(.+)/);
  const nomeApp = (match ? match[1] : semFrost).replace(/^(o|a|um|uma)\s+/, "").trim();

  if (!nomeApp) {
    const resposta = "Oi, o que voce quer que eu abra?";
    log(`Jarvis: ${resposta}`);
    return { resposta, achou: false };
  }

  const app = procurarApp(nomeApp);

  if (!app) {
    const resposta = `Nao conheco o app ${nomeApp}. Me fala o caminho dele que eu adiciono na lista.`;
    log(`Jarvis: ${resposta}`);
    return { resposta, achou: false };
  }

  if (app.naoInstalado) {
    const resposta = `Nao achei o ${app.nome} instalado no seu PC. Procurei em todos os caminhos que eu conheco e nenhum executavel existe.`;
    log(`Jarvis: ${resposta}`);
    return { resposta, achou: false };
  }

  const ok = await abrirApp(app);
  const resposta = ok
    ? `Claro, abrindo o ${app.nome}.`
    : `Achei o ${app.nome}, mas deu erro pra abrir.`;
  log(`Jarvis: ${resposta}`);
  return { resposta, achou: ok, app: app.nome };
}

const server = http.createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }

  // Pagina do microfone
  if (req.method === "GET" && req.url === "/") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));
  }

  // Recebe o que voce falou
  if (req.method === "POST" && req.url === "/comando") {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", async () => {
      try {
        const { texto } = JSON.parse(body || "{}");
        const resultado = await processarComando(texto || "");
        res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify(resultado));
      } catch (e) {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ resposta: "Nao entendi, fala de novo." }));
      }
    });
    return;
  }

  res.writeHead(404);
  res.end("Nao achei");
});

server.listen(PORT, () => {
  console.log("========================================");
  console.log("  JARVIS - Passo 1 rodando!");
  console.log(`  Abre no Chrome: http://localhost:${PORT}`);
  console.log('  Fala: "Frost, abre o Valorant"');
  console.log("========================================\n");
});

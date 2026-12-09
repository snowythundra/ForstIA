# Frost

Assistente de voz para PC com Windows, feito em JavaScript / Node.js.

Você fala **"Frost, abre o Valorant"** e ele ouve, mostra no console exatamente o que você falou, verifica se o jogo/app está instalado de verdade e abre. Se não estiver instalado, ele avisa. E responde tudo com voz em português.

## O que ele faz hoje (Passo 1 - Parte 1)

- 🎤 Ouve o microfone pelo navegador (Chrome/Edge) e transcreve em pt-BR
- 🖥️ Mostra no console do terminal exatamente o que você falou
- 🔍 Verifica se o executável do app/jogo existe no PC antes de tentar abrir
- 🚀 Abre apps e jogos: Valorant, Chrome, Steam, Discord, Spotify
- 🔊 Responde com áudio em pt-BR
- 🧊 Interface web em `http://localhost:3000` com o nome Frost e duas caixas lado a lado: o que você falou | a resposta do Frost

## Como funciona

```
Você fala -> Chrome transcreve -> Node.js recebe o texto
-> Node procura o executável em apps.json
-> Se achou, abre | Se não achou, avisa que não está instalado
-> Frost responde com voz
```

## Como rodar

```bash
# 1. Instala o Node.js LTS: https://nodejs.org
# 2. Nessa pasta, roda:
node jarvis.js

# 3. Abre no Chrome ou Edge:
http://localhost:3000

# 4. Clica em "Iniciar escuta" e fala:
# "Frost, abre o Valorant"
```

> O Brave bloqueia o reconhecimento de voz do Google, então usa o Chrome ou o Edge para o microfone.

## Arquivos

- `jarvis.js` - servidor Node.js, o cérebro do Frost
- `index.html` - página do microfone e da interface
- `apps.json` - lista de apps/jogos e onde estão instalados no PC
- `pc_specs.js` - lê as specs do PC: processador, memória pente por pente, placa-mãe, GPU

## Próximos passos

- [ ] Ligar o PC pelo celular (Wake-on-LAN)
- [ ] Controlar pelo celular via Telegram
- [ ] Abrir guias no navegador por voz
- [ ] Reconhecimento de voz offline, sem depender do Chrome
- [ ] Mais comandos: volume, desligar o PC, abrir sites

## Tecnologias

Node.js, JavaScript, Web Speech API, PowerShell / CIM (para ler as specs do PC)

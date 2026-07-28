# Neo — Protótipo v0.1

Protótipo funcional do agente Neo. Corre localmente no teu PC, fala com a
API do Claude, e tem acesso de **leitura** ao teu vault Obsidian.

## O que já funciona nesta versão

- Chat real com o Neo (dashboard no browser, ligado à API do Claude)
- O Neo pode **listar**, **ler** e **procurar** notas no teu vault Obsidian
- Painel com estado real do vault (nº de notas, última alteração)

## O que ainda não está ligado (fases seguintes)

- Scripts de horários do part-time
- Google Calendar / Gmail
- Escrita no vault (por agora é só leitura, por segurança)
- Execução em background / notificações proativas

## Como instalar

### 1. Pré-requisitos
- [Node.js](https://nodejs.org) instalado (versão 18 ou superior)
- Uma chave de API da Anthropic — cria uma em [console.anthropic.com](https://console.anthropic.com)

### 2. Instalar dependências

Abre um terminal dentro da pasta `neo-app` e corre:

```bash
npm install
```

### 3. Configurar

Copia o ficheiro `.env.example` para `.env`:

```bash
cp .env.example .env
```

Abre o `.env` e preenche:

```
ANTHROPIC_API_KEY=a_tua_chave_aqui
OBSIDIAN_VAULT_PATH=/caminho/completo/para/o/teu/vault
```

> No Windows, o caminho do vault costuma ser algo como:
> `C:\Users\SeuNome\Documents\ObsidianVault`
> (usa `\\` ou `/` — ambos funcionam no Node.js)

### 4. Arrancar o Neo

```bash
npm start
```

Deve aparecer:

```
Neo está a correr em http://localhost:3000
Vault ligado: /caminho/para/o/teu/vault
```

Abre esse endereço no browser — o dashboard carrega e já podes falar com o Neo.

## Testar

Experimenta perguntar coisas como:
- "Que notas tens sobre o projeto CasiTech?"
- "Procura menções a Valorant no meu vault"
- "Lê a nota [caminho de uma nota que tu saibas que existe]"

## Estrutura do projeto

```
neo-app/
├── server.js          → servidor + loop do agente (chama a API e as ferramentas)
├── tools/obsidian.js  → funções de leitura do vault (listar, ler, procurar)
├── public/index.html  → dashboard (frontend)
├── .env                → as tuas configurações (não partilhes este ficheiro)
└── package.json
```

## Próximos passos sugeridos

1. Testar esta versão alguns dias, ver o que falta
2. Adicionar a ferramenta do script de horários do part-time (fase 2)
3. Adicionar Google Calendar
4. Passar de "correr manualmente" para "correr sempre em background"


Estou a construir o "Neo", o meu agente central pessoal — um protótipo real
(não conceptual) que já existe e está a funcionar.

CONTEXTO E DECISÕES JÁ TOMADAS:
- O Neo é uma aplicação própria que corre localmente no meu PC (não é um
  Project dentro do Claude Desktop) — um servidor Node.js/Express que liga
  diretamente à API do Claude.
- Função do Neo: gerir tudo o meu dia a dia — horários do meu part-time
  (através de apps/scripts locais que já criei), os meus projetos, e o
  Obsidian como "cérebro"/memória de longo prazo.
- Arquitetura: o motor (Claude API) liga-se a fontes de dados através de
  "ferramentas" (function calling / estilo MCP). Cada fonte de dados
  (Obsidian, part-time, calendário) é uma ferramenta separada.
- Identidade visual: dashboard estilo HUD sci-fi, mas com paleta verde
  "Matrix" (ligação ao nome Neo) em vez do azul ciano genérico tipo Jarvis.
  Fundo preto, fonte Chakra Petch (títulos) + Space Mono (dados), com
  animação subtil de "chuva de código" muito ténue.
- Regras de autonomia definidas: leitura livre; ações que enviam/alteram
  coisas (emails, eventos, apagar ficheiros) pedem confirmação; nada
  irreversível é feito sozinho.

ESTADO ATUAL (Fase 1 concluída):
- Protótipo funcional real já criado e a correr: servidor Node.js
  (server.js) + Express, ligado à API do Claude (modelo claude-sonnet-4-6),
  com 3 ferramentas reais sobre o vault Obsidian: list_notes, read_note,
  search_notes (tools/obsidian.js) — acesso de LEITURA apenas, por segurança.
- Dashboard funcional em public/index.html: chat real ligado ao backend,
  painel "Cérebro" com contagem real de notas do vault.
- Código já está no meu GitHub: https://github.com/diogopinheiro08/jarvis
- Testado e a correr localmente com sucesso (npm install, .env com
  ANTHROPIC_API_KEY e OBSIDIAN_VAULT_PATH, npm start → localhost:3000).

PRÓXIMOS PASSOS (Fase 2, ainda por fazer):
1. Ligar os scripts reais do part-time (são apps locais/scripts que já
   tenho — preciso de definir a ferramenta que o Neo vai usar para os ler
   e atualizar)
2. Ligar o Google Calendar / Gmail
3. Mais tarde: permitir escrita no vault Obsidian (não só leitura)
4. Mais tarde: scheduler para o Neo verificar coisas sozinho (horários,
   prazos) e notificar proativamente
5. Mais tarde: passar de "correr manualmente" para correr sempre em
   background

Quero continuar a partir daqui — vamos avançar para a Fase 2.


# Copia este ficheiro para ".env" e preenche os valores

# A tua chave da API da Anthropic (console.anthropic.com)
ANTHROPIC_API_KEY=

# Caminho completo para a pasta do teu vault Obsidian
# Windows exemplo:  C:\Users\ojota\Documents\ObsidianVault
# Mac/Linux exemplo: /Users/ojota/ObsidianVault
OBSIDIAN_VAULT_PATH=

# Porta onde o Neo vai correr localmente (opcional)
PORT=3000

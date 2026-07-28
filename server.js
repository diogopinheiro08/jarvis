import "dotenv/config";
import express from "express";
import Anthropic from "@anthropic-ai/sdk";
import path from "path";
import { fileURLToPath } from "url";
import { getVaultStatus, listNotes, readNote, searchNotes } from "./tools/obsidian.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;
const VAULT_PATH = process.env.OBSIDIAN_VAULT_PATH;

if (!process.env.ANTHROPIC_API_KEY) {
  console.error("ERRO: falta ANTHROPIC_API_KEY no ficheiro .env");
  process.exit(1);
}
if (!VAULT_PATH) {
  console.error("ERRO: falta OBSIDIAN_VAULT_PATH no ficheiro .env");
  process.exit(1);
}

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const MODEL = "claude-sonnet-4-6";

const SYSTEM_PROMPT = `
Tu és o Neo, o agente central digital do utilizador.
Tens acesso de leitura ao vault Obsidian dele, que funciona como o "cérebro" —
onde vivem as notas, projetos e conhecimento pessoal.

Regras:
- Responde sempre em português.
- Sê direto e conciso, como um assistente de confiança, não um chatbot genérico.
- Quando precisares de informação do vault, usa as ferramentas disponíveis
  (listar notas, ler uma nota específica, ou procurar um termo) em vez de adivinhar.
- Se não encontrares a informação no vault, di-lo claramente em vez de inventar.
`.trim();

// -------- Definição das ferramentas (function calling) --------
const tools = [
  {
    name: "list_notes",
    description: "Lista os ficheiros de notas (.md) existentes no vault Obsidian, opcionalmente dentro de uma subpasta.",
    input_schema: {
      type: "object",
      properties: {
        subfolder: { type: "string", description: "Subpasta do vault a listar (opcional, vazio = raiz)." },
      },
    },
  },
  {
    name: "read_note",
    description: "Lê o conteúdo completo de uma nota específica do vault, pelo caminho relativo.",
    input_schema: {
      type: "object",
      properties: {
        path: { type: "string", description: "Caminho relativo da nota dentro do vault, ex: 'Projetos/CasiTech.md'." },
      },
      required: ["path"],
    },
  },
  {
    name: "search_notes",
    description: "Procura um termo/texto em todas as notas do vault e devolve as notas onde aparece, com um trecho de contexto.",
    input_schema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Termo a procurar." },
      },
      required: ["query"],
    },
  },
];

async function executeTool(name, input) {
  switch (name) {
    case "list_notes":
      return listNotes(VAULT_PATH, { subfolder: input.subfolder || "" });
    case "read_note":
      return readNote(VAULT_PATH, input.path);
    case "search_notes":
      return searchNotes(VAULT_PATH, input.query);
    default:
      throw new Error(`Ferramenta desconhecida: ${name}`);
  }
}

// Histórico em memória (protótipo — reinicia quando o servidor reinicia)
let conversation = [];

app.post("/api/chat", async (req, res) => {
  try {
    const userMessage = req.body.message;
    conversation.push({ role: "user", content: userMessage });

    // Loop do agente: chama o modelo, executa ferramentas se pedidas, repete até haver resposta final
    let guard = 0;
    while (guard++ < 8) {
      const response = await anthropic.messages.create({
        model: MODEL,
        max_tokens: 1200,
        system: SYSTEM_PROMPT,
        tools,
        messages: conversation,
      });

      conversation.push({ role: "assistant", content: response.content });

      if (response.stop_reason !== "tool_use") {
        const text = response.content
          .filter((b) => b.type === "text")
          .map((b) => b.text)
          .join("\n");
        return res.json({ reply: text });
      }

      // executa cada tool_use pedido e devolve os resultados
      const toolResults = [];
      for (const block of response.content) {
        if (block.type === "tool_use") {
          let result;
          try {
            result = await executeTool(block.name, block.input);
          } catch (err) {
            result = { error: err.message };
          }
          toolResults.push({
            type: "tool_result",
            tool_use_id: block.id,
            content: JSON.stringify(result),
          });
        }
      }
      conversation.push({ role: "user", content: toolResults });
    }

    res.json({ reply: "(o Neo excedeu o limite de passos para este pedido — tenta reformular)" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/chat/reset", (req, res) => {
  conversation = [];
  res.json({ ok: true });
});

app.get("/api/vault/status", async (req, res) => {
  try {
    const status = await getVaultStatus(VAULT_PATH);
    res.json(status);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Neo está a correr em http://localhost:${PORT}`);
  console.log(`Vault ligado: ${VAULT_PATH}`);
});

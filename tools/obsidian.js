import fs from "fs/promises";
import path from "path";

/**
 * Garante que um caminho pedido nunca sai para fora do vault (segurança básica
 * contra path traversal, ex: "../../ficheiro-fora-do-vault").
 */
function resolveSafe(vaultPath, relPath = "") {
  const target = path.resolve(vaultPath, relPath);
  const root = path.resolve(vaultPath);
  if (!target.startsWith(root)) {
    throw new Error("Caminho fora do vault não é permitido.");
  }
  return target;
}

/** Percorre o vault recursivamente e devolve todos os ficheiros .md */
async function walk(dir, root, out = []) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    // ignora pastas de sistema do Obsidian e ocultas
    if (entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await walk(full, root, out);
    } else if (entry.name.endsWith(".md")) {
      out.push({
        path: path.relative(root, full),
        fullPath: full,
      });
    }
  }
  return out;
}

export async function getVaultStatus(vaultPath) {
  const files = await walk(vaultPath, vaultPath);
  let lastModified = 0;
  for (const f of files) {
    const stat = await fs.stat(f.fullPath);
    if (stat.mtimeMs > lastModified) lastModified = stat.mtimeMs;
  }
  return {
    noteCount: files.length,
    lastModified: lastModified ? new Date(lastModified).toISOString() : null,
  };
}

export async function listNotes(vaultPath, { subfolder = "", limit = 200 } = {}) {
  const start = resolveSafe(vaultPath, subfolder);
  const files = await walk(start, vaultPath);
  return files.slice(0, limit).map((f) => f.path);
}

export async function readNote(vaultPath, relPath) {
  const target = resolveSafe(vaultPath, relPath);
  if (!target.endsWith(".md")) {
    throw new Error("Só é permitido ler ficheiros .md do vault.");
  }
  return fs.readFile(target, "utf-8");
}

export async function searchNotes(vaultPath, query, { limit = 15 } = {}) {
  const files = await walk(vaultPath, vaultPath);
  const q = query.toLowerCase();
  const matches = [];

  for (const f of files) {
    const content = await fs.readFile(f.fullPath, "utf-8");
    const lower = content.toLowerCase();
    const idx = lower.indexOf(q);
    if (idx !== -1) {
      const start = Math.max(0, idx - 80);
      const end = Math.min(content.length, idx + q.length + 80);
      matches.push({
        path: f.path,
        snippet: content.slice(start, end).replace(/\n/g, " ").trim(),
      });
      if (matches.length >= limit) break;
    }
  }
  return matches;
}

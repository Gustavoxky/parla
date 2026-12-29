import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { Lang } from "@/lib/lang";
import { mergeProgress, toProgress, type Progress } from "@/lib/progress";

const dbPath = () => process.env.PARLA_DB ?? join(/* turbopackIgnore: true */ process.cwd(), "data", "parla.db");

/** Abre a cada uso: com um arquivo local custa quase nada e não deixa conexões presas no modo dev. */
export function withDb<T>(run: (db: DatabaseSync) => T): T {
  const path = dbPath();
  mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path, { timeout: 5000 });
  try {
    db.exec("CREATE TABLE IF NOT EXISTS progress (lang TEXT PRIMARY KEY, data TEXT NOT NULL, updated_at TEXT NOT NULL) STRICT");
    return run(db);
  } finally {
    db.close();
  }
}

type Row = { lang: Lang; data: string };

function decode({ lang, data }: Row): Progress {
  const progress = toProgress(JSON.parse(data));
  // Tratar como vazio faria a próxima gravação apagar o que ainda dá para recuperar.
  if (!progress) throw new Error(`Progresso de "${lang}" corrompido no banco`);
  return progress;
}

export const loadProgress = (): Partial<Record<Lang, Progress>> =>
  withDb((db) => Object.fromEntries((db.prepare("SELECT lang, data FROM progress").all() as Row[]).map((row) => [row.lang, decode(row)])));

/** Junta ao que já está no banco e devolve o resultado. */
export const saveProgress = (lang: Lang, current: Progress): Progress =>
  withDb((db) => {
    db.exec("BEGIN IMMEDIATE");
    try {
      const row = db.prepare("SELECT lang, data FROM progress WHERE lang = ?").get(lang) as Row | undefined;
      const merged = row ? mergeProgress(decode(row), current) : current;
      db.prepare("INSERT INTO progress VALUES (?, ?, ?) ON CONFLICT (lang) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at")
        .run(lang, JSON.stringify(merged), new Date().toISOString());
      db.exec("COMMIT");
      return merged;
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  });

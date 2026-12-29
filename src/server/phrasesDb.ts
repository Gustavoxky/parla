import type { DatabaseSync } from "node:sqlite";
import type { Phrase, PhraseText } from "@/lib/phrases";
import { withDb } from "./progressDb";

const withPhrases = <T>(run: (db: DatabaseSync) => T): T =>
  withDb((db) => {
    db.exec(`CREATE TABLE IF NOT EXISTS phrases (
      id INTEGER PRIMARY KEY, pt TEXT NOT NULL UNIQUE,
      it TEXT NOT NULL, en TEXT NOT NULL, de TEXT NOT NULL, fr TEXT NOT NULL
    ) STRICT`);
    return run(db);
  });

/** Da mais nova para a mais antiga. */
export const loadPhrases = (): Phrase[] =>
  withPhrases((db) => db.prepare("SELECT id, pt, it, en, de, fr FROM phrases ORDER BY id DESC").all() as Phrase[]);

/** A mesma frase em português não se repete: a tradução nova substitui a anterior. */
export const savePhrase = ({ pt, it, en, de, fr }: PhraseText): Phrase =>
  withPhrases((db) =>
    db.prepare(`INSERT INTO phrases (pt, it, en, de, fr) VALUES (?, ?, ?, ?, ?)
      ON CONFLICT (pt) DO UPDATE SET it = excluded.it, en = excluded.en, de = excluded.de, fr = excluded.fr
      RETURNING id, pt, it, en, de, fr`).get(pt, it, en, de, fr) as Phrase);

export const deletePhrase = (id: number): boolean =>
  withPhrases((db) => db.prepare("DELETE FROM phrases WHERE id = ?").run(id).changes > 0);

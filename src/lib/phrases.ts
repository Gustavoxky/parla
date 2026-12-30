import { isStatic } from "./hosting";
import { LANGS, type Line } from "./lang";
import type { Progress } from "./progress";
import { dueCards } from "./srs";
import { findCard } from "./vocabulary";

/** Frase que a pessoa escreveu em português, já traduzida para todos os idiomas. */
export type PhraseText = Pick<Line, "pt" | (typeof LANGS)[number]>;
export type Phrase = PhraseText & { id: number };

export const MAX_PHRASE = 300;
/** A tradução pode ficar bem maior que o original. */
const MAX_TRANSLATION = 2000;

/** O valor como frase, sem campos a mais, ou null se faltar algum idioma. */
export function toPhraseText(value: unknown): PhraseText | null {
  if (typeof value !== "object" || value === null) return null;
  const fields = value as Record<string, unknown>;
  const text = (key: string, max: number) => {
    const field = fields[key];
    const trimmed = typeof field === "string" ? field.trim() : "";
    return trimmed && trimmed.length <= max ? trimmed : null;
  };
  const pt = text("pt", MAX_PHRASE);
  const [it, en, de, fr] = LANGS.map((lang) => text(lang, MAX_TRANSLATION));
  return pt && it && en && de && fr ? { pt, it, en, de, fr } : null;
}

/** Pelo texto, e não pelo número: recriar uma frase excluída retoma a memória dela. */
export const phraseCardId = (phrase: PhraseText) => `p:${phrase.pt}`;

/** O que revisar hoje: primeiro as frases da pessoa ainda não treinadas neste idioma, depois os cartões vencidos. */
export function reviewCards(progress: Progress, phrases: Phrase[], day: string): (Line & { id: string })[] {
  const own = new Map(phrases.map((p) => [phraseCardId(p), p]));
  const fresh = [...own.keys()].filter((id) => !(id in progress.cards));
  // Cartões de frases excluídas continuam no progresso, mas não aparecem.
  return [...fresh, ...dueCards(progress.cards, day)].flatMap((id) => {
    const line = own.get(id) ?? findCard(id);
    return line ? [{ ...line, id }] : [];
  });
}

const URL = "/api/phrases";

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return res.json();
}

const STORAGE_KEY = "parla-phrases";

/** Guarda as frases no navegador, na versão sem servidor. */
const local = {
  read(): Phrase[] {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(saved) ? saved : [];
  },
  write: (list: Phrase[]) => localStorage.setItem(STORAGE_KEY, JSON.stringify(list)),
  add(phrase: PhraseText): Phrase {
    const list = local.read();
    const same = list.find((p) => p.pt === phrase.pt);
    const saved = { ...phrase, id: same?.id ?? Math.max(0, ...list.map((p) => p.id)) + 1 };
    local.write(same ? list.map((p) => (p === same ? saved : p)) : [saved, ...list]);
    return saved;
  },
};

export const fetchPhrases = async (): Promise<Phrase[]> => (isStatic() ? local.read() : request(URL));

export const addPhrase = async (phrase: PhraseText): Promise<Phrase> =>
  isStatic()
    ? local.add(phrase)
    : request(URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(phrase) });

export async function removePhrase(id: number): Promise<void> {
  if (isStatic()) local.write(local.read().filter((p) => p.id !== id));
  else await request(`${URL}/${id}`, { method: "DELETE" });
}

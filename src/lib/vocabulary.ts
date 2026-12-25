import { getCard, PHASES, type Line } from "./curriculum";
import { getDialogueLine } from "./dialogues";
import type { Lang } from "./lang";
import type { Progress } from "./progress";
import { ia } from "./words/ia";
import { maestria } from "./words/maestria";
import { opinioni } from "./words/opinioni";
import { quotidiano } from "./words/quotidiano";
import { raccontare } from "./words/raccontare";
import { sfumature } from "./words/sfumature";
import { software } from "./words/software";
import { sopravvivenza } from "./words/sopravvivenza";
import { spontaneita } from "./words/spontaneita";
import { suoni } from "./words/suoni";

/** Uma palavra frequente, aprendida sempre dentro de uma frase falável. */
export type Word = Line & { word: string; meaning: string; words: Record<Lang, string> };
export type Pack = { number: number; words: Word[] };

const PACK_SIZE = 10;

function parse(rows: string): Word[] {
  return rows.trim().split("\n").map((row) => {
    const [word, meaning, it, pt, enWord, en, deWord, de, frWord, fr] = row.split("|");
    return { word, meaning, it, pt, en, de, fr, words: { it: word, en: enWord, de: deWord, fr: frWord } };
  });
}

const BY_PHASE: Record<string, Word[]> = {
  suoni: parse(suoni),
  sopravvivenza: parse(sopravvivenza),
  quotidiano: parse(quotidiano),
  raccontare: parse(raccontare),
  opinioni: parse(opinioni),
  spontaneita: parse(spontaneita),
  sfumature: parse(sfumature),
  maestria: parse(maestria),
  software: parse(software),
  ia: parse(ia),
};

export const WORDS: Word[] = Object.values(BY_PHASE).flat();

export const wordIn = (w: Word, lang: Lang) => w.words[lang];

/** O mesmo cartão em todos os idiomas; cada idioma guarda o próprio progresso. */
export const wordId = (w: Word) => `w:${w.word}`;
const byId = new Map(WORDS.map((w) => [wordId(w), w]));

export function packsOf(phaseId: string): Pack[] {
  const words = BY_PHASE[phaseId] ?? [];
  return Array.from({ length: Math.ceil(words.length / PACK_SIZE) }, (_, i) => ({
    number: i + 1,
    words: words.slice(i * PACK_SIZE, (i + 1) * PACK_SIZE),
  }));
}

export const packDone = (p: Progress, pack: Pack) => pack.words.every((w) => wordId(w) in p.cards);

/** Primeiro pacote ainda incompleto, na ordem das fases. */
export function nextPack(p: Progress): { phaseId: string; pack: Pack } | undefined {
  for (const { id } of PHASES) {
    const pack = packsOf(id).find((k) => !packDone(p, k));
    if (pack) return { phaseId: id, pack };
  }
}

export const wordsPracticed = (p: Progress) => Object.keys(p.cards).filter((id) => byId.has(id)).length;

/** Frase de um cartão, venha ela de uma missão, de uma palavra ou de um diálogo extra. */
export const findCard = (id: string): Line | undefined => byId.get(id) ?? getDialogueLine(id) ?? getCard(id);

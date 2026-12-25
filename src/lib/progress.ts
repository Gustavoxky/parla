import { MISSIONS, type Mission } from "./curriculum";
import { addDays } from "./dates";
import { INTERVALS, reviewCard, type Card } from "./srs";

export const STEPS = ["listen", "shadow", "recall", "speak"] as const;
export type Step = (typeof STEPS)[number];
export type Status = "new" | "active" | "done";

export type Progress = {
  version: 1;
  steps: Record<string, Step[]>;
  cards: Record<string, Card>;
  /** Segundos de fala por dia; a chave existir já indica um dia praticado. */
  practice: Record<string, number>;
  /** Vezes que cada diálogo ("missão:número") foi encenado. */
  talks: Record<string, number>;
};

export const emptyProgress: Progress = { version: 1, steps: {}, cards: {}, practice: {}, talks: {} };

export function logPractice(p: Progress, seconds: number, day: string): Progress {
  return { ...p, practice: { ...p.practice, [day]: (p.practice[day] ?? 0) + seconds } };
}

export function completeStep(p: Progress, missionId: string, step: Step, day: string): Progress {
  const done = p.steps[missionId] ?? [];
  const steps = done.includes(step) ? p.steps : { ...p.steps, [missionId]: [...done, step] };
  return logPractice({ ...p, steps }, 0, day);
}

export function gradeCard(p: Progress, cardId: string, correct: boolean, day: string): Progress {
  return logPractice({ ...p, cards: { ...p.cards, [cardId]: reviewCard(p.cards[cardId], correct, day) } }, 0, day);
}

export const logTalk = (p: Progress, dialogueId: string, day: string): Progress =>
  logPractice({ ...p, talks: { ...p.talks, [dialogueId]: (p.talks[dialogueId] ?? 0) + 1 } }, 0, day);

export function missionStatus(p: Progress, missionId: string): Status {
  const count = p.steps[missionId]?.length ?? 0;
  return count === 0 ? "new" : count === STEPS.length ? "done" : "active";
}

export const nextMission = (p: Progress, missions = MISSIONS): Mission | undefined =>
  missions.find((m) => missionStatus(p, m.id) !== "done");

export const spokenMinutes = (p: Progress) =>
  Math.floor(Object.values(p.practice).reduce((sum, s) => sum + s, 0) / 60);

export function streak(p: Progress, today: string): number {
  let day = today in p.practice ? today : addDays(today, -1);
  let count = 0;
  while (day in p.practice) {
    count++;
    day = addDays(day, -1);
  }
  return count;
}

/** Os últimos sete dias, do mais antigo até hoje. */
export const lastWeek = (p: Progress, today: string) =>
  Array.from({ length: 7 }, (_, i) => {
    const day = addDays(today, i - 6);
    return { day, practiced: day in p.practice };
  });

/** Dias praticados em qualquer idioma: um dia de inglês não quebra a sequência do italiano. */
export function mergePractice(a: Progress, b: Progress): Progress {
  const practice = { ...a.practice };
  for (const [day, seconds] of Object.entries(b.practice)) practice[day] = (practice[day] ?? 0) + seconds;
  return { ...a, practice };
}

/** Dia em que o cartão foi respondido pela última vez. */
const reviewedOn = (card: Card) => addDays(card.due, -INTERVALS[card.box]);

const highest = (a: Record<string, number>, b: Record<string, number>) =>
  Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((k) => [k, Math.max(a[k] ?? 0, b[k] ?? 0)]));

/** Junta duas cópias do mesmo progresso. Em cada cartão vale a última revisão; no empate, a de `current`. */
export function mergeProgress(saved: Progress, current: Progress): Progress {
  const steps = { ...saved.steps };
  for (const [id, done] of Object.entries(current.steps))
    steps[id] = STEPS.filter((s) => done.includes(s) || saved.steps[id]?.includes(s));
  const cards = { ...saved.cards };
  for (const [id, card] of Object.entries(current.cards))
    if (!cards[id] || reviewedOn(card) >= reviewedOn(cards[id])) cards[id] = card;
  return { version: 1, steps, cards, practice: highest(saved.practice, current.practice), talks: highest(saved.talks, current.talks) };
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

function isProgress(v: unknown): v is Progress {
  return (
    isRecord(v) && v.version === 1 &&
    isRecord(v.steps) &&
    Object.values(v.steps).every((s) => Array.isArray(s) && s.every((x) => STEPS.includes(x))) &&
    isRecord(v.cards) &&
    Object.values(v.cards).every((c) => isRecord(c) && Number.isInteger(c.box) && INTERVALS[c.box as number] !== undefined && /^\d{4}-\d\d-\d\d$/.test(String(c.due))) &&
    isRecord(v.practice) &&
    Object.values(v.practice).every((n) => typeof n === "number") &&
    isRecord(v.talks) &&
    Object.values(v.talks).every((n) => typeof n === "number")
  );
}

/** O valor como progresso, ou null se não for um. */
export function toProgress(saved: unknown): Progress | null {
  // Progresso salvo antes dos papéis não tem este campo.
  const value = isRecord(saved) ? { talks: {}, ...saved } : saved;
  return isProgress(value) ? value : null;
}

export function parseProgress(raw: string | null): Progress {
  try {
    return toProgress(JSON.parse(raw ?? "null")) ?? emptyProgress;
  } catch {
    return emptyProgress;
  }
}

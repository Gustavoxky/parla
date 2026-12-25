import { MISSIONS, type Mission } from "./curriculum";
import { addDays } from "./dates";
import { reviewCard, type Card } from "./srs";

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

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

function isProgress(v: unknown): v is Progress {
  return (
    isRecord(v) && v.version === 1 &&
    isRecord(v.steps) &&
    Object.values(v.steps).every((s) => Array.isArray(s) && s.every((x) => STEPS.includes(x))) &&
    isRecord(v.cards) &&
    Object.values(v.cards).every((c) => isRecord(c) && typeof c.box === "number" && typeof c.due === "string") &&
    isRecord(v.practice) &&
    Object.values(v.practice).every((n) => typeof n === "number") &&
    isRecord(v.talks) &&
    Object.values(v.talks).every((n) => typeof n === "number")
  );
}

export function parseProgress(raw: string | null): Progress {
  try {
    const saved: unknown = JSON.parse(raw ?? "null");
    // Progresso salvo antes dos papéis não tem este campo.
    const value = isRecord(saved) ? { talks: {}, ...saved } : saved;
    return isProgress(value) ? value : emptyProgress;
  } catch {
    return emptyProgress;
  }
}

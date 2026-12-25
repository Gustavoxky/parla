import { MISSIONS, cardId, type Line, type Mission } from "./curriculum";
import { dialogueRows } from "./dialogueRows";
import type { Lang, TranslatedLang } from "./lang";

export type Dialogue = Record<TranslatedLang, string> & { title: string; lines: Line[] };

export const dialogueTitle = (d: Dialogue, lang: Lang) => (lang === "it" ? d.title : d[lang]);

const extras = new Map<string, Dialogue[]>();
for (const block of dialogueRows.trim().split("\n# ")) {
  const [header, ...rows] = block.replace(/^# /, "").split("\n");
  const [missionId, title, en, de, fr] = header.split("|");
  const lines = rows.map((row) => {
    const [it, pt, en, de, fr] = row.split("|");
    return { it, pt, en, de, fr };
  });
  extras.set(missionId, [...(extras.get(missionId) ?? []), { title, en, de, fr, lines }]);
}

/** O diálogo principal da missão, seguido dos extras. */
export const dialoguesOf = (mission: Mission): Dialogue[] => [
  { title: mission.title, en: mission.en.title, de: mission.de.title, fr: mission.fr.title, lines: mission.lines },
  ...(extras.get(mission.id) ?? []),
];

/** As falas do diálogo principal usam os mesmos cartões da etapa Lembrar. */
export const dialogueCardId = (missionId: string, dialogue: number, line: number) =>
  dialogue === 0 ? cardId(missionId, line) : `d:${missionId}:${dialogue}:${line}`;

export function getDialogueLine(id: string): Line | undefined {
  const [prefix, missionId, dialogue, line] = id.split(":");
  if (prefix !== "d") return undefined;
  const mission = MISSIONS.find((m) => m.id === missionId);
  return mission && dialoguesOf(mission)[Number(dialogue)]?.lines[Number(line)];
}

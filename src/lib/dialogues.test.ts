import { describe, expect, it } from "vitest";
import { MISSIONS, PHASES, phaseOf } from "./curriculum";
import { dialogueCardId, dialoguesOf, dialogueTitle } from "./dialogues";
import { LANGS } from "./lang";
import { findCard } from "./vocabulary";

const ADVANCED = PHASES.slice(6).flatMap((p) => p.missions);
const all = MISSIONS.flatMap((m) => dialoguesOf(m).map((d) => [`${m.id}: ${d.title}`, d] as const));

describe("diálogos", () => {
  it("oferece três por missão até o B2 e cinco no C1, no C2 e no trabalho, começando pelo principal", () => {
    expect(all).toHaveLength(190);
    for (const m of MISSIONS) {
      expect(dialoguesOf(m)).toHaveLength(ADVANCED.includes(m) ? 5 : 3);
      expect(dialoguesOf(m)[0].lines).toBe(m.lines);
    }
  });
  it.each(all)("%s tem falas completas para os dois papéis", (_, d) => {
    expect(d.lines.length).toBeGreaterThanOrEqual(6);
    expect(d.lines.length % 2).toBe(0);
    for (const lang of LANGS) expect(dialogueTitle(d, lang)).toMatch(/\S/);
    for (const l of d.lines) {
      expect(l.pt).toMatch(/\S/);
      for (const lang of LANGS) {
        expect(l[lang]).toMatch(/\S/);
        expect(l[lang]).not.toMatch(/\d/);
      }
    }
  });
  it("tem diálogos mais longos nas fases avançadas", () => {
    for (const m of PHASES.slice(3).flatMap((p) => p.missions))
      for (const d of dialoguesOf(m).slice(1)) expect(d.lines).toHaveLength(ADVANCED.includes(m) && !phaseOf(m.id)?.work ? 10 : 8);
  });
  it("cada fala pode virar cartão, sem duplicar os do diálogo principal", () => {
    const m = MISSIONS[4];
    expect(dialogueCardId(m.id, 0, 2)).toBe(`${m.id}:2`);
    expect(findCard(dialogueCardId(m.id, 2, 3))).toEqual(dialoguesOf(m)[2].lines[3]);
    expect(findCard("d:sumiu:1:0")).toBeUndefined();
  });
});

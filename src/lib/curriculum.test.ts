import { describe, expect, it } from "vitest";
import { LANGS, ptOf, twinOf } from "./lang";
import { MISSIONS, missionText, PHASES, phaseTitle, getCard, roundsFor } from "./curriculum";

describe("currículo", () => {
  it("tem 8 fases, do A1 ao C2, e 2 de trabalho, com 5 missões e ids únicos", () => {
    expect(PHASES).toHaveLength(10);
    expect(PHASES.filter((p) => p.work).map((p) => p.id)).toEqual(["software", "ia"]);
    expect(PHASES[0].level).toBe("A1");
    expect(PHASES[7].level).toBe("C2");
    for (const p of PHASES) expect(p.missions).toHaveLength(5);
    expect(new Set(MISSIONS.map((m) => m.id)).size).toBe(50);
  });
  it.each(MISSIONS.map((m) => [m.id, m] as const))("%s está completa", (_, m) => {
    expect(m.lines).toHaveLength(6);
    for (const line of m.lines) {
      expect(line.pt.trim()).not.toBe("");
      for (const lang of LANGS) {
        expect(line[lang]).toMatch(/\S/);
        // O reconhecimento de voz devolve números ora em dígitos, ora por extenso.
        expect(line[lang]).not.toMatch(/\d/);
      }
    }
    for (const lang of LANGS) {
      const text = missionText(m, lang);
      for (const field of [text.title, text.goal, text.prompt, text.note]) expect(field).toMatch(/\S/);
      expect(text.cues.length).toBeGreaterThanOrEqual(3);
    }
    expect(new Set(LANGS.map((lang) => missionText(m, lang).note)).size).toBe(LANGS.length);
    for (const lang of ["en", "de", "fr"] as const) expect(m[lang].goal + m[lang].prompt).not.toMatch(/italian|itália/i);
  });
  it("encontra a frase de um cartão e ignora ids desconhecidos", () => {
    expect(getCard(`${MISSIONS[0].id}:1`)?.it).toBe(MISSIONS[0].lines[1].it);
    expect(getCard("sumiu:0")).toBeUndefined();
    expect(getCard(`${MISSIONS[0].id}:99`)).toBeUndefined();
  });
  it.each(LANGS)("tem títulos em %s, sem repetir e curtos o bastante para o mapa", (lang) => {
    const titles = MISSIONS.map((m) => missionText(m, lang).title);
    expect(new Set(titles).size).toBe(50);
    for (const t of titles) expect(t.length, t).toBeLessThanOrEqual(24);
    for (const p of PHASES) expect(phaseTitle(p, lang)).toMatch(/\S/);
  });
  it("usa o português próprio do inglês quando a frase é outra, e aí não há par", () => {
    const [same, own] = [MISSIONS[0].lines[0], MISSIONS.find((m) => m.id === "suoni-difficili")!.lines[0]];
    expect(ptOf(same, "en")).toBe(same.pt);
    expect(twinOf(same, "en", "it")).toBe(same.it);
    expect(twinOf(same, "de", "fr")).toBe(same.fr);
    expect(twinOf(same, "de", "de")).toBeUndefined();
    expect(ptOf(own, "en")).not.toBe(own.pt);
    expect(ptOf(own, "it")).toBe(own.pt);
    expect(twinOf(own, "it", "en")).toBeUndefined();
    expect(twinOf(own, "en", "it")).toBeUndefined();
    expect(twinOf(own, "de", "fr")).toBeUndefined();
  });
  it("mantém a proporção 4/3/2 e chega aos 4 minutos na última fase", () => {
    expect(roundsFor(MISSIONS[0])).toEqual([60, 45, 30]);
    expect(roundsFor(MISSIONS[39])).toEqual([240, 180, 120]);
  });
});

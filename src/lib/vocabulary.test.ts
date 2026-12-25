import { describe, expect, it } from "vitest";
import { MISSIONS, PHASES } from "./curriculum";
import { dialoguesOf } from "./dialogues";
import { LANGS } from "./lang";
import { emptyProgress, gradeCard } from "./progress";
import { findCard, nextPack, packDone, packsOf, WORDS, wordId, wordIn, wordsPracticed } from "./vocabulary";
import { FREQUENT_FORMS } from "./words/frequent-forms";

const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

describe("vocabulário", () => {
  it("tem mais de 4.900 palavras, todas completas e sem repetição", () => {
    expect(WORDS.length).toBeGreaterThan(4900);
    expect(new Set(WORDS.map((w) => w.word)).size).toBe(WORDS.length);
    for (const w of WORDS)
      for (const field of [w.meaning, w.pt, ...LANGS.flatMap((lang) => [wordIn(w, lang), w[lang]])]) expect(field, w.word).toMatch(/\S/);
  });

  it("usa cada palavra dentro da própria frase, ainda que flexionada", () => {
    const stem = (w: string) => plain(w).replace(/[^a-z]/g, "").slice(0, 3);
    const missing = WORDS.filter((w) => {
      // Verbos irregulares mudam o radical: cogliere, colto.
      if (/r(e|si|la|ci|ne|cela|sela|sene)$/.test(w.word.split(" ")[0])) return false;
      const longest = w.word.split(/[\s']/).sort((a, b) => b.length - a.length)[0];
      return longest.length > 5 && !plain(w.it).split(/[^a-z]+/).some((t) => t.startsWith(stem(longest)));
    });
    expect(missing.map((w) => `${w.word}: ${w.it}`)).toEqual([]);
  });

  it("não usa dígitos, que o reconhecimento de voz devolve de forma instável", () => {
    expect(WORDS.filter((w) => LANGS.some((lang) => /\d/.test(w[lang])))).toEqual([]);
  });

  it("cobre mais de 90% das 1.000 formas mais usadas no italiano falado", () => {
    const text = [...WORDS.flatMap((w) => [w.word, w.it]), ...MISSIONS.flatMap((m) => dialoguesOf(m).flatMap((d) => d.lines.map((l) => l.it)))].join(" ");
    const known = new Set(plain(text).match(/[a-z]+/g));
    const covered = FREQUENT_FORMS.filter((f) => known.has(f)).length / FREQUENT_FORMS.length;
    expect(FREQUENT_FORMS).toHaveLength(1000);
    expect(covered).toBeGreaterThan(0.9);
  });

  it("divide cada fase em pacotes de até 10 palavras", () => {
    for (const p of PHASES) {
      const packs = packsOf(p.id);
      expect(packs.length).toBeGreaterThan(5);
      for (const pack of packs) expect(pack.words.length).toBeLessThanOrEqual(10);
    }
    expect(PHASES.flatMap((p) => packsOf(p.id)).flatMap((k) => k.words)).toHaveLength(WORDS.length);
  });

  it("conclui o pacote quando todas as palavras já foram praticadas", () => {
    const pack = packsOf("suoni")[0];
    const part = pack.words.slice(1).reduce((p, w) => gradeCard(p, wordId(w), true, "2026-01-10"), emptyProgress);
    expect(packDone(part, pack)).toBe(false);
    const all = gradeCard(part, wordId(pack.words[0]), false, "2026-01-10");
    expect(packDone(all, pack)).toBe(true);
    expect(wordsPracticed(all)).toBe(pack.words.length);
  });

  it("sugere o primeiro pacote incompleto, na ordem das fases", () => {
    expect(nextPack(emptyProgress)).toMatchObject({ phaseId: "suoni", pack: { number: 1 } });
    const done = packsOf("suoni").flatMap((k) => k.words).reduce((p, w) => gradeCard(p, wordId(w), true, "2026-01-10"), emptyProgress);
    expect(nextPack(done)).toMatchObject({ phaseId: "sopravvivenza", pack: { number: 1 } });
    const all = WORDS.reduce((p, w) => gradeCard(p, wordId(w), true, "2026-01-10"), emptyProgress);
    expect(nextPack(all)).toBeUndefined();
  });

  it("encontra cartões de missão e de palavra", () => {
    expect(findCard(`${MISSIONS[0].id}:0`)?.it).toBe(MISSIONS[0].lines[0].it);
    expect(findCard(wordId(WORDS[3]))?.pt).toBe(WORDS[3].pt);
    expect(findCard("w:inexistente")).toBeUndefined();
  });

  it("não deixa a pontuação francesa cair sozinha na linha de baixo", () => {
    const french = [...WORDS.map((w) => w.fr), ...MISSIONS.flatMap((m) => [...m.fr.cues, ...dialoguesOf(m).flatMap((d) => d.lines.map((l) => l.fr))])];
    expect(french.filter((s) => / [?!:;»]|« /.test(s))).toEqual([]);
  });
});

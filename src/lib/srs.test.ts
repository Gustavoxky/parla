import { describe, expect, it } from "vitest";
import { INTERVALS, dueCards, reviewCard } from "./srs";

const today = "2026-01-10";

describe("reviewCard", () => {
  it("agenda uma frase nova acertada para o dia seguinte", () => {
    expect(reviewCard(undefined, true, today)).toEqual({ box: 0, due: "2026-01-11" });
  });
  it("aumenta o intervalo a cada acerto", () => {
    expect(reviewCard({ box: 0, due: today }, true, today)).toEqual({ box: 1, due: "2026-01-13" });
  });
  it("volta ao começo quando erra", () => {
    expect(reviewCard({ box: 4, due: today }, false, today)).toEqual({ box: 0, due: "2026-01-11" });
  });
  it("não passa do último intervalo", () => {
    const last = INTERVALS.length - 1;
    expect(reviewCard({ box: last, due: today }, true, today).box).toBe(last);
  });
});

describe("dueCards", () => {
  it("traz vencidas e de hoje, das mais atrasadas às mais recentes", () => {
    const cards = {
      futura: { box: 1, due: "2026-01-11" },
      hoje: { box: 1, due: "2026-01-10" },
      atrasada: { box: 1, due: "2026-01-02" },
    };
    expect(dueCards(cards, today)).toEqual(["atrasada", "hoje"]);
  });
});

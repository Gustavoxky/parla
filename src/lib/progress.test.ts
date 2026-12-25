import { describe, expect, it } from "vitest";
import { MISSIONS } from "./curriculum";
import {
  completeStep, emptyProgress, gradeCard, logPractice, logTalk, mergePractice, mergeProgress, toProgress, missionStatus,
  lastWeek, nextMission, parseProgress, spokenMinutes, streak, STEPS,
} from "./progress";

const today = "2026-01-10";
const finish = (id: string, from = emptyProgress) =>
  STEPS.reduce((p, s) => completeStep(p, id, s, today), from);

describe("etapas", () => {
  it("vai de nova a em andamento a completa", () => {
    const id = MISSIONS[0].id;
    expect(missionStatus(emptyProgress, id)).toBe("new");
    expect(missionStatus(completeStep(emptyProgress, id, "listen", today), id)).toBe("active");
    expect(missionStatus(finish(id), id)).toBe("done");
  });
  it("não duplica etapa repetida nem altera o estado original", () => {
    const once = completeStep(emptyProgress, "x", "listen", today);
    expect(completeStep(once, "x", "listen", today).steps.x).toEqual(["listen"]);
    expect(emptyProgress.steps).toEqual({});
  });
});

describe("nextMission", () => {
  it("recomenda a primeira missão incompleta na ordem do mapa", () => {
    expect(nextMission(emptyProgress)?.id).toBe(MISSIONS[0].id);
    expect(nextMission(finish(MISSIONS[0].id))?.id).toBe(MISSIONS[1].id);
  });
  it("não recomenda nada quando tudo está completo", () => {
    const all = MISSIONS.reduce((p, m) => finish(m.id, p), emptyProgress);
    expect(nextMission(all)).toBeUndefined();
  });
});

describe("prática", () => {
  it("soma o tempo de fala", () => {
    const p = logPractice(logPractice(emptyProgress, 50, "2026-01-09"), 70, today);
    expect(spokenMinutes(p)).toBe(2);
  });
  it("conta dias seguidos, mantendo a sequência se hoje ainda não praticou", () => {
    const p = ["2026-01-06", "2026-01-08", "2026-01-09"].reduce((a, d) => logPractice(a, 1, d), emptyProgress);
    expect(streak(p, today)).toBe(2);
    expect(streak(logPractice(p, 1, today), today)).toBe(3);
    expect(streak(p, "2026-01-12")).toBe(0);
  });
  it("mostra os últimos sete dias, terminando hoje", () => {
    const week = lastWeek(logPractice(emptyProgress, 1, "2026-01-08"), today);
    expect(week).toHaveLength(7);
    expect(week[0].day).toBe("2026-01-04");
    expect(week.at(-1)?.day).toBe(today);
    expect(week.filter((d) => d.practiced).map((d) => d.day)).toEqual(["2026-01-08"]);
  });
  it("revisar uma frase agenda o cartão e conta como dia praticado", () => {
    const p = gradeCard(emptyProgress, "x:0", true, today);
    expect(p.cards["x:0"].due).toBe("2026-01-11");
    expect(streak(p, today)).toBe(1);
  });
});

describe("diálogos encenados", () => {
  it("conta por diálogo e marca o dia como praticado", () => {
    const p = logTalk(logTalk(emptyProgress, "bar:1", today), "bar:1", today);
    expect(p.talks["bar:1"]).toBe(2);
    expect(streak(p, today)).toBe(1);
  });
});

describe("parseProgress", () => {
  it("recupera o que foi salvo", () => {
    const p = finish(MISSIONS[0].id);
    expect(parseProgress(JSON.stringify(p))).toEqual(p);
  });
  it("mantém o progresso salvo antes de existirem os papéis", () => {
    const old = { version: 1, steps: { bar: ["listen"] }, cards: {}, practice: { [today]: 60 } };
    expect(parseProgress(JSON.stringify(old))).toEqual({ ...old, talks: {} });
  });
  it.each([null, "", "{quebrado", "null", "[]", '{"version":99}', '{"version":1,"steps":{"x":3},"cards":{},"practice":{}}'])(
    "começa do zero com dado inválido: %s",
    (raw) => expect(parseProgress(raw)).toEqual(emptyProgress),
  );
});

describe("dois idiomas", () => {
  it("soma a prática dos dois para a sequência de dias, sem misturar o resto", () => {
    const it_ = logPractice(finish(MISSIONS[0].id), 60, "2026-01-08");
    const en = logPractice(logPractice(emptyProgress, 30, "2026-01-08"), 20, "2026-01-09");
    const both = mergePractice(it_, en);
    expect(both.practice["2026-01-08"]).toBe(90);
    expect(streak(both, today)).toBe(3);
    expect(both.steps).toBe(it_.steps);
  });
});

describe("mergeProgress", () => {
  const card = (box: number, due: string) => ({ ...emptyProgress, cards: { a: { box, due } } });

  it("une o que cada lado tem, sem contar duas vezes a mesma prática", () => {
    const saved = logTalk(logPractice(completeStep(emptyProgress, "bar", "listen", "2026-01-08"), 60, "2026-01-08"), "bar:1", "2026-01-08");
    const current = logPractice(completeStep(saved, "bar", "recall", today), 30, today);
    const other = completeStep(emptyProgress, "citta", "listen", "2026-01-09");
    expect(mergeProgress(saved, current)).toEqual(current);
    expect(mergeProgress(current, saved)).toEqual(current);
    const all = mergeProgress(other, current);
    expect(all.steps).toEqual({ citta: ["listen"], bar: ["listen", "recall"] });
    expect(all.practice).toEqual({ "2026-01-08": 60, "2026-01-09": 0, [today]: 30 });
    expect(all.talks).toEqual({ "bar:1": 1 });
  });
  it("mantém as etapas na ordem do método", () => {
    const a = completeStep(emptyProgress, "bar", "speak", today);
    const b = completeStep(emptyProgress, "bar", "listen", today);
    expect(mergeProgress(a, b).steps.bar).toEqual(["listen", "speak"]);
  });
  it("fica com a revisão mais recente do cartão, mesmo que tenha sido um erro", () => {
    const mastered = card(5, "2026-03-01"); // Revisado em 31/12.
    const missed = card(0, "2026-01-11"); // Revisado em 10/01.
    expect(mergeProgress(mastered, missed).cards.a.box).toBe(0);
    expect(mergeProgress(missed, mastered).cards.a.box).toBe(0);
  });
  it("no mesmo dia, vale o lado atual", () => {
    expect(mergeProgress(card(0, "2026-01-11"), card(1, "2026-01-13")).cards.a.box).toBe(1);
  });
});

describe("toProgress", () => {
  it("recusa cartões impossíveis", () => {
    const withCard = (c: unknown) => toProgress({ ...emptyProgress, cards: { a: c } });
    expect(withCard({ box: 5, due: today })).not.toBeNull();
    for (const bad of [{ box: 9, due: today }, { box: 1.5, due: today }, { box: 1, due: "ontem" }]) expect(withCard(bad)).toBeNull();
  });
});

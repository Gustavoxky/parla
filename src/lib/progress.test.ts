import { describe, expect, it } from "vitest";
import { MISSIONS } from "./curriculum";
import {
  completeStep, emptyProgress, gradeCard, logPractice, logTalk, mergePractice, missionStatus,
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

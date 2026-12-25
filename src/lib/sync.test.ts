import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { completeStep, emptyProgress, mergeProgress, parseProgress, type Progress } from "./progress";
import { storageKey, updateProgress } from "./store";
import { getSyncStatus, startSync } from "./sync";

const day = "2026-01-10";
const bar = completeStep(emptyProgress, "bar", "listen", day);
const citta = completeStep(emptyProgress, "citta", "listen", day);
const local = (lang: "it" | "fr" = "it") => parseProgress(localStorage.getItem(storageKey(lang)));

let server: Record<string, Progress>;
let online: boolean;
let stop: () => void;
const settle = (ms = 0) => vi.advanceTimersByTimeAsync(ms);

beforeEach(() => {
  vi.useFakeTimers();
  server = {};
  online = true;
  vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
    if (!online) throw new TypeError("sem conexão");
    if (init?.method !== "PUT") return Response.json(server);
    const lang = url.split("/").at(-1)!;
    server[lang] = mergeProgress(server[lang] ?? emptyProgress, JSON.parse(String(init.body)));
    return Response.json(server[lang]);
  }));
});
afterEach(() => {
  stop();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("sincronização", () => {
  it("leva para o banco o que já estava no navegador e traz o que falta", async () => {
    localStorage.setItem(storageKey("it"), JSON.stringify(bar));
    server = { it: citta, fr: citta };
    stop = startSync();
    await settle();
    expect(server.it.steps).toEqual({ bar: ["listen"], citta: ["listen"] });
    expect(local().steps).toEqual(server.it.steps);
    expect(local("fr")).toEqual(citta);
    expect(getSyncStatus()).toBe("saved");
  });
  it("salva cada mudança logo em seguida, juntando as próximas entre si", async () => {
    stop = startSync();
    await settle();
    vi.mocked(fetch).mockClear();
    updateProgress((p) => completeStep(p, "bar", "listen", day));
    updateProgress((p) => completeStep(p, "bar", "shadow", day));
    await settle(1000);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(server.it.steps.bar).toEqual(["listen", "shadow"]);
  });
  it("não perde o que foi feito enquanto a resposta não chegava", async () => {
    stop = startSync();
    await settle();
    let answer = () => {};
    vi.mocked(fetch).mockImplementationOnce((_, init) => new Promise((ok) => { answer = () => ok(Response.json(JSON.parse(String(init!.body)))); }));
    updateProgress((p) => completeStep(p, "bar", "listen", day));
    await settle(1000);
    updateProgress((p) => completeStep(p, "bar", "shadow", day));
    answer();
    await settle(1000);
    expect(local().steps.bar).toEqual(["listen", "shadow"]);
    expect(server.it.steps.bar).toEqual(["listen", "shadow"]);
  });
  it("sem servidor, continua no navegador e tenta de novo sozinho", async () => {
    online = false;
    stop = startSync();
    await settle();
    updateProgress((p) => completeStep(p, "bar", "listen", day));
    await settle(1000);
    expect(getSyncStatus()).toBe("offline");
    expect(local().steps.bar).toEqual(["listen"]);
    online = true;
    await settle(15_000);
    expect(server.it.steps.bar).toEqual(["listen"]);
    expect(getSyncStatus()).toBe("saved");
  });
  it("depois de uma busca que falhou, um avanço não faz esquecer os outros idiomas", async () => {
    localStorage.setItem(storageKey("fr"), JSON.stringify(citta));
    online = false;
    stop = startSync();
    await settle();
    online = true;
    updateProgress((p) => completeStep(p, "bar", "listen", day));
    await settle(1000);
    expect(server.fr).toEqual(citta);
    expect(server.it.steps.bar).toEqual(["listen"]);
  });
  it("não aceita resposta estranha no lugar do progresso", async () => {
    localStorage.setItem(storageKey("it"), JSON.stringify(bar));
    vi.mocked(fetch).mockImplementation(async () => Response.json({ it: { version: 99 } }));
    stop = startSync();
    await settle();
    expect(local()).toEqual(bar);
    expect(getSyncStatus()).toBe("offline");
  });
});

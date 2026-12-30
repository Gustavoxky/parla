import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { exportBackup, importBackup } from "./backup";
import { addPhrase, fetchPhrases, removePhrase } from "./phrases";
import { completeStep, emptyProgress } from "./progress";
import { importProgress, readProgress } from "./store";
import { startSync } from "./sync";

const hi = { pt: "Oi", it: "Ciao", en: "Hi", de: "Hallo", fr: "Salut" };
const bye = { pt: "Tchau", it: "Ciao", en: "Bye", de: "Tschüss", fr: "Au revoir" };
const bar = completeStep(emptyProgress, "bar", "listen", "2026-01-10");
const citta = completeStep(emptyProgress, "citta", "listen", "2026-01-11");
const pts = async () => (await fetchPhrases()).map((p) => p.pt);

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_STATIC", "1");
  vi.stubGlobal("fetch", vi.fn(() => { throw new Error("a versão estática não tem servidor"); }));
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("sem servidor, guarda as frases no navegador", async () => {
  const first = await addPhrase(hi);
  await addPhrase(bye);
  await addPhrase({ ...hi, en: "Hey" });
  expect(await fetchPhrases()).toEqual([{ id: 2, ...bye }, { id: first.id, ...hi, en: "Hey" }]);
  await removePhrase(first.id);
  expect(await pts()).toEqual(["Tchau"]);
});
it("sem servidor, não tenta sincronizar", () => {
  startSync()();
  expect(fetch).not.toHaveBeenCalled();
});
it("leva progresso e frases a outro navegador, somando ao que já havia lá", async () => {
  importProgress("fr", bar);
  await addPhrase(hi);
  await addPhrase(bye);
  const file = await exportBackup();
  localStorage.clear();
  importProgress("fr", citta);
  await importBackup(file);
  expect(readProgress("fr").steps).toEqual({ bar: ["listen"], citta: ["listen"] });
  expect(readProgress("it")).toBe(emptyProgress);
  expect(await pts()).toEqual(["Tchau", "Oi"]);
});
it.each(["{quebrado", "null", '{"app":"outro"}', JSON.stringify({ app: "parla", version: 1, progress: { it: bar, fr: { version: 9 } }, phrases: [] })])(
  "recusa %s sem gravar nada", async (file) => {
    await expect(importBackup(file)).rejects.toThrow();
    expect(localStorage).toHaveLength(0);
  });

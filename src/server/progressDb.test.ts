// @vitest-environment node
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/progress/route.server";
import { PUT } from "@/app/api/progress/[lang]/route.server";
import { completeStep, emptyProgress } from "@/lib/progress";
import { loadProgress, saveProgress } from "./progressDb";

// Fora do Next não há requisição a esperar.
vi.mock("next/server", () => ({ connection: async () => {} }));

let dir: string;
const bar = completeStep(emptyProgress, "bar", "listen", "2026-01-10");
const citta = completeStep(emptyProgress, "citta", "listen", "2026-01-11");

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "parla-"));
  vi.stubEnv("PARLA_DB", join(dir, "sub", "test.db"));
});
afterEach(() => {
  vi.unstubAllEnvs();
  rmSync(dir, { recursive: true });
});

describe("banco", () => {
  it("cria o arquivo sozinho e guarda um progresso por idioma", () => {
    expect(loadProgress()).toEqual({});
    saveProgress("it", bar);
    saveProgress("fr", citta);
    expect(loadProgress()).toEqual({ it: bar, fr: citta });
  });
  it("junta com o que já havia, em vez de sobrescrever", () => {
    saveProgress("it", bar);
    const merged = saveProgress("it", citta);
    expect(merged.steps).toEqual({ bar: ["listen"], citta: ["listen"] });
    expect(loadProgress().it).toEqual(merged);
  });
  it("acusa um registro corrompido em vez de apagá-lo", () => {
    saveProgress("it", bar);
    const db = new DatabaseSync(process.env.PARLA_DB!);
    db.exec("UPDATE progress SET data = '{}'");
    db.close();
    expect(() => saveProgress("it", citta)).toThrow(/it/);
    expect(() => loadProgress()).toThrow(/it/);
  });
});

describe("API", () => {
  const put = (lang: string, body: string) =>
    PUT(new Request(`http://localhost/api/progress/${lang}`, { method: "PUT", body }), { params: Promise.resolve({ lang }) });

  it("salva e devolve o progresso", async () => {
    const res = await put("de", JSON.stringify(bar));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(bar);
    expect(await (await GET()).json()).toEqual({ de: bar });
  });
  it.each([["xx", JSON.stringify(bar), 404], ["it", "{quebrado", 400], ["it", '{"version":1}', 400]])("recusa %s com %s", async (lang, body, status) => {
    expect((await put(lang, body)).status).toBe(status);
    expect(loadProgress()).toEqual({});
  });
});

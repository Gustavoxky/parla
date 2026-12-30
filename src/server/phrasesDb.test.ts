// @vitest-environment node
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { GET, POST } from "@/app/api/phrases/route.server";
import { DELETE } from "@/app/api/phrases/[id]/route.server";
import { MAX_PHRASE } from "@/lib/phrases";

vi.mock("next/server", () => ({ connection: async () => {} }));

let dir: string;
const hi = { pt: "Oi", it: "Ciao", en: "Hi", de: "Hallo", fr: "Salut" };
const bye = { pt: "Tchau", it: "Ciao", en: "Bye", de: "Tschüss", fr: "Au revoir" };
const post = (body: unknown) => POST(new Request("http://localhost/api/phrases", { method: "POST", body: JSON.stringify(body) }));
const list = async () => (await GET()).json();
const remove = (id: string) => DELETE(new Request("http://localhost"), { params: Promise.resolve({ id }) });

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "parla-"));
  vi.stubEnv("PARLA_DB", join(dir, "test.db"));
});
afterEach(() => {
  vi.unstubAllEnvs();
  rmSync(dir, { recursive: true });
});

it("salva, lista da mais nova para a mais antiga e exclui", async () => {
  const saved = await (await post(hi)).json();
  expect(saved).toEqual({ id: expect.any(Number), ...hi });
  await post(bye);
  expect((await list()).map((p: { pt: string }) => p.pt)).toEqual(["Tchau", "Oi"]);
  expect(await (await remove(String(saved.id))).json()).toEqual({ removed: true });
  expect(await list()).toHaveLength(1);
});
it("atualiza a tradução em vez de repetir a frase", async () => {
  await post(hi);
  await post({ ...hi, en: "Hey" });
  expect(await list()).toEqual([{ id: expect.any(Number), ...hi, en: "Hey" }]);
});
it.each([[{ ...hi, fr: " " }], [{ pt: "Oi" }], [{ ...hi, pt: "a".repeat(MAX_PHRASE + 1) }], [null]])("recusa frase inválida", async (body) => {
  expect((await post(body)).status).toBe(400);
  expect(await list()).toEqual([]);
});
it("recusa um número de frase inválido", async () => {
  expect((await remove("abc")).status).toBe(404);
});

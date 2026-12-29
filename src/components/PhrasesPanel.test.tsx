import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import * as phrases from "@/lib/phrases";
import * as speech from "@/lib/speech";
import { PhrasesPanel } from "./PhrasesPanel";

vi.mock("@/lib/speech");
vi.mock("@/lib/phrases", async (original) => ({ ...(await original<typeof phrases>()), fetchPhrases: vi.fn(), addPhrase: vi.fn(), removePhrase: vi.fn() }));

const ready = new Set<string>();
const old = { id: 1, pt: "Bom dia", it: "Buongiorno", en: "Good morning", de: "Guten Morgen", fr: "Bonjour" };

beforeEach(() => {
  ["it", "en", "de", "fr"].forEach((l) => ready.add(l));
  vi.stubGlobal("Translator", {
    availability: async ({ targetLanguage }: { targetLanguage: string }) => (ready.has(targetLanguage) ? "available" : "downloadable"),
    create: vi.fn(async ({ targetLanguage }: { targetLanguage: string }) => {
      ready.add(targetLanguage);
      return { translate: async (text: string) => `${text} [${targetLanguage}]` };
    }),
  });
  vi.mocked(phrases.fetchPhrases).mockResolvedValue([old]);
  vi.mocked(phrases.addPhrase).mockImplementation(async (p) => ({ id: 2, ...p }));
  vi.mocked(phrases.removePhrase).mockResolvedValue({ removed: true });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  ready.clear();
});

function Host() {
  const [list, setList] = useState<phrases.Phrase[]>([]);
  return <PhrasesPanel phrases={list} setPhrases={setList} onClose={() => {}} />;
}
const open = () => {
  render(<Host />);
  return userEvent.setup();
};

it("traduz com Enter, salva e toca cada idioma", async () => {
  const user = open();
  await user.type(await screen.findByLabelText("Frase em português"), "  Tudo bem?{Enter}");
  for (const [lang, name] of [["it", "italiano"], ["en", "inglês"], ["de", "alemão"], ["fr", "francês"]]) {
    await user.click(await screen.findByRole("button", { name: `Ouvir em ${name}: Tudo bem? [${lang}]` }));
    expect(speech.speak).toHaveBeenLastCalledWith(`Tudo bem? [${lang}]`, expect.objectContaining({ lang }));
  }
  expect(phrases.addPhrase).toHaveBeenCalledWith(expect.objectContaining({ pt: "Tudo bem?" }));
  expect(screen.getByLabelText("Frase em português")).toHaveValue("");
});

it("abre e exclui uma frase salva", async () => {
  const user = open();
  await user.click(await screen.findByRole("button", { name: "Bom dia" }));
  expect(screen.getByText("Buongiorno")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Excluir frase" }));
  expect(phrases.removePhrase).toHaveBeenCalledWith(1);
  expect(screen.queryByRole("button", { name: "Bom dia" })).not.toBeInTheDocument();
});

it("mostra a tradução e guarda o texto mesmo se não conseguir salvar", async () => {
  vi.mocked(phrases.addPhrase).mockRejectedValue(new Error("500"));
  const user = open();
  await user.type(await screen.findByLabelText("Frase em português"), "Oi{Enter}");
  expect(await screen.findByRole("alert")).toHaveTextContent(/não consegui salvar/);
  expect(screen.getByText("Oi [it]")).toBeInTheDocument();
  expect(screen.getByLabelText("Frase em português")).toHaveValue("Oi");
});

it("pede um clique por idioma que falta baixar antes de liberar o campo", async () => {
  ready.delete("de");
  ready.delete("fr");
  const user = open();
  await user.click(await screen.findByRole("button", { name: "Baixar alemão" }));
  expect(screen.queryByLabelText("Frase em português")).not.toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Baixar francês" }));
  expect(await screen.findByLabelText("Frase em português")).toBeInTheDocument();
});

it("sem tradutor no navegador, explica e ainda mostra as frases salvas", async () => {
  vi.stubGlobal("Translator", undefined);
  open();
  expect(screen.getByText(/não tem tradutor embutido/)).toBeInTheDocument();
  expect(within(await screen.findByRole("list", { name: "Frases salvas" })).getByText("Bom dia")).toBeInTheDocument();
});

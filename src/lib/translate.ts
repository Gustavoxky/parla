/** Tradutor embutido no Chrome: roda no aparelho, sem chave de API e sem enviar a frase a ninguém. */

import { LANGS, type Lang } from "./lang";
import type { PhraseText } from "./phrases";

type Pair = { sourceLanguage: string; targetLanguage: string };
type Monitor = { addEventListener: (type: "downloadprogress", listener: (e: { loaded: number }) => void) => void };
type Translator = { translate: (text: string) => Promise<string> };
type TranslatorApi = {
  availability: (pair: Pair) => Promise<"unavailable" | "downloadable" | "downloading" | "available">;
  create: (options: Pair & { monitor?: (m: Monitor) => void }) => Promise<Translator>;
};

const api = () => (globalThis as { Translator?: TranslatorApi }).Translator;
const pair = (lang: Lang): Pair => ({ sourceLanguage: "pt", targetLanguage: lang });

export const canTranslate = () => Boolean(api());

/** Idiomas cujo pacote ainda não está neste navegador. */
export async function missingPacks(): Promise<Lang[]> {
  const states = await Promise.all(LANGS.map((lang) => api()?.availability(pair(lang))));
  return LANGS.filter((_, i) => states[i] !== "available");
}

/** Precisa ser chamada direto do clique, um idioma por vez: cada download gasta a permissão de um clique. */
export async function downloadPack(lang: Lang, onProgress: (fraction: number) => void) {
  await api()?.create({ ...pair(lang), monitor: (m) => m.addEventListener("downloadprogress", (e) => onProgress(e.loaded)) });
}

export async function translate(pt: string): Promise<PhraseText> {
  const translator = api();
  if (!translator) throw new Error("Navegador sem tradutor");
  const [it, en, de, fr] = await Promise.all(LANGS.map(async (lang) => (await translator.create(pair(lang))).translate(pt)));
  return { pt, it, en, de, fr };
}

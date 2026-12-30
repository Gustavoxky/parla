import { LANGS } from "./lang";
import { addPhrase, fetchPhrases, toPhraseText, type Phrase } from "./phrases";
import { emptyProgress, toProgress } from "./progress";
import { importProgress, readProgress } from "./store";

/** Progresso de todos os idiomas e frases da pessoa, em texto, para guardar ou levar a outro aparelho. */
export async function exportBackup(): Promise<string> {
  const progress = Object.fromEntries(LANGS.map((lang) => [lang, readProgress(lang)]).filter(([, p]) => p !== emptyProgress));
  return JSON.stringify({ app: "parla", version: 1, progress, phrases: await fetchPhrases() });
}

/** Junta o arquivo ao que já existe, sem apagar nada. Confere tudo antes de gravar e devolve as frases atuais. */
export async function importBackup(text: string): Promise<Phrase[]> {
  const data = JSON.parse(text);
  if (data?.app !== "parla" || data.version !== 1 || !Array.isArray(data.phrases)) throw new Error("Não é um arquivo do Parla!");
  const progress = LANGS.filter((lang) => data.progress?.[lang]).map((lang) => [lang, toProgress(data.progress[lang])] as const);
  const phrases = (data.phrases as unknown[]).map(toPhraseText);
  if (progress.some(([, p]) => !p) || phrases.includes(null)) throw new Error("Arquivo danificado");

  for (const [lang, p] of progress) if (p) importProgress(lang, p);
  // O arquivo vem da mais nova para a mais antiga; gravar ao contrário mantém a ordem.
  for (const phrase of phrases.reverse()) if (phrase) await addPhrase(phrase);
  return fetchPhrases();
}

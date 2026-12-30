import { useSyncExternalStore } from "react";
import { today } from "./dates";
import { LANGS, otherLangs, type Lang } from "./lang";
import { emptyProgress, mergePractice, mergeProgress, parseProgress, type Progress } from "./progress";

export const LANG_KEY = "parla-lang";
const COMPARE_KEY = "parla-compare";
/** O italiano mantém a chave original, para não perder o progresso já salvo. */
export const storageKey = (lang: Lang) => (lang === "it" ? "parla-progress" : `parla-progress-${lang}`);

const listeners = new Set<() => void>();
const cache: Partial<Record<Lang, { raw: string | null; value: Progress }>> = {};

const readLang = (): Lang => LANGS.find((l) => l === localStorage.getItem(LANG_KEY)) ?? "it";

/** Mesma referência enquanto o conteúdo salvo não muda, como o React exige. */
export function readProgress(lang: Lang): Progress {
  const raw = localStorage.getItem(storageKey(lang));
  const saved = cache[lang];
  if (saved && saved.raw === raw) return saved.value;
  const value = parseProgress(raw);
  cache[lang] = { raw, value };
  return value;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

const notifyAll = () => listeners.forEach((notify) => notify());

/** Altera o progresso do idioma em uso. */
export function updateProgress(change: (p: Progress) => Progress) {
  const lang = readLang();
  localStorage.setItem(storageKey(lang), JSON.stringify(change(readProgress(lang))));
  notifyAll();
  changeListeners.forEach((notify) => notify(lang));
}

const changeListeners = new Set<(lang: Lang) => void>();

/** Avisa quando a pessoa avança, mas não quando o progresso chega do servidor. */
export function onProgressChange(listener: (lang: Lang) => void) {
  changeListeners.add(listener);
  return () => void changeListeners.delete(listener);
}

/** Junta ao navegador o progresso vindo do servidor. */
export function receiveProgress(lang: Lang, saved: Progress) {
  localStorage.setItem(storageKey(lang), JSON.stringify(mergeProgress(saved, readProgress(lang))));
  notifyAll();
}

/** Junta um progresso exportado, avisando para que ele também chegue ao banco. */
export function importProgress(lang: Lang, saved: Progress) {
  receiveProgress(lang, saved);
  changeListeners.forEach((notify) => notify(lang));
}

export function setLang(lang: Lang) {
  localStorage.setItem(LANG_KEY, lang);
  notifyAll();
}

/** Idioma de comparação: o último escolhido ou, na falta dele, o primeiro dos outros. */
function readCompare(lang: Lang): Lang {
  const others = otherLangs(lang);
  return others.find((l) => l === localStorage.getItem(COMPARE_KEY)) ?? others[0];
}

export function setCompare(lang: Lang) {
  localStorage.setItem(COMPARE_KEY, lang);
  notifyAll();
}

export const useCompare = (lang: Lang) => useSyncExternalStore(subscribe, () => readCompare(lang), () => otherLangs(lang)[0]);

function subscribeDay(listener: () => void) {
  document.addEventListener("visibilitychange", listener);
  return () => document.removeEventListener("visibilitychange", listener);
}

/** O dia atual, atualizado quando a pessoa volta à aba depois da meia-noite. */
export const useToday = () => useSyncExternalStore(subscribeDay, today, () => "1970-01-01");

export const useLang = () => useSyncExternalStore(subscribe, readLang, () => "it" as Lang);

const useProgressOf = (lang: Lang) => useSyncExternalStore(subscribe, () => readProgress(lang), () => emptyProgress);
export const useProgress = () => useProgressOf(useLang());

/** Os dias praticados em todos os idiomas, somados: estudar um não quebra a sequência do outro. */
export function usePracticeInAll(): Progress {
  const it = useProgressOf("it");
  const en = useProgressOf("en");
  const de = useProgressOf("de");
  const fr = useProgressOf("fr");
  return [en, de, fr].reduce(mergePractice, it);
}

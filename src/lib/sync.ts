import { useSyncExternalStore } from "react";
import { isStatic } from "./hosting";
import { LANGS, type Lang } from "./lang";
import { emptyProgress, toProgress, type Progress } from "./progress";
import { onProgressChange, readProgress, receiveProgress } from "./store";

/** Mantém o navegador e o banco com o mesmo progresso; o navegador é a cópia que funciona sem servidor. */
export type SyncStatus = "saving" | "saved" | "offline";

const URL = "/api/progress";
const SAVE_DELAY = 500;
const RETRY_DELAY = 15_000;

let status: SyncStatus | undefined;
let busy = false;
/** Falta buscar o que está no banco. */
let pending = false;
let timer: ReturnType<typeof setTimeout> | undefined;
const dirty = new Set<Lang>();
const listeners = new Set<() => void>();

function setStatus(next: SyncStatus) {
  status = next;
  listeners.forEach((notify) => notify());
}

function schedule(pull: boolean, delay: number) {
  clearTimeout(timer);
  timer = setTimeout(() => void sync(pull), delay);
}

async function request(url: string, init?: RequestInit): Promise<unknown> {
  const res = await fetch(url, init);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return res.json();
}

function valid(value: unknown): Progress {
  const progress = toProgress(value);
  if (!progress) throw new Error("Resposta inesperada do servidor");
  return progress;
}

/** Envia o que mudou; com `pull`, antes busca o que está no banco. */
async function sync(pull: boolean) {
  pending ||= pull;
  if (busy) return;
  busy = true;
  setStatus("saving");
  try {
    if (pending) {
      const saved = Object.entries((await request(URL)) as object).map(([lang, value]) => [lang as Lang, valid(value)] as const);
      for (const [lang, progress] of saved) if (LANGS.includes(lang)) receiveProgress(lang, progress);
      for (const lang of LANGS) if (readProgress(lang) !== emptyProgress) dirty.add(lang);
      pending = false;
    }
    for (const lang of dirty) {
      dirty.delete(lang);
      try {
        const body = JSON.stringify(readProgress(lang));
        receiveProgress(lang, valid(await request(`${URL}/${lang}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body })));
      } catch (error) {
        dirty.add(lang);
        throw error;
      }
    }
    setStatus("saved");
  } catch {
    setStatus("offline");
    schedule(true, RETRY_DELAY);
  } finally {
    busy = false;
  }
}

/** Sincroniza ao abrir, a cada avanço e quando a pessoa volta à aba. Devolve como parar. */
export function startSync() {
  if (isStatic()) return () => {};
  const pull = () => void sync(true);
  const onVisible = () => { if (document.visibilityState === "visible") pull(); };
  const stopListening = onProgressChange((lang) => {
    dirty.add(lang);
    schedule(false, SAVE_DELAY);
  });
  document.addEventListener("visibilitychange", onVisible);
  window.addEventListener("online", pull);
  pull();
  return () => {
    stopListening();
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", onVisible);
    window.removeEventListener("online", pull);
  };
}

export const getSyncStatus = () => status;

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
export const useSyncStatus = () => useSyncExternalStore(subscribe, getSyncStatus, () => undefined);

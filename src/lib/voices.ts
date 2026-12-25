import { useSyncExternalStore } from "react";
import { LANG_INFO, type Lang } from "./lang";

/** Vozes cômicas ou muito antigas do macOS. Vêm primeiro na lista do navegador, por ordem alfabética. */
const NOVELTY = /^(albert|bad news|bahh|bells|boing|bubbles|bolhas|cellos|fred|good news|jester|junior|kathy|organ|ralph|superstar|trinoids|whisper|wobble|zarvox)\b/i;
/** Família sintética, de som metálico, presente em todos os idiomas. */
const ROBOTIC = /^(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|jacques)\b/i;
const HIGH_QUALITY = /premium|enhanced|natural|neural|aprimorada|siri/i;
/** Entre as comuns, a preferida de cada idioma. Anna e Thomas, do Mac, separam demais as palavras. */
const FAVORITE: Record<Lang, RegExp> = { it: /^alice/i, en: /^google us english/i, de: /^google deutsch/i, fr: /^google français/i };

function score({ name }: SpeechSynthesisVoice, lang: Lang) {
  if (NOVELTY.test(name)) return 0;
  if (ROBOTIC.test(name)) return 1;
  if (HIGH_QUALITY.test(name)) return 4;
  return FAVORITE[lang].test(name) ? 3 : 2;
}

/** Vozes que valem a pena no idioma, da melhor para a pior; as ruins só aparecem se não houver outra. */
export function voicesFor(all: SpeechSynthesisVoice[], lang: Lang): SpeechSynthesisVoice[] {
  const ranked = all
    .filter((v) => v.lang.replace("_", "-") === LANG_INFO[lang].voice)
    .map((voice) => ({ voice, score: score(voice, lang) }))
    .sort((a, b) => b.score - a.score);
  const good = ranked.filter((r) => r.score >= 2);
  return (good.length > 0 ? good : ranked).map((r) => r.voice);
}

const voiceKey = (lang: Lang) => `parla-voice-${lang}`;

export function pickVoice(all: SpeechSynthesisVoice[], lang: Lang): SpeechSynthesisVoice | undefined {
  const options = voicesFor(all, lang);
  const chosen = localStorage.getItem(voiceKey(lang));
  return options.find((v) => v.voiceURI === chosen) ?? options[0];
}

const listeners = new Set<() => void>();

export function chooseVoice(lang: Lang, voiceURI: string) {
  localStorage.setItem(voiceKey(lang), voiceURI);
  listeners.forEach((notify) => notify());
}

export const installedVoices = () => ("speechSynthesis" in window ? speechSynthesis.getVoices() : []);

function subscribe(listener: () => void) {
  const synth = "speechSynthesis" in window ? speechSynthesis : undefined;
  listeners.add(listener);
  synth?.addEventListener?.("voiceschanged", listener);
  return () => {
    listeners.delete(listener);
    synth?.removeEventListener?.("voiceschanged", listener);
  };
}

/** Opções de voz do idioma e a que está em uso. */
export function useVoices(lang: Lang): { options: { id: string; name: string }[]; current?: string } {
  // Texto, e não objeto: o navegador devolve uma lista nova a cada leitura.
  const snapshot = useSyncExternalStore(
    subscribe,
    () => {
      const all = installedVoices();
      return JSON.stringify({
        options: voicesFor(all, lang).map((v) => ({ id: v.voiceURI, name: v.name })),
        current: pickVoice(all, lang)?.voiceURI,
      });
    },
    () => '{"options":[]}',
  );
  return JSON.parse(snapshot);
}

/** Camada fina sobre as APIs de voz do navegador (síntese, reconhecimento e gravação). */

import { LANG_INFO, type Lang } from "./lang";
import { installedVoices, pickVoice } from "./voices";

export type Session = {
  /** Encerra normalmente: o resultado final ainda chega. */
  stop: () => void;
  /** Descarta: nenhum callback é chamado depois disto. */
  cancel: () => void;
};

type RecognitionEvent = { results: ArrayLike<ArrayLike<{ transcript: string }>> };
type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: RecognitionEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
type RecognitionWindow = {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};

function recognitionClass() {
  const w = globalThis as RecognitionWindow;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

export const canRecognize = () => Boolean(recognitionClass());

/** Tons um pouco diferentes para distinguir as duas pessoas; mais que isso deforma a voz. */
export const pitchOf = (line: number) => (line % 2 === 0 ? 1 : 0.88);

// Referência viva: o Chrome pode coletar a fala no meio e nunca disparar "end".
let current: SpeechSynthesisUtterance | null = null;
let cancelWait = () => {};

type SpeakOptions = { lang: Lang; rate?: number; pitch?: number; onEnd?: () => void };

export function speak(text: string, options: SpeakOptions) {
  if (!("speechSynthesis" in window)) return;
  stopSpeaking();
  if (installedVoices().length > 0) return utter(text, options);
  // Logo após abrir a página a lista vem vazia, e o navegador escolheria qualquer voz.
  const start = () => {
    cancelWait();
    utter(text, options);
  };
  const timer = setTimeout(start, 1000);
  speechSynthesis.addEventListener("voiceschanged", start);
  cancelWait = () => {
    clearTimeout(timer);
    speechSynthesis.removeEventListener("voiceschanged", start);
  };
}

function utter(text: string, options: SpeakOptions, localOnly = false) {
  const { lang, rate = 1, pitch = 1, onEnd } = options;
  const voices = installedVoices();
  const voice = pickVoice(localOnly ? voices.filter((v) => v.localService) : voices, lang);
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = LANG_INFO[lang].voice;
  utterance.rate = rate;
  utterance.pitch = pitch;
  if (voice) utterance.voice = voice;
  utterance.onend = () => {
    if (current !== utterance) return;
    current = null;
    onEnd?.();
  };
  utterance.onerror = () => {
    if (current !== utterance) return;
    // Vozes de rede falham sem internet; as do aparelho continuam funcionando.
    if (voice && !voice.localService) return utter(text, options, true);
    current = null;
    onEnd?.();
  };
  current = utterance;
  speechSynthesis.speak(utterance);
}

export function stopSpeaking() {
  cancelWait();
  current = null;
  if ("speechSynthesis" in window) speechSynthesis.cancel();
}

type ListenOptions = {
  lang: Lang;
  /** Continua ouvindo através das pausas até `stop`. */
  continuous?: boolean;
  /** Recebe todo o texto ouvido até agora. */
  onText: (text: string) => void;
  onEnd: (error?: string) => void;
};

export function startListening({ lang, continuous = false, onText, onEnd }: ListenOptions): Session {
  const Recognition = recognitionClass();
  if (!Recognition) {
    onEnd("unsupported");
    return { stop() {}, cancel() {} };
  }
  let done = false;
  let error: string | undefined;
  let previous = "";
  let latest = "";

  const rec = new Recognition();
  rec.lang = LANG_INFO[lang].voice;
  rec.continuous = continuous;
  rec.interimResults = true;
  rec.onresult = (e) => {
    const heard = Array.from(e.results, (r) => r[0].transcript).join(" ");
    latest = `${previous} ${heard}`.replace(/\s+/g, " ").trim();
    onText(latest);
  };
  rec.onerror = (e) => {
    // Silêncio durante a fala livre é normal, não um erro.
    if (!(continuous && e.error === "no-speech")) error = e.error;
  };
  rec.onend = () => {
    if (continuous && !done && !error) {
      previous = latest;
      rec.start();
    } else onEnd(error);
  };
  rec.start();

  return {
    stop() {
      done = true;
      rec.stop();
    },
    cancel() {
      done = true;
      rec.onresult = rec.onerror = rec.onend = null;
      rec.abort();
    },
  };
}

/** Grava a própria voz; o áudio fica só na memória do navegador. */
export function startRecording(onReady: (url: string) => void): Session {
  let recorder: MediaRecorder | undefined;
  let ended = false;
  let cancelled = false;

  void (async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const release = () => stream.getTracks().forEach((t) => t.stop());
      if (ended) return release();
      const chunks: Blob[] = [];
      recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        release();
        if (!cancelled) onReady(URL.createObjectURL(new Blob(chunks, { type: recorder?.mimeType })));
      };
      recorder.start();
    } catch {
      // Sem microfone ou permissão: a rodada segue valendo, só não há gravação.
    }
  })();

  const end = () => {
    ended = true;
    if (recorder?.state === "recording") recorder.stop();
  };
  return {
    stop: end,
    cancel() {
      cancelled = true;
      end();
    },
  };
}

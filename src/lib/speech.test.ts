import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { canRecognize, speak, startListening, stopSpeaking } from "./speech";

class FakeRecognition {
  static last: FakeRecognition;
  lang = "";
  continuous = false;
  interimResults = false;
  onresult?: (e: unknown) => void;
  onerror?: (e: unknown) => void;
  onend?: () => void;
  start = vi.fn();
  stop = vi.fn();
  abort = vi.fn();
  constructor() { FakeRecognition.last = this; }
  hear(...texts: string[]) { this.onresult?.({ results: texts.map((transcript) => [{ transcript }]) }); }
}

describe("reconhecimento de voz", () => {
  beforeEach(() => vi.stubGlobal("webkitSpeechRecognition", FakeRecognition));
  afterEach(() => vi.unstubAllGlobals());

  it("detecta o suporte do navegador", () => {
    expect(canRecognize()).toBe(true);
    vi.unstubAllGlobals();
    expect(canRecognize()).toBe(false);
  });

  it("escuta em italiano e entrega o texto no fim", () => {
    const onText = vi.fn(), onEnd = vi.fn();
    startListening({ lang: "it", onText, onEnd });
    expect(FakeRecognition.last.lang).toBe("it-IT");
    FakeRecognition.last.hear("ciao ", "Marco");
    FakeRecognition.last.onend?.();
    expect(onText).toHaveBeenLastCalledWith("ciao Marco");
    expect(onEnd).toHaveBeenCalledWith(undefined);
  });

  it("escuta em inglês quando esse é o idioma", () => {
    startListening({ lang: "en", onText: vi.fn(), onEnd: vi.fn() });
    expect(FakeRecognition.last.lang).toBe("en-US");
  });

  it("no modo contínuo recomeça após uma pausa sem perder o texto", () => {
    const onText = vi.fn(), onEnd = vi.fn();
    const session = startListening({ lang: "it", continuous: true, onText, onEnd });
    const rec = FakeRecognition.last;
    rec.hear("ieri sono andato");
    rec.onend?.();
    expect(onEnd).not.toHaveBeenCalled();
    FakeRecognition.last.hear("al mare");
    expect(onText).toHaveBeenLastCalledWith("ieri sono andato al mare");
    session.stop();
    FakeRecognition.last.onend?.();
    expect(onEnd).toHaveBeenCalledOnce();
  });

  it("não insiste quando o microfone é negado", () => {
    const onEnd = vi.fn();
    startListening({ lang: "it", continuous: true, onText: vi.fn(), onEnd });
    FakeRecognition.last.onerror?.({ error: "not-allowed" });
    FakeRecognition.last.onend?.();
    expect(onEnd).toHaveBeenCalledWith("not-allowed");
  });

  it("não avisa mais nada depois de cancelado", () => {
    const onText = vi.fn(), onEnd = vi.fn();
    startListening({ lang: "it", onText, onEnd }).cancel();
    FakeRecognition.last.hear("tarde demais");
    FakeRecognition.last.onend?.();
    expect(onText).not.toHaveBeenCalled();
    expect(onEnd).not.toHaveBeenCalled();
  });
});

describe("síntese de voz", () => {
  type Spoken = { text: string; voice?: { name: string }; onend?: () => void; onerror?: () => void };
  const albert = { name: "Albert", lang: "en-US", localService: true, voiceURI: "Albert" };
  const google = { name: "Google US English", lang: "en-US", localService: false, voiceURI: "Google US English" };
  const samantha = { name: "Samantha", lang: "en-US", localService: true, voiceURI: "Samantha" };
  let voices: unknown[];
  let spoken: Spoken[];
  let synth: EventTarget;

  beforeEach(() => {
    localStorage.clear();
    voices = [albert, samantha, google];
    spoken = [];
    synth = Object.assign(new EventTarget(), {
      getVoices: () => voices, cancel: vi.fn(), speak: (u: Spoken) => { spoken.push(u); },
    });
    vi.stubGlobal("speechSynthesis", synth);
    vi.stubGlobal("SpeechSynthesisUtterance", class { constructor(public text: string) {} });
  });
  afterEach(() => { stopSpeaking(); vi.unstubAllGlobals(); });

  it("não fala inglês com a primeira voz da lista", () => {
    speak("Hello", { lang: "en" });
    expect(spoken[0].voice?.name).toBe("Google US English");
  });

  it("espera as vozes carregarem antes da primeira fala", () => {
    voices = [];
    speak("Hello", { lang: "en" });
    expect(spoken).toHaveLength(0);
    voices = [albert, samantha];
    synth.dispatchEvent(new Event("voiceschanged"));
    expect(spoken.map((u) => u.voice?.name)).toEqual(["Samantha"]);
  });

  it("não fala depois se a pessoa parou enquanto as vozes carregavam", () => {
    voices = [];
    speak("Hello", { lang: "en" });
    stopSpeaking();
    synth.dispatchEvent(new Event("voiceschanged"));
    expect(spoken).toHaveLength(0);
  });

  it("sem internet, repete a frase com uma voz do aparelho e o diálogo continua", () => {
    const onEnd = vi.fn();
    speak("Hello", { lang: "en", onEnd });
    spoken[0].onerror?.();
    expect(spoken.map((u) => u.voice?.name)).toEqual(["Google US English", "Samantha"]);
    expect(onEnd).not.toHaveBeenCalled();
    spoken[1].onend?.();
    expect(onEnd).toHaveBeenCalledOnce();
  });
});

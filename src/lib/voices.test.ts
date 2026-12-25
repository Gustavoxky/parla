import { beforeEach, describe, expect, it } from "vitest";
import { chooseVoice, pickVoice, voicesFor } from "./voices";

const voice = (name: string, lang = "en-US", localService = true) =>
  ({ name, lang, localService, voiceURI: name, default: false }) as SpeechSynthesisVoice;

const MAC = [
  voice("Albert"), voice("Bad News"), voice("Bolhas"), voice("Eddy (inglês (Estados Unidos))"), voice("Fred"),
  voice("Samantha"), voice("Zarvox"), voice("Google US English", "en-US", false), voice("Daniel", "en-GB"),
  voice("Alice", "it-IT"), voice("Eddy (italiano (Itália))", "it-IT"), voice("Google italiano", "it-IT", false),
];
const names = (list: SpeechSynthesisVoice[]) => list.map((v) => v.name);

beforeEach(() => localStorage.clear());

describe("vozes", () => {
  it("descarta as vozes cômicas e robóticas do macOS", () => {
    expect(names(voicesFor(MAC, "en"))).toEqual(["Google US English", "Samantha"]);
  });

  it("mantém a Alice como voz do italiano", () => {
    expect(pickVoice(MAC, "it")?.name).toBe("Alice");
  });

  it("prefere uma voz de alta qualidade, se houver", () => {
    expect(pickVoice([...MAC, voice("Ava (Premium)")], "en")?.name).toBe("Ava (Premium)");
    expect(pickVoice([...MAC, voice("Microsoft Aria Online (Natural) - English (United States)", "en-US", false)], "en")?.name).toMatch(/Aria/);
  });

  it("aceita o idioma com sublinhado, como no Android", () => {
    expect(pickVoice([voice("English United States", "en_US")], "en")?.name).toBe("English United States");
  });

  it("usa uma voz robótica só quando não há outra, e nenhuma se o idioma falta", () => {
    expect(pickVoice([voice("Albert"), voice("Eddy (inglês (Estados Unidos))")], "en")?.name).toMatch(/^Eddy/);
    expect(pickVoice([voice("Alice", "it-IT")], "en")).toBeUndefined();
  });

  it("lembra da voz escolhida em cada idioma e ignora uma que sumiu", () => {
    chooseVoice("en", "Samantha");
    expect(pickVoice(MAC, "en")?.name).toBe("Samantha");
    expect(pickVoice(MAC, "it")?.name).toBe("Alice");
    chooseVoice("en", "Desinstalada");
    expect(pickVoice(MAC, "en")?.name).toBe("Google US English");
  });

  it("prefere as do Google em alemão e francês, onde as do Mac soam picotadas, e descarta as robóticas", () => {
    const de = [voice("Eddy (Alemão (Alemanha))", "de-DE"), voice("Google Deutsch", "de-DE", false), voice("Anna", "de-DE")];
    const fr = [voice("Amélie", "fr-CA"), voice("Jacques", "fr-FR"), voice("Google français", "fr-FR", false), voice("Thomas", "fr-FR")];
    expect(names(voicesFor(de, "de"))).toEqual(["Google Deutsch", "Anna"]);
    expect(names(voicesFor(fr, "fr"))).toEqual(["Google français", "Thomas"]);
  });
});

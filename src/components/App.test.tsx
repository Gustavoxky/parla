import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MISSIONS, PHASES, cardId, missionText, roundsFor } from "@/lib/curriculum";
import { addDays, today } from "@/lib/dates";
import { dialogueCardId, dialoguesOf } from "@/lib/dialogues";
import type { Lang } from "@/lib/lang";
import { completeStep, emptyProgress, gradeCard, parseProgress, STEPS } from "@/lib/progress";
import * as phrasesLib from "@/lib/phrases";
import * as speech from "@/lib/speech";
import { LANG_KEY, storageKey } from "@/lib/store";
import { packsOf, wordId } from "@/lib/vocabulary";
import { App } from "./App";

vi.mock("@/lib/speech");
vi.mock("@/lib/sync");
vi.mock("@/lib/phrases", async (original) => ({ ...(await original<typeof phrasesLib>()), fetchPhrases: vi.fn() }));

const mission = MISSIONS[0];
const STORAGE_KEY = storageKey("it");
const saved = () => parseProgress(localStorage.getItem(STORAGE_KEY));
let listener: Parameters<typeof speech.startListening>[0];

/** A Testing Library lê o espaço inseparável do francês como espaço comum. */
const shown = (text: string) => text.replace(/\u00a0/g, " ");

/** Simula a pessoa falando `text` depois de clicar no microfone. */
const say = (text: string) => act(() => { listener.onText(text); listener.onEnd(undefined); });

beforeEach(() => {
  vi.mocked(phrasesLib.fetchPhrases).mockResolvedValue([]);
  vi.mocked(speech.canRecognize).mockReturnValue(true);
  vi.mocked(speech.startListening).mockImplementation((options) => {
    listener = options;
    return { stop: vi.fn(), cancel: vi.fn() };
  });
  vi.mocked(speech.startRecording).mockReturnValue({ stop: vi.fn(), cancel: vi.fn() });
});

async function openMission(step?: RegExp) {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole("button", { name: /continuar/i }));
  const panel = screen.getByRole("dialog", { name: mission.title });
  if (step) await user.click(within(panel).getByRole("button", { name: step }));
  return { user, panel: within(panel) };
}

describe("mapa", () => {
  it("abre uma fase por vez, com todas as missões dela, e a missão escolhida", async () => {
    const user = userEvent.setup();
    render(<App />);
    for (const phase of PHASES) {
      fireEvent.click(screen.getByRole("button", { name: `Fase ${phase.title}: ${phase.subtitle}` }));
      for (const m of MISSIONS) {
        const button = screen.queryByRole("button", { name: new RegExp(`^${m.title.replace(/[.?]/g, "\\$&")},`) });
        expect(button !== null, `${m.title} em ${phase.title}`).toBe(phase.missions.includes(m));
      }
    }
    fireEvent.click(screen.getByRole("button", { name: /^Fase Cavarsela/ }));
    // user-event não preenche event.view, que o d3-zoom do mapa exige no mousedown.
    fireEvent.click(screen.getByRole("button", { name: /^Al ristorante,/ }));
    expect(screen.getByRole("dialog", { name: "Al ristorante" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("recomenda a próxima missão a partir do progresso salvo", () => {
    const p = STEPS.reduce((acc, s) => completeStep(acc, mission.id, s, today()), emptyProgress);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
    render(<App />);
    expect(screen.getByRole("button", { name: /continuar/i })).toHaveTextContent(MISSIONS[1].title);
    expect(screen.getByRole("button", { name: /^Presentarsi, completa/ })).toBeInTheDocument();
  });
});

describe("etapa ouvir", () => {
  it("esconde o texto até a pessoa pedir e avança ao concluir", async () => {
    const { user, panel } = await openMission();
    expect(panel.queryByText(mission.lines[0].it)).not.toBeInTheDocument();
    await user.click(panel.getByRole("button", { name: "Ouvir o diálogo" }));
    expect(speech.speak).toHaveBeenCalledWith(mission.lines[0].it, expect.anything());
    await user.click(panel.getByRole("button", { name: "Mostrar o texto" }));
    expect(panel.getByText(mission.lines[0].it)).toBeInTheDocument();
    await user.click(panel.getByRole("button", { name: /entendi/i }));
    expect(saved().steps[mission.id]).toEqual(["listen"]);
    expect(panel.getByRole("button", { name: /shadowing/i })).toHaveAttribute("aria-current", "step");
  });
});

describe("etapa shadowing", () => {
  it("dá retorno palavra por palavra", async () => {
    const { user, panel } = await openMission(/^shadowing/i);
    await user.click(panel.getByRole("button", { name: "Falar" }));
    say("ciao io sono Marco e");
    expect(panel.getByText("83%")).toBeInTheDocument();
    expect(panel.getByText("tu?")).toHaveAttribute("data-ok", "false");
    expect(panel.getByText("Marco.")).toHaveAttribute("data-ok", "true");
  });

  it("explica quando o microfone está bloqueado", async () => {
    const { user, panel } = await openMission(/^shadowing/i);
    await user.click(panel.getByRole("button", { name: "Falar" }));
    act(() => listener.onEnd("not-allowed"));
    expect(panel.getByRole("alert")).toHaveTextContent(/microfone/i);
  });

  it("conclui depois da última frase", async () => {
    const { user, panel } = await openMission(/^shadowing/i);
    for (let i = 1; i < mission.lines.length; i++) await user.click(panel.getByRole("button", { name: "Próxima frase" }));
    await user.click(panel.getByRole("button", { name: "Concluir shadowing" }));
    expect(saved().steps[mission.id]).toEqual(["shadow"]);
  });

  it("funciona sem reconhecimento de voz", async () => {
    vi.mocked(speech.canRecognize).mockReturnValue(false);
    const { panel } = await openMission(/^shadowing/i);
    expect(panel.queryByRole("button", { name: "Falar" })).not.toBeInTheDocument();
    expect(panel.getByText(/navegador não reconhece fala/i)).toBeInTheDocument();
    expect(panel.getByRole("button", { name: "Próxima frase" })).toBeEnabled();
  });
});

describe("etapa lembrar", () => {
  it("mostra só o português, agenda cada frase e repete as erradas", async () => {
    const { user, panel } = await openMission(/lembrar/i);
    expect(panel.getByText(mission.lines[0].pt)).toBeInTheDocument();
    expect(panel.queryByText(mission.lines[0].it)).not.toBeInTheDocument();

    await user.click(panel.getByRole("button", { name: "Ver resposta" }));
    expect(panel.getByText(mission.lines[0].it)).toBeInTheDocument();
    await user.click(panel.getByRole("button", { name: "Errei" }));
    for (let i = 1; i < mission.lines.length; i++) {
      await user.click(panel.getByRole("button", { name: "Ver resposta" }));
      await user.click(panel.getByRole("button", { name: "Acertei" }));
    }
    expect(saved().steps[mission.id]).toBeUndefined();
    expect(panel.getByText(mission.lines[0].pt)).toBeInTheDocument();
    await user.click(panel.getByRole("button", { name: "Ver resposta" }));
    await user.click(panel.getByRole("button", { name: "Acertei" }));

    expect(saved().steps[mission.id]).toEqual(["recall"]);
    expect(Object.keys(saved().cards)).toHaveLength(6);
    expect(saved().cards[cardId(mission.id, 0)]).toEqual({ box: 0, due: addDays(today(), 1) });
  });

  it("revela a resposta depois da fala", async () => {
    const { user, panel } = await openMission(/lembrar/i);
    await user.click(panel.getByRole("button", { name: "Falar" }));
    say("ciao io sono Marco e tu");
    expect(panel.getByText("100%")).toBeInTheDocument();
    expect(panel.getByRole("button", { name: "Acertei" })).toBeInTheDocument();
  });
});

describe("etapa Contar (4/3/2)", () => {
  /** Faz as três rodadas inteiras, dizendo em cada uma as falas dadas. */
  async function tellThreeTimes(said: string[]) {
    const { panel } = await openMission(/^contar/i);
    vi.useFakeTimers();
    try {
      for (const [i, seconds] of roundsFor(mission).entries()) {
        fireEvent.click(panel.getByRole("button", { name: /começar rodada/i }));
        act(() => listener.onText(said[i]));
        act(() => { vi.advanceTimersByTime(seconds * 1000 + 500); });
      }
    } finally {
      vi.useRealTimers();
    }
    return panel;
  }

  it("mostra as três rodadas e o que fazer em cada uma antes de começar", async () => {
    const { panel } = await openMission(/^contar/i);
    const rounds = within(panel.getByRole("list", { name: "Rodadas" })).getAllByRole("listitem");
    expect(rounds).toHaveLength(3);
    expect(rounds[0]).toHaveAttribute("aria-current", "step");
    expect(rounds[0]).toHaveTextContent(/com calma/i);
    expect(rounds[1]).toHaveTextContent(/a mesma história/i);
    expect(rounds[2]).toHaveTextContent(/corte/i);
  });

  it("compara a primeira rodada com a última", async () => {
    const words = "uno due tre quattro cinque sei sette otto nove dieci";
    const panel = await tellThreeTimes([words, words, words]);
    expect(panel.getByText(/^Seu ritmo foi de \d+ para \d+ palavras por minuto/)).toBeInTheDocument();
  });

  it("não elogia quando o ritmo não subiu", async () => {
    const panel = await tellThreeTimes(["uno due tre quattro cinque sei sette otto", "uno due", "uno"]);
    expect(panel.getByText(/não subiu/)).toBeInTheDocument();
  });

  it("faz três rodadas cada vez mais curtas e registra o tempo falado", async () => {
    const { panel } = await openMission(/^contar/i);
    vi.useFakeTimers();
    try {
      for (const [seconds, label] of [[60, "1:00"], [45, "0:45"], [30, "0:30"]] as const) {
        expect(panel.getByRole("timer")).toHaveTextContent(label);
        fireEvent.click(panel.getByRole("button", { name: /começar rodada/i }));
        act(() => listener.onText("ciao mi chiamo Ana e sono di Recife"));
        act(() => { vi.advanceTimersByTime(seconds * 1000 + 500); });
      }
      expect(panel.getByText("16 palavras/min")).toBeInTheDocument();
      fireEvent.click(panel.getByRole("button", { name: "Concluir missão" }));
    } finally {
      vi.useRealTimers();
    }
    expect(saved().steps[mission.id]).toEqual(["speak"]);
    expect(Object.values(saved().practice)[0]).toBe(135);
  });
});

describe("revisão", () => {
  it("fica desativada sem frases vencidas", () => {
    render(<App />);
    expect(screen.getByRole("button", { name: /revisar/i })).toBeDisabled();
  });

  it("revisa as frases vencidas e aumenta o intervalo", async () => {
    const id = cardId(mission.id, 2);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(gradeCard(emptyProgress, id, true, addDays(today(), -1))));
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: /revisar 1/i }));
    const panel = within(screen.getByRole("dialog", { name: /revisão/i }));
    await user.click(panel.getByRole("button", { name: "Ver resposta" }));
    await user.click(panel.getByRole("button", { name: "Acertei" }));
    expect(saved().cards[id]).toEqual({ box: 1, due: addDays(today(), 3) });
    expect(panel.getByText(/revisão em dia/i)).toBeInTheDocument();
  });
});

describe("palavras", () => {
  it("apresenta o pacote, cobra de memória e agenda as revisões", async () => {
    const user = userEvent.setup();
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /^Palavras da fase Suoni/ }));
    const panel = within(screen.getByRole("dialog", { name: /palavras/i }));
    const pack = packsOf("suoni")[0];
    await user.click(panel.getByRole("button", { name: /^Pacote 1,/ }));
    expect(panel.getByText(pack.words[0].it)).toBeInTheDocument();
    for (let i = 1; i < pack.words.length; i++) await user.click(panel.getByRole("button", { name: "Próxima frase" }));
    await user.click(panel.getByRole("button", { name: "Agora de memória" }));
    for (const w of pack.words) {
      expect(panel.getByText(w.pt)).toBeInTheDocument();
      await user.click(panel.getByRole("button", { name: "Ver resposta" }));
      await user.click(panel.getByRole("button", { name: "Acertei" }));
    }
    expect(saved().cards[wordId(pack.words[0])]).toEqual({ box: 0, due: addDays(today(), 1) });
    expect(panel.getByRole("button", { name: /^Pacote 1, concluído/ })).toBeInTheDocument();
  });
});

describe("etapa papéis", () => {
  // A voz do app termina na hora, passando a vez para a pessoa.
  beforeEach(() => { vi.mocked(speech.speak).mockImplementation((_, options) => options?.onEnd?.()); });

  it("alterna as falas, reage à voz e manda as difíceis para a revisão", async () => {
    const { user, panel } = await openMission(/^papéis/i);
    const { lines } = dialoguesOf(mission)[1];
    await user.click(panel.getByRole("button", { name: /^Alla festa/ }));
    await user.click(panel.getByRole("button", { name: "Encenar o diálogo" }));

    expect(panel.getByText(lines[0].it)).toBeInTheDocument();
    expect(panel.getByText(lines[1].pt)).toBeInTheDocument();
    expect(panel.queryByText(lines[1].it)).not.toBeInTheDocument();

    await user.click(panel.getByRole("button", { name: "Falar" }));
    say("no credo di no io sono Paolo");
    await user.click(panel.getByRole("button", { name: "Continuar" }));
    for (const i of [3, 5]) {
      expect(panel.getByText(lines[i].pt)).toBeInTheDocument();
      await user.click(panel.getByRole("button", { name: "Ver resposta" }));
      await user.click(panel.getByRole("button", { name: "Continuar" }));
    }

    expect(panel.getByText("1 de 3 falas sem ajuda")).toBeInTheDocument();
    expect(saved().talks[`${mission.id}:1`]).toBe(1);
    expect(Object.keys(saved().cards)).toEqual([dialogueCardId(mission.id, 1, 3), dialogueCardId(mission.id, 1, 5)]);
  });

  it("deixa trocar de papel e começar falando", async () => {
    const { user, panel } = await openMission(/^papéis/i);
    const { lines } = dialoguesOf(mission)[1];
    await user.click(panel.getByRole("button", { name: /^Alla festa/ }));
    await user.click(panel.getByRole("button", { name: "Encenar o diálogo" }));
    await user.click(panel.getByRole("button", { name: "Trocar de papel" }));
    expect(panel.getByText(lines[0].pt)).toBeInTheDocument();
    expect(panel.queryByText(lines[0].it)).not.toBeInTheDocument();
  });

  it("não trava se o navegador não terminar o áudio", async () => {
    vi.mocked(speech.speak).mockImplementation(() => {});
    const { user, panel } = await openMission(/^papéis/i);
    await user.click(panel.getByRole("button", { name: /^Alla festa/ }));
    await user.click(panel.getByRole("button", { name: "Encenar o diálogo" }));
    await user.click(panel.getByRole("button", { name: "Minha vez" }));
    expect(panel.getByText(dialoguesOf(mission)[1].lines[1].pt)).toBeInTheDocument();
  });
});

describe("painel de hoje", () => {
  it("reúne revisão, palavras e missão, e abre o pacote direto", async () => {
    const user = userEvent.setup();
    render(<App />);
    const day = within(screen.getByRole("complementary", { name: "Hoje" }));
    expect(day.getByRole("button", { name: /revisar/i })).toBeDisabled();
    expect(day.getByRole("button", { name: /continuar/i })).toBeEnabled();
    await user.click(day.getByRole("button", { name: /pacote 1/i }));
    expect(within(screen.getByRole("dialog", { name: /palavras/i })).getByText(packsOf("suoni")[0].words[0].it)).toBeInTheDocument();
  });

  it("oferece uma missão de trabalho desde o começo e avança dentro dela", async () => {
    const [first, second] = PHASES.filter((p) => p.work).flatMap((p) => p.missions);
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    await user.click(screen.getByRole("button", { name: /^No trabalho/ }));
    expect(screen.getByRole("dialog", { name: first.title })).toBeInTheDocument();
    unmount();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(STEPS.reduce((p, s) => completeStep(p, first.id, s, today()), emptyProgress)));
    render(<App />);
    expect(screen.getByRole("button", { name: /^No trabalho/ })).toHaveTextContent(second.title);
    expect(screen.getByRole("button", { name: /continuar/i })).toHaveTextContent(mission.title);
  });

  it("mostra os dias praticados na semana", () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(completeStep(emptyProgress, mission.id, "listen", today())));
    render(<App />);
    expect(screen.getByRole("img", { name: "1 de 7 dias praticados na última semana" })).toBeInTheDocument();
  });
});

describe("troca de idioma", () => {
  const savedIn = (lang: Lang) => parseProgress(localStorage.getItem(storageKey(lang)));

  it("passa o mapa inteiro para o inglês e lembra da escolha", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    expect(screen.getByRole("button", { name: "Estudar italiano" })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "Estudar inglês" }));
    for (const phase of PHASES) {
      fireEvent.click(screen.getByRole("button", { name: new RegExp(`: ${phase.subtitle}$`) }));
      for (const m of phase.missions) expect(screen.getAllByText(m.en.title).length).toBeGreaterThan(0);
    }
    expect(localStorage.getItem(LANG_KEY)).toBe("en");
    unmount();
    render(<App />);
    expect(screen.getByRole("button", { name: "Estudar inglês" })).toHaveAttribute("aria-pressed", "true");
  });

  it("mantém a missão aberta e troca voz, frase e progresso", async () => {
    const { user } = await openMission(/^shadowing/i);
    await user.click(screen.getByRole("button", { name: "Estudar inglês" }));
    const panel = within(screen.getByRole("dialog", { name: mission.en.title }));
    await user.click(panel.getByRole("button", { name: /^shadowing/i }));
    expect(panel.getByText(mission.lines[0].en)).toBeInTheDocument();
    await user.click(panel.getAllByRole("button", { name: "Ouvir" })[1]); // O primeiro é a etapa.
    expect(speech.speak).toHaveBeenLastCalledWith(mission.lines[0].en, expect.objectContaining({ lang: "en" }));
    await user.click(panel.getByRole("button", { name: "Falar" }));
    expect(listener.lang).toBe("en");
    say("hi I am Marco what about you");
    expect(panel.getByText("100%")).toBeInTheDocument();
    for (let i = 1; i < mission.lines.length; i++) await user.click(panel.getByRole("button", { name: "Próxima frase" }));
    await user.click(panel.getByRole("button", { name: "Concluir shadowing" }));
    expect(savedIn("en").steps[mission.id]).toEqual(["shadow"]);
    expect(savedIn("it").steps[mission.id]).toBeUndefined();
  });

  it.each([["de", "alemão"], ["fr", "francês"]] as const)("estuda em %s com voz, títulos e progresso próprios", async (lang, name) => {
    const { user } = await openMission(/^shadowing/i);
    await user.click(screen.getByRole("button", { name: `Estudar ${name}` }));
    for (const phase of PHASES) {
      fireEvent.click(screen.getByRole("button", { name: new RegExp(`: ${phase.subtitle}$`) }));
      for (const m of phase.missions) expect(screen.getAllByText(shown(missionText(m, lang).title)).length).toBeGreaterThan(0);
    }
    const panel = within(screen.getByRole("dialog", { name: mission[lang].title }));
    await user.click(panel.getByRole("button", { name: /^shadowing/i }));
    await user.click(panel.getAllByRole("button", { name: "Ouvir" })[1]);
    expect(speech.speak).toHaveBeenLastCalledWith(mission.lines[0][lang], expect.objectContaining({ lang }));
    for (let i = 1; i < mission.lines.length; i++) await user.click(panel.getByRole("button", { name: "Próxima frase" }));
    await user.click(panel.getByRole("button", { name: "Concluir shadowing" }));
    expect(savedIn(lang).steps[mission.id]).toEqual(["shadow"]);
    expect(savedIn("it").steps[mission.id]).toBeUndefined();
  });

  it("deixa escolher com qual idioma comparar e lembra da escolha", async () => {
    const { user, panel } = await openMission(/lembrar/i);
    await user.click(panel.getByRole("button", { name: "Ver resposta" }));
    expect(panel.getByRole("button", { name: "Comparar com inglês" })).toHaveAttribute("aria-pressed", "true");
    expect(panel.queryByRole("button", { name: "Comparar com italiano" })).not.toBeInTheDocument();
    await user.click(panel.getByRole("button", { name: "Comparar com francês" }));
    expect(panel.getByText(shown(mission.lines[0].fr))).toBeInTheDocument();
    expect(panel.queryByText(mission.lines[0].en)).not.toBeInTheDocument();
    expect(speech.speak).toHaveBeenLastCalledWith(mission.lines[0].fr, { lang: "fr" });
    await user.click(panel.getByRole("button", { name: "Acertei" }));
    await user.click(panel.getByRole("button", { name: "Ver resposta" }));
    expect(panel.getByText(shown(mission.lines[1].fr))).toBeInTheDocument();
  });

  it("mostra a mesma frase no outro idioma, mas só depois da resposta", async () => {
    const { user, panel } = await openMission(/lembrar/i);
    expect(panel.queryByText(mission.lines[0].en)).not.toBeInTheDocument();
    await user.click(panel.getByRole("button", { name: "Ver resposta" }));
    await user.click(panel.getByRole("button", { name: /^Ouvir em inglês/ }));
    expect(speech.speak).toHaveBeenLastCalledWith(mission.lines[0].en, { lang: "en" });
  });

  it("não quebra a sequência de dias de um idioma ao estudar o outro", () => {
    localStorage.setItem(storageKey("en"), JSON.stringify(completeStep(emptyProgress, mission.id, "listen", addDays(today(), -1))));
    localStorage.setItem(storageKey("it"), JSON.stringify(completeStep(emptyProgress, mission.id, "listen", today())));
    localStorage.setItem(storageKey("fr"), JSON.stringify(completeStep(emptyProgress, mission.id, "listen", addDays(today(), -2))));
    localStorage.setItem(storageKey("de"), JSON.stringify(completeStep(emptyProgress, mission.id, "listen", addDays(today(), -3))));
    render(<App />);
    expect(screen.getByText("4 dias seguidos")).toBeInTheDocument();
  });
});

describe("escolha da voz", () => {
  const voice = (name: string) => ({ name, voiceURI: name, lang: "it-IT", localService: true });

  it("troca a voz na etapa Ouvir e toca uma amostra", async () => {
    vi.stubGlobal("speechSynthesis", Object.assign(new EventTarget(), { getVoices: () => [voice("Alice"), voice("Google italiano")] }));
    try {
      const { user, panel } = await openMission();
      const select = panel.getByRole("combobox", { name: "Voz" });
      expect(select).toHaveValue("Alice");
      await user.selectOptions(select, "Google italiano");
      expect(select).toHaveValue("Google italiano");
      expect(speech.speak).toHaveBeenLastCalledWith(mission.lines[0].it, { lang: "it" });
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe("frases da pessoa na revisão", () => {
  it("entram no idioma em estudo e, depois de respondidas, voltam no dia seguinte", async () => {
    const phrase = { id: 1, pt: "Cadê o gato?", it: "Dov'è il gatto?", en: "Where is the cat?", de: "Wo ist die Katze?", fr: "Où est le chat ?" };
    vi.mocked(phrasesLib.fetchPhrases).mockResolvedValue([phrase]);
    const user = userEvent.setup();
    render(<App />);
    await user.click(await screen.findByRole("button", { name: "Revisar 1 frase" }));
    const panel = within(screen.getByRole("dialog", { name: /revisão/i }));
    expect(panel.getByText(phrase.pt)).toBeInTheDocument();
    await user.click(panel.getByRole("button", { name: "Ver resposta" }));
    expect(panel.getByText(phrase.it)).toBeInTheDocument();
    await user.click(panel.getByRole("button", { name: "Acertei" }));
    expect(saved().cards["p:Cadê o gato?"].due).toBe(addDays(today(), 1));
    expect(screen.getByRole("button", { name: "Revisar 0 frases" })).toBeDisabled();
    // No outro idioma ela ainda não foi treinada.
    await user.click(screen.getByRole("button", { name: "Estudar inglês" }));
    expect(screen.getByRole("button", { name: "Revisar 1 frase" })).toBeEnabled();
  });
});

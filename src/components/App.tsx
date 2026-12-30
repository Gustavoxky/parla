"use client";

import { useEffect, useState } from "react";
import { PHASES, phaseOf, type Mission } from "@/lib/curriculum";
import { nextMission } from "@/lib/progress";
import { fetchPhrases, reviewCards, type Phrase } from "@/lib/phrases";
import type { Pack } from "@/lib/vocabulary";
import { useLang, useProgress, useToday } from "@/lib/store";
import { startSync } from "@/lib/sync";
import { LangSwitch } from "./LangSwitch";
import { MethodPanel } from "./MethodPanel";
import { MindMap } from "./MindMap";
import { MissionPanel } from "./MissionPanel";
import { PhaseList } from "./PhaseList";
import { PhrasesPanel } from "./PhrasesPanel";
import type { DeckCard } from "./RecallDeck";
import { ReviewPanel } from "./ReviewPanel";
import { TodayPanel } from "./TodayPanel";
import { useStacked } from "./useStacked";
import { WordsPanel } from "./WordsPanel";

/** Revisões longas demais afastam; o resto continua vencido para a próxima rodada. */
const REVIEW_LIMIT = 30;

type View = { kind: "mission"; mission: Mission } | { kind: "words"; phaseId: string; pack?: Pack } | { kind: "review"; cards: DeckCard[] } | { kind: "phrases" } | { kind: "method" } | null;

export function App() {
  const lang = useLang();
  const Missions = useStacked() ? PhaseList : MindMap;
  const progress = useProgress();
  const [view, setView] = useState<View>(null);
  const [expanded, setExpanded] = useState<string>();
  const day = useToday();
  const [phrases, setPhrases] = useState<Phrase[]>([]);
  useEffect(startSync, []);
  useEffect(() => {
    // Sem servidor a revisão segue com o resto; o painel de frases é que mostra o erro.
    fetchPhrases().then(setPhrases, () => {});
  }, []);
  const due = reviewCards(progress, phrases, day);
  const next = nextMission(progress);
  const close = () => setView(null);
  // Missão e pacote continuam abertos no outro idioma; a revisão é uma lista só daquele.
  const onSwitch = () => setView((v) => (v?.kind === "review" ? null : v?.kind === "words" ? { ...v, pack: undefined } : v));
  const open = (mission: Mission) => {
    setExpanded(phaseOf(mission.id)?.id);
    setView({ kind: "mission", mission });
  };

  const openWords = (phaseId: string, pack?: Pack) => {
    setExpanded(phaseId);
    setView({ kind: "words", phaseId, pack });
  };
  // Até a pessoa escolher outra, fica aberta a fase em que ela está.
  const openPhaseId = expanded ?? (next && phaseOf(next.id)?.id) ?? PHASES[0].id;

  return (
    <div className="app">
      <header className="topbar">
        <h1 lang="it" className="text-2xl font-semibold">Parla!</h1>
        <div className="flex items-center gap-2">
          <LangSwitch onSwitch={onSwitch} />
          <button className="btn btn-quiet" onClick={() => setView({ kind: "method" })}>O método</button>
        </div>
      </header>
      <main className="stage" data-panel={view !== null}>
        <TodayPanel
          progress={progress} day={day} due={due.length} next={next}
          onReview={() => setView({ kind: "review", cards: due.slice(0, REVIEW_LIMIT) })}
          onOpen={open} onOpenPack={openWords} onPhrases={() => setView({ kind: "phrases" })}
        />
        <Missions progress={progress} nextId={next?.id} openPhaseId={openPhaseId} onExpand={setExpanded} onOpen={open} onOpenWords={openWords} />
        {view?.kind === "mission" && <MissionPanel key={`${lang}:${view.mission.id}`} mission={view.mission} onClose={close} onOpen={open} onOpenWords={openWords} />}
        {view?.kind === "words" && <WordsPanel key={`${lang}:${view.phaseId}`} phaseId={view.phaseId} initial={view.pack} onClose={close} />}
        {view?.kind === "review" && <ReviewPanel cards={view.cards} onClose={close} />}
        {view?.kind === "phrases" && <PhrasesPanel phrases={phrases} setPhrases={setPhrases} onClose={close} />}
        {view?.kind === "method" && <MethodPanel onImport={setPhrases} onClose={close} />}
      </main>
    </div>
  );
}

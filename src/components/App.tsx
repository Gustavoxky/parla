"use client";

import { useEffect, useState } from "react";
import { phaseOf, type Mission } from "@/lib/curriculum";
import { nextMission } from "@/lib/progress";
import { dueCards } from "@/lib/srs";
import { findCard, type Pack } from "@/lib/vocabulary";
import { useLang, useProgress, useToday } from "@/lib/store";
import { startSync } from "@/lib/sync";
import { LangSwitch } from "./LangSwitch";
import { MethodPanel } from "./MethodPanel";
import { MindMap } from "./MindMap";
import { MissionPanel } from "./MissionPanel";
import { ReviewPanel } from "./ReviewPanel";
import { TodayPanel } from "./TodayPanel";
import { WordsPanel } from "./WordsPanel";

/** Revisões longas demais afastam; o resto continua vencido para a próxima rodada. */
const REVIEW_LIMIT = 30;

type View = { kind: "mission"; mission: Mission } | { kind: "words"; phaseId: string; pack?: Pack } | { kind: "review"; ids: string[] } | { kind: "method" } | null;

export function App() {
  const lang = useLang();
  const progress = useProgress();
  const [view, setView] = useState<View>(null);
  const day = useToday();
  useEffect(startSync, []);
  const due = dueCards(progress.cards, day).filter(findCard);
  const next = nextMission(progress);
  const close = () => setView(null);
  // Missão e pacote continuam abertos no outro idioma; a revisão é uma lista só daquele.
  const onSwitch = () => setView((v) => (v?.kind === "review" ? null : v?.kind === "words" ? { ...v, pack: undefined } : v));
  const open = (mission: Mission) => setView({ kind: "mission", mission });

  const openWords = (phaseId: string, pack?: Pack) => setView({ kind: "words", phaseId, pack });
  const openPhaseId = view?.kind === "mission" ? phaseOf(view.mission.id)?.id : view?.kind === "words" ? view.phaseId : undefined;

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
          onReview={() => setView({ kind: "review", ids: due.slice(0, REVIEW_LIMIT) })}
          onOpen={open} onOpenPack={openWords}
        />
        <MindMap progress={progress} nextId={next?.id} openPhaseId={openPhaseId} onOpen={open} onOpenWords={openWords} />
        {view?.kind === "mission" && <MissionPanel key={`${lang}:${view.mission.id}`} mission={view.mission} onClose={close} onOpen={open} onOpenWords={openWords} />}
        {view?.kind === "words" && <WordsPanel key={`${lang}:${view.phaseId}`} phaseId={view.phaseId} initial={view.pack} onClose={close} />}
        {view?.kind === "review" && <ReviewPanel ids={view.ids} onClose={close} />}
        {view?.kind === "method" && <MethodPanel onClose={close} />}
      </main>
    </div>
  );
}

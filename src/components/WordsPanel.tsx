import { useState } from "react";
import { phaseTitle, PHASES } from "@/lib/curriculum";
import { useLang, useProgress } from "@/lib/store";
import { packDone, packsOf, wordId, wordIn, type Pack } from "@/lib/vocabulary";
import { grade, practice } from "./MissionPanel";
import { Panel } from "./Panel";
import { RecallDeck } from "./RecallDeck";
import { ShadowStep } from "./ShadowStep";

export function WordsPanel({ phaseId, initial, onClose }: { phaseId: string; initial?: Pack; onClose: () => void }) {
  const lang = useLang();
  const progress = useProgress();
  const [open, setOpen] = useState<{ pack: Pack; stage: "learn" | "recall" } | null>(initial ? { pack: initial, stage: "learn" } : null);
  const phase = PHASES.find((p) => p.id === phaseId);
  const packs = packsOf(phaseId);
  const next = packs.find((k) => !packDone(progress, k));

  return (
    <Panel title={`Palavras: ${phase ? phaseTitle(phase, lang) : ""}`} subtitle="As mais usadas no dia a dia, sempre em frases" color={phase?.color} onClose={onClose}>
      {!open && (
        <section className="step">
          <p>Um pacote por dia, cerca de dez minutos. As frases voltam sozinhas na revisão.</p>
          {next && (
            <button className="btn btn-primary self-start" onClick={() => setOpen({ pack: next, stage: "learn" })}>Estudar o próximo: pacote {next.number}</button>
          )}
          <ul className="flex flex-col gap-2">
            {packs.map((pack) => {
              const done = packDone(progress, pack);
              return (
                <li key={pack.number}>
                  <button
                    className="pack"
                    data-done={done}
                    aria-label={`Pacote ${pack.number}, ${done ? "concluído" : "novo"}`}
                    onClick={() => setOpen({ pack, stage: "learn" })}
                  >
                    <span className="font-medium">Pacote {pack.number}{done && " ✓"}</span>
                    <span lang={lang} className="hint">{pack.words.map((w) => wordIn(w, lang)).join(", ")}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      {open && <button className="btn btn-quiet mt-3 ml-2" onClick={() => setOpen(null)}>Voltar aos pacotes</button>}
      {open?.stage === "learn" && (
        <ShadowStep lines={open.pack.words.map((w) => ({ ...w, word: wordIn(w, lang) }))} doneLabel="Agora de memória" onPractice={practice} onDone={() => setOpen({ ...open, stage: "recall" })} />
      )}
      {open?.stage === "recall" && (
        <RecallDeck cards={open.pack.words.map((w) => ({ ...w, id: wordId(w) }))} onGrade={grade} onPractice={practice} onDone={() => setOpen(null)} />
      )}
    </Panel>
  );
}

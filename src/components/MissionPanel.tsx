import { useState } from "react";
import { cardId, missionText, phaseOf, type Mission } from "@/lib/curriculum";
import { dialoguesOf } from "@/lib/dialogues";
import { LANG_INFO } from "@/lib/lang";
import { today } from "@/lib/dates";
import { completeStep, gradeCard, logPractice, nextMission, STEPS, type Step } from "@/lib/progress";
import { updateProgress, useLang, useProgress } from "@/lib/store";
import { ListenStep } from "./ListenStep";
import { Panel } from "./Panel";
import { RecallDeck } from "./RecallDeck";
import { ShadowStep } from "./ShadowStep";
import { SpeakStep } from "./SpeakStep";
import { DialogueStep } from "./DialogueStep";

const LABELS: Record<Step, string> = { listen: "Ouvir", shadow: "Shadowing", recall: "Lembrar", speak: "Contar" };

export const practice = (seconds: number) => updateProgress((p) => logPractice(p, seconds, today()));
export const grade = (id: string, correct: boolean) => updateProgress((p) => gradeCard(p, id, correct, today()));

type Props = { mission: Mission; onClose: () => void; onOpen: (mission: Mission) => void; onOpenWords: (phaseId: string) => void };

export function MissionPanel({ mission, onClose, onOpen, onOpenWords }: Props) {
  const lang = useLang();
  const text = missionText(mission, lang);
  const progress = useProgress();
  const done = progress.steps[mission.id] ?? [];
  const [step, setStep] = useState<Step | "roles" | "end">(() => STEPS.find((s) => !done.includes(s)) ?? "listen");
  const phase = phaseOf(mission.id);
  const next = nextMission(progress);
  const rolesDone = dialoguesOf(mission).every((_, i) => progress.talks[`${mission.id}:${i}`]);

  function finish(finished: Step) {
    updateProgress((p) => completeStep(p, mission.id, finished, today()));
    const all = [...done, finished];
    // Segue em frente; se pulou alguma etapa, volta para ela no final.
    const following = STEPS.slice(STEPS.indexOf(finished) + 1).find((s) => !all.includes(s));
    setStep(following ?? STEPS.find((s) => !all.includes(s)) ?? "end");
  }

  return (
    <Panel title={text.title} lang={lang} subtitle={text.goal} color={phase?.color} onClose={onClose}>
      <nav className="steps" aria-label="Etapas da missão">
        {STEPS.map((s) => (
          <button key={s} aria-current={step === s ? "step" : undefined} data-done={done.includes(s)} onClick={() => setStep(s)}>
            {LABELS[s]}
            {done.includes(s) && <span className="sr-only"> (feita)</span>}
          </button>
        ))}
        <button aria-current={step === "roles" ? "step" : undefined} data-done={rolesDone} onClick={() => setStep("roles")}>
          Papéis
        </button>
      </nav>
      {step === "listen" && <ListenStep lines={mission.lines} note={text.note} doneLabel="Entendi, ir para o shadowing" onDone={() => finish("listen")} />}
      {step === "shadow" && <ShadowStep lines={mission.lines} doneLabel="Concluir shadowing" onPractice={practice} onDone={() => finish("shadow")} />}
      {step === "recall" && (
        <RecallDeck
          cards={mission.lines.map((line, i) => ({ ...line, id: cardId(mission.id, i) }))}
          onGrade={grade}
          onPractice={practice}
          onDone={() => finish("recall")}
        />
      )}
      {step === "speak" && <SpeakStep mission={mission} onPractice={practice} onDone={() => finish("speak")} />}
      {step === "roles" && <DialogueStep mission={mission} />}
      {step === "end" && (
        <section className="step">
          <p lang={lang} className="text-4xl font-semibold">{LANG_INFO[lang].praise}</p>
          <p>Missão completa. As frases dela voltam na revisão a partir de amanhã, em intervalos cada vez maiores.</p>
          <p>Falta usar tudo isso em conversa: encene os diálogos antes de seguir.</p>
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-primary" onClick={() => setStep("roles")}>Encenar os diálogos</button>
            {phase && <button className="btn" onClick={() => onOpenWords(phase.id)}>Palavras da fase</button>}
            {next && <button className="btn" onClick={() => onOpen(next)}>Próxima: {missionText(next, lang).title}</button>}
          </div>
          {!next && (
            <p>Você percorreu o mapa inteiro. Agora o melhor treino é conversar com gente de verdade, toda semana.</p>
          )}
        </section>
      )}
    </Panel>
  );
}

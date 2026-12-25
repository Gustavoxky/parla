import { useState } from "react";
import type { Mission } from "@/lib/curriculum";
import { today } from "@/lib/dates";
import { dialogueCardId, dialoguesOf, dialogueTitle } from "@/lib/dialogues";
import { logTalk } from "@/lib/progress";
import { updateProgress, useLang, useProgress } from "@/lib/store";
import { ListenStep } from "./ListenStep";
import { grade, practice } from "./MissionPanel";
import { RolePlay } from "./RolePlay";

type View = { dialogue: number; stage: "listen" } | { dialogue: number; stage: "play"; role: 0 | 1 };

export function DialogueStep({ mission }: { mission: Mission }) {
  const progress = useProgress();
  const lang = useLang();
  const [view, setView] = useState<View | null>(null);
  const dialogues = dialoguesOf(mission);

  if (!view)
    return (
      <section className="step">
        <p>{dialogues.length} conversas sobre o tema. Ouça uma delas e depois faça um dos papéis.</p>
        <ul className="flex flex-col gap-2">
          {dialogues.map((d, i) => {
            const done = Boolean(progress.talks[`${mission.id}:${i}`]);
            return (
              <li key={d.title}>
                <button className="pack" data-done={done} onClick={() => setView({ dialogue: i, stage: "listen" })}>
                  <span lang={lang} className="font-medium">{dialogueTitle(d, lang)}{done && " ✓"}</span>
                  <span className="hint">{d.lines.length} falas</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    );

  const { dialogue } = view;
  const { lines } = dialogues[dialogue];

  if (view.stage === "listen")
    return <ListenStep lines={lines} doneLabel="Encenar o diálogo" onDone={() => setView({ dialogue, stage: "play", role: 1 })} />;

  return (
    <RolePlay
      key={view.role}
      lines={lines}
      role={view.role}
      onPractice={practice}
      onMissed={(line) => grade(dialogueCardId(mission.id, dialogue, line), false)}
      onDone={() => updateProgress((p) => logTalk(p, `${mission.id}:${dialogue}`, today()))}
      onSwitch={() => setView({ dialogue, stage: "play", role: view.role === 0 ? 1 : 0 })}
      onExit={() => setView(null)}
    />
  );
}

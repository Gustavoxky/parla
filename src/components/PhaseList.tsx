import { MISSIONS, missionText, PHASES, phaseTitle, type Phase } from "@/lib/curriculum";
import { LANG_INFO } from "@/lib/lang";
import { missionStatus } from "@/lib/progress";
import { useLang } from "@/lib/store";
import { packDone, packsOf } from "@/lib/vocabulary";
import type { MapProps } from "./MindMap";
import { MissionMark, STATUS } from "./MissionMark";

/** O mapa em forma de lista, para telas estreitas: também só com uma fase aberta. */
export function PhaseList(props: MapProps) {
  const lang = useLang();
  const done = MISSIONS.filter((m) => missionStatus(props.progress, m.id) === "done").length;
  return (
    <div className="path">
      <header className="path-head">
        <h2 lang={lang} className="text-xl font-semibold">{LANG_INFO[lang].root}</h2>
        <p className="hint">{done} de {MISSIONS.length}</p>
      </header>
      {PHASES.map((phase) => <PhaseSection key={phase.id} phase={phase} {...props} />)}
    </div>
  );
}

function PhaseSection({ phase, progress, nextId, openPhaseId, onExpand, onOpen, onOpenWords }: MapProps & { phase: Phase }) {
  const lang = useLang();
  const packs = packsOf(phase.id);
  const packsDone = packs.filter((k) => packDone(progress, k)).length;
  const title = phaseTitle(phase, lang);
  const open = phase.id === openPhaseId;
  return (
    <section className="phase">
      <button className="phase-head" aria-expanded={open} aria-label={`Fase ${title}: ${phase.subtitle}`} onClick={() => onExpand(phase.id)}>
        <span lang={lang}>{title}</span>
        <span className="hint">{phase.level}</span>
      </button>
      {open && (
        <ul className="rows">
          {phase.missions.map((mission) => {
            const text = missionText(mission, lang);
            return (
              <li key={mission.id}>
                <button className="row" data-next={mission.id === nextId} aria-label={`${text.title}, ${STATUS[missionStatus(progress, mission.id)]}`} onClick={() => onOpen(mission)}>
                  <span lang={lang}>{text.title}</span>
                  <MissionMark progress={progress} id={mission.id} />
                </button>
              </li>
            );
          })}
          <li>
            <button className="row row-words" aria-label={`Palavras da fase ${title}, ${packsDone} de ${packs.length} pacotes`} onClick={() => onOpenWords(phase.id)}>
              <span>Palavras</span>
              <span className="tabular-nums">{packsDone} de {packs.length}</span>
            </button>
          </li>
        </ul>
      )}
    </section>
  );
}

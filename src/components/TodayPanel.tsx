import { missionText, WORK_MISSIONS, type Mission } from "@/lib/curriculum";
import { lastWeek, nextMission, spokenMinutes, streak, type Progress } from "@/lib/progress";
import { useLang, usePracticeInAll } from "@/lib/store";
import { useSyncStatus } from "@/lib/sync";
import { nextPack, WORDS, wordsPracticed, type Pack } from "@/lib/vocabulary";

type Props = {
  progress: Progress;
  day: string;
  due: number;
  next?: Mission;
  onReview: () => void;
  onOpen: (mission: Mission) => void;
  onOpenPack: (phaseId: string, pack: Pack) => void;
  onPhrases: () => void;
};

const WEEKDAYS = ["D", "S", "T", "Q", "Q", "S", "S"];
const SYNC = {
  saving: "Salvando o progresso…",
  saved: undefined, // Só avisa quando há algo a saber.
  offline: "Sem contato com o banco de dados. O progresso está neste navegador e será enviado assim que der.",
};

/** O que fazer agora, na ordem do método: revisar, palavras novas, missão. */
export function TodayPanel({ progress, day, due, next, onReview, onOpen, onOpenPack, onPhrases }: Props) {
  const lang = useLang();
  const practiced = usePracticeInAll();
  const sync = useSyncStatus();
  const week = lastWeek(practiced, day);
  const days = streak(practiced, day);
  const words = nextPack(progress);
  const work = nextMission(progress, WORK_MISSIONS);

  return (
    <aside className="today" aria-label="Hoje">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-xl font-semibold">Hoje</h2>
        <p className="hint">{days} {days === 1 ? "dia seguido" : "dias seguidos"}</p>
      </div>
      <div className="week" role="img" aria-label={`${week.filter((d) => d.practiced).length} de 7 dias praticados na última semana`}>
        {week.map((d) => (
          <span key={d.day} data-on={d.practiced} data-today={d.day === day}>{WEEKDAYS[new Date(`${d.day}T12:00:00Z`).getUTCDay()]}</span>
        ))}
      </div>

      <div className="tasks">
        {next && (
          <button className="task task-main" onClick={() => onOpen(next)}>
            <span className="font-semibold">Continuar: <span lang={lang}>{missionText(next, lang).title}</span></span>
            <span>{missionText(next, lang).goal}</span>
          </button>
        )}
        {work && work !== next && (
          <button className="task" onClick={() => onOpen(work)}>
            <span className="font-medium">No trabalho: <span lang={lang}>{missionText(work, lang).title}</span></span>
          </button>
        )}
        <button className="task" disabled={due === 0} onClick={onReview}>
          <span className="font-medium">Revisar {due} {due === 1 ? "frase" : "frases"}</span>
        </button>
        {words && (
          <button className="task" onClick={() => onOpenPack(words.phaseId, words.pack)}>
            <span className="font-medium">Palavras novas, pacote {words.pack.number}</span>
          </button>
        )}
        <button className="task" onClick={onPhrases}>
          <span className="font-medium">Traduzir uma frase</span>
        </button>
      </div>

      <dl className="totals">
        <div><dt>Minutos falados</dt><dd>{spokenMinutes(progress)}</dd></div>
        <div><dt>Palavras</dt><dd>{wordsPracticed(progress)} de {WORDS.length}</dd></div>
      </dl>
      {sync && SYNC[sync] && <p className="hint" role="status">{SYNC[sync]}</p>}
    </aside>
  );
}

import { MISSIONS, missionText, PHASES, phaseOf, WORK_MISSIONS, type Mission } from "@/lib/curriculum";
import { lastWeek, missionStatus, nextMission, spokenMinutes, streak, type Progress } from "@/lib/progress";
import { useLang, usePracticeInAll } from "@/lib/store";
import { useSyncStatus } from "@/lib/sync";
import { nextPack, WORDS, wordIn, wordsPracticed, type Pack } from "@/lib/vocabulary";

type Props = {
  progress: Progress;
  day: string;
  due: number;
  next?: Mission;
  onReview: () => void;
  onOpen: (mission: Mission) => void;
  onOpenPack: (phaseId: string, pack: Pack) => void;
};

const WEEKDAYS = ["D", "S", "T", "Q", "Q", "S", "S"];
const SYNC = {
  saving: "Salvando o progresso…",
  saved: "Progresso salvo no banco de dados",
  offline: "Sem contato com o banco de dados. O progresso está neste navegador e será enviado assim que der.",
};
const accent = (color?: string) => ({ "--accent": color }) as React.CSSProperties;

/** O que fazer agora, na ordem do método: revisar, palavras novas, missão. */
export function TodayPanel({ progress, day, due, next, onReview, onOpen, onOpenPack }: Props) {
  const lang = useLang();
  const practiced = usePracticeInAll();
  const sync = useSyncStatus();
  const week = lastWeek(practiced, day);
  const days = streak(practiced, day);
  const words = nextPack(progress);
  const wordsPhase = PHASES.find((p) => p.id === words?.phaseId);
  const work = nextMission(progress, WORK_MISSIONS);
  const done = MISSIONS.filter((m) => missionStatus(progress, m.id) === "done").length;

  return (
    <aside className="today" aria-label="Hoje">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-2xl font-semibold">Hoje</h2>
        <p className="hint">{days} {days === 1 ? "dia seguido" : "dias seguidos"}</p>
      </div>
      <div className="week" role="img" aria-label={`${week.filter((d) => d.practiced).length} de 7 dias praticados na última semana`}>
        {week.map((d) => (
          <span key={d.day} data-on={d.practiced} data-today={d.day === day}>{WEEKDAYS[new Date(`${d.day}T12:00:00Z`).getUTCDay()]}</span>
        ))}
      </div>

      <div className="tasks">
        {next && (
          <button className="task task-main" style={accent(phaseOf(next.id)?.color)} onClick={() => onOpen(next)}>
            <span className="text-xl font-semibold">Continuar: <span lang={lang}>{missionText(next, lang).title}</span></span>
            <span>{missionText(next, lang).goal}</span>
          </button>
        )}
        {work && work !== next && (
          <button className="task" style={accent(phaseOf(work.id)?.color)} onClick={() => onOpen(work)}>
            <span className="font-medium">No trabalho: <span lang={lang}>{missionText(work, lang).title}</span></span>
            <span className="hint">{missionText(work, lang).goal}</span>
          </button>
        )}
        <button className="task" disabled={due === 0} onClick={onReview}>
          <span className="font-medium">Revisar {due} {due === 1 ? "frase" : "frases"}</span>
          <span className="hint">{due === 0 ? "Nada vencido por enquanto" : "Antes de esquecer"}</span>
        </button>
        {words && (
          <button className="task" style={accent(wordsPhase?.color)} onClick={() => onOpenPack(words.phaseId, words.pack)}>
            <span className="font-medium">Palavras novas, pacote {words.pack.number}</span>
            <span lang={lang} className="hint">{words.pack.words.slice(0, 4).map((w) => wordIn(w, lang)).join(", ")}…</span>
          </button>
        )}
      </div>

      <dl className="totals">
        <div><dt>Minutos falados</dt><dd>{spokenMinutes(progress)}</dd></div>
        <div><dt>Palavras</dt><dd>{wordsPracticed(progress)} de {WORDS.length}</dd></div>
        <div><dt>Missões</dt><dd>{done} de {MISSIONS.length}</dd></div>
      </dl>
      {sync && <p className="hint" role="status">{SYNC[sync]}</p>}
    </aside>
  );
}

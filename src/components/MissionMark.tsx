import { missionStatus, STEPS, type Progress } from "@/lib/progress";

export const STATUS = { new: "nova", active: "em andamento", done: "completa" };

/** ✓ na missão completa, pontos por etapa na que está em andamento, nada na nova. */
export function MissionMark({ progress, id }: { progress: Progress; id: string }) {
  const status = missionStatus(progress, id);
  const steps = progress.steps[id] ?? [];
  if (status === "done") return <span className="check" aria-hidden>✓</span>;
  if (status === "active") return <span className="dots" aria-hidden>{STEPS.map((s) => <i key={s} data-on={steps.includes(s)} />)}</span>;
  return null;
}

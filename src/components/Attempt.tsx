import { compareSpeech, GOOD_SCORE } from "@/lib/scoring";
import { useLang } from "@/lib/store";
import { canRecognize } from "@/lib/speech";
import type { useAttempt } from "./useAttempt";

type Props = { attempt: ReturnType<typeof useAttempt>; primary?: boolean };

export function SpeakButton({ attempt, primary = true }: Props) {
  if (!canRecognize()) return null;
  return attempt.listening ? (
    <button className="btn btn-live" onClick={attempt.stop}>Ouvindo você… parar</button>
  ) : (
    <button className={primary ? "btn btn-primary" : "btn"} onClick={attempt.start}>
      {attempt.heard === null ? "Falar" : "Falar de novo"}
    </button>
  );
}

export function AttemptFeedback({ attempt, target }: { attempt: Props["attempt"]; target: string }) {
  const lang = useLang();
  if (!canRecognize())
    return (
      <p className="hint">
        Este navegador não reconhece fala. Repita em voz alta e compare de ouvido, ou use o Chrome ou o Safari.
      </p>
    );
  if (attempt.error) return <p role="alert" className="alert">{attempt.error}</p>;
  if (attempt.heard === null) return null;

  const { words, score } = compareSpeech(target, attempt.heard, lang);
  return (
    <div className="feedback" aria-live="polite">
      <p className="flex items-baseline gap-3">
        <strong className="text-2xl tabular-nums">{Math.round(score * 100)}%</strong>
        <span>{score >= GOOD_SCORE ? "Dá para entender bem." : "Ouça de novo as palavras marcadas e repita."}</span>
      </p>
      <p lang={lang} className="mt-2 flex flex-wrap gap-x-1.5 text-lg">
        {words.map((w, i) => <span key={i} data-ok={w.ok} className="word">{w.text}</span>)}
      </p>
      <p className="hint mt-2">O que foi ouvido: “{attempt.heard}”</p>
    </div>
  );
}

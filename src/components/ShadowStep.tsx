import { useEffect, useState } from "react";
import type { Line } from "@/lib/curriculum";
import { ptOf } from "@/lib/lang";
import { useLang } from "@/lib/store";
import { speak, stopSpeaking } from "@/lib/speech";
import { AttemptFeedback, SpeakButton } from "./Attempt";
import { Twin } from "./Twin";
import { useAttempt } from "./useAttempt";

/** `word` destaca a palavra que a frase ensina. */
type Props = {
  lines: (Line & { word?: string; meaning?: string })[];
  doneLabel: string;
  onPractice: (seconds: number) => void;
  onDone: () => void;
};

export function ShadowStep({ lines, doneLabel, onPractice, onDone }: Props) {
  const lang = useLang();
  const [index, setIndex] = useState(0);
  const attempt = useAttempt(onPractice);
  const line = lines[index];
  const last = index === lines.length - 1;

  useEffect(() => stopSpeaking, []);

  function play(rate: number) {
    attempt.reset();
    speak(line[lang], { lang, rate });
  }

  function next() {
    stopSpeaking();
    attempt.reset();
    if (last) onDone();
    else setIndex(index + 1);
  }

  return (
    <section className="step">
      <p>Toque o áudio e fale junto, colado na voz, imitando ritmo e melodia. Depois diga a frase sem apoio.</p>
      <div className="phrase">
        <p className="hint">Frase {index + 1} de {lines.length}</p>
        {line.word && <p className="mt-1"><strong lang={lang}>{line.word}</strong>: {line.meaning}</p>}
        <p lang={lang} className="text-2xl font-medium">{line[lang]}</p>
        <p className="hint">{ptOf(line, lang)}</p>
        <Twin line={line} lang={lang} />
      </div>
      <div className="flex flex-wrap gap-2">
        <button className="btn" onClick={() => play(1)}>Ouvir</button>
        <button className="btn" onClick={() => play(0.7)}>Ouvir devagar</button>
        <SpeakButton attempt={attempt} />
      </div>
      <AttemptFeedback attempt={attempt} target={line[lang]} />
      <button className="btn self-start" onClick={next}>{last ? doneLabel : "Próxima frase"}</button>
    </section>
  );
}

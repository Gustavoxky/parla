import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { Line } from "@/lib/curriculum";
import { compareSpeech, GOOD_SCORE } from "@/lib/scoring";
import { LANG_INFO, ptOf } from "@/lib/lang";
import { useLang } from "@/lib/store";
import { pitchOf, speak, stopSpeaking } from "@/lib/speech";
import { AttemptFeedback, SpeakButton } from "./Attempt";
import { Twin } from "./Twin";
import { useAttempt } from "./useAttempt";

type Props = {
  lines: Line[];
  /** 0: a pessoa abre o diálogo; 1: ela responde. */
  role: 0 | 1;
  onPractice: (seconds: number) => void;
  onMissed: (line: number) => void;
  onDone: () => void;
  onSwitch: () => void;
  onExit: () => void;
};

/** O app faz uma das vozes; a pessoa diz a outra a partir do português. */
export function RolePlay({ lines, role, onPractice, onMissed, onDone, onSwitch, onExit }: Props) {
  const lang = useLang();
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [missed, setMissed] = useState(0);
  const attempt = useAttempt(onPractice);
  const end = useRef<HTMLDivElement>(null);

  const finished = index === lines.length;
  const mine = !finished && index % 2 === role;
  const line = lines[index];
  const answered = revealed || attempt.heard !== null;

  // Mantém a fala da vez visível quando o diálogo passa da altura da tela.
  useEffect(() => {
    end.current?.scrollIntoView?.({ block: "nearest" });
  }, [index, answered]);

  // A última fala pode ser de qualquer um dos dois, por isso a conclusão não fica nos botões.
  const complete = useEffectEvent(onDone);
  useEffect(() => {
    if (finished) complete();
  }, [finished]);

  useEffect(() => {
    if (finished || mine) return;
    speak(line[lang], { lang, pitch: pitchOf(index), onEnd: () => setIndex(index + 1) });
    return stopSpeaking;
  }, [finished, mine, line, index, lang]);

  function next() {
    const good = !revealed && attempt.heard !== null && compareSpeech(line[lang], attempt.heard, lang).score >= GOOD_SCORE;
    if (!good) {
      onMissed(index);
      setMissed(missed + 1);
    }
    attempt.reset();
    setRevealed(false);
    setIndex(index + 1);
  }

  function skip() {
    stopSpeaking();
    setIndex(index + 1);
  }

  const mineTotal = lines.length / 2;

  return (
    <section className="step">
      <p>O app faz uma pessoa e você, a outra. Diga sua fala em {LANG_INFO[lang].name} a partir do português.</p>
      <ol className="dialogue">
        {lines.slice(0, mine ? index : index + 1).map((l, i) => (
          <li key={i} lang={lang} className={i % 2 === role ? "bubble bubble-user" : "bubble"}>{l[lang]}</li>
        ))}
      </ol>

      {!finished && !mine && <button className="btn self-start" onClick={skip}>Minha vez</button>}

      {mine && (
        <>
          <div className="phrase">
            <p className="hint">Sua fala</p>
            <p className="text-2xl font-medium">{ptOf(line, lang)}</p>
            {answered && <p lang={lang} className="answer">{line[lang]}</p>}
            {answered && <Twin line={line} lang={lang} />}
          </div>
          <div className="flex flex-wrap gap-2">
            <SpeakButton attempt={attempt} primary={!answered} />
            {answered ? (
              <button className="btn" onClick={() => speak(line[lang], { lang, pitch: pitchOf(index) })}>Ouvir</button>
            ) : (
              <button className="btn" onClick={() => { attempt.reset(); setRevealed(true); }}>Ver resposta</button>
            )}
          </div>
          <AttemptFeedback attempt={attempt} target={line[lang]} />
          {answered && !attempt.listening && <button className="btn btn-primary self-start" onClick={next}>Continuar</button>}
        </>
      )}

      {finished && (
        <p className="text-xl font-medium">{mineTotal - missed} de {mineTotal} falas sem ajuda</p>
      )}
      {finished && missed > 0 && <p>As outras entram na revisão de amanhã.</p>}
      <div ref={end} className="flex flex-wrap gap-2">
        <button className={finished ? "btn btn-primary" : "btn btn-quiet"} onClick={onSwitch}>Trocar de papel</button>
        <button className={finished ? "btn" : "btn btn-quiet"} onClick={onExit}>Outros diálogos</button>
      </div>
    </section>
  );
}

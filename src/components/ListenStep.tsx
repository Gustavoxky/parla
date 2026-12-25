import { useEffect, useState } from "react";
import type { Line } from "@/lib/curriculum";
import { ptOf } from "@/lib/lang";
import { useLang } from "@/lib/store";
import { VoicePicker } from "./VoicePicker";
import { pitchOf, speak, stopSpeaking } from "@/lib/speech";

type Props = { lines: Line[]; note?: string; doneLabel: string; onDone: () => void };

export function ListenStep({ lines, note, doneLabel, onDone }: Props) {
  const lang = useLang();
  const [playing, setPlaying] = useState<number | null>(null);
  const [showText, setShowText] = useState(false);
  const [showPt, setShowPt] = useState(false);
  const [slow, setSlow] = useState(false);

  useEffect(() => stopSpeaking, []);

  function play(index: number, toEnd: boolean) {
    setPlaying(index);
    speak(lines[index][lang], {
      lang,
      rate: slow ? 0.75 : 1,
      pitch: pitchOf(index),
      onEnd: () => (toEnd && index + 1 < lines.length ? play(index + 1, true) : setPlaying(null)),
    });
  }

  function stop() {
    stopSpeaking();
    setPlaying(null);
  }

  return (
    <section className="step">
      <p>Ouça sem ler e tente pegar a ideia geral. Só depois abra o texto para conferir.</p>
      <div className="flex flex-wrap gap-2">
        {playing === null ? (
          <button className="btn btn-primary" onClick={() => play(0, true)}>Ouvir o diálogo</button>
        ) : (
          <button className="btn btn-live" onClick={stop}>Parar</button>
        )}
        <button className="btn" aria-pressed={slow} onClick={() => setSlow(!slow)}>Mais devagar</button>
        <button className="btn" onClick={() => setShowText(!showText)}>{showText ? "Esconder o texto" : "Mostrar o texto"}</button>
        {showText && (
          <button className="btn" onClick={() => setShowPt(!showPt)}>{showPt ? "Esconder a tradução" : "Mostrar a tradução"}</button>
        )}
      </div>
      <VoicePicker lang={lang} sample={lines[0][lang]} />

      {showText ? (
        <ol className="dialogue">
          {lines.map((line, i) => (
            <li key={i} data-playing={playing === i}>
              <button onClick={() => play(i, false)}>
                <span lang={lang}>{line[lang]}</span>
                {showPt && <span className="hint block">{ptOf(line, lang)}</span>}
              </button>
            </li>
          ))}
        </ol>
      ) : (
        <div className="bars" aria-hidden>
          {lines.map((line, i) => <i key={i} data-playing={playing === i} style={{ width: `${Math.min(100, line[lang].length * 1.6)}%` }} />)}
        </div>
      )}

      {note && <p className="note"><strong>Para quem fala português.</strong> {note}</p>}
      <button className="btn btn-primary self-start" onClick={onDone}>{doneLabel}</button>
    </section>
  );
}

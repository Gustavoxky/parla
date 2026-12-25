import { useEffect, useEffectEvent, useRef, useState } from "react";
import { missionText, roundsFor, type Mission } from "@/lib/curriculum";
import { countWords } from "@/lib/scoring";
import { LANG_INFO } from "@/lib/lang";
import { useLang } from "@/lib/store";
import { canRecognize, startListening, startRecording, stopSpeaking, type Session } from "@/lib/speech";

type Props = { mission: Mission; onPractice: (seconds: number) => void; onDone: () => void };
type Round = { seconds: number; words: number };

const GUIDE = [
  "Conte com calma. Pausas e erros não importam.",
  "Conte a mesma história. As frases já vêm mais prontas.",
  "Mais uma vez, direto ao ponto. Se não couber tudo, corte detalhes.",
];

const rate = (r: Round) => (r.seconds > 0 ? Math.round((r.words / r.seconds) * 60) : 0);
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function SpeakStep({ mission, onPractice, onDone }: Props) {
  const lang = useLang();
  const text = missionText(mission, lang);
  const durations = roundsFor(mission);
  const [rounds, setRounds] = useState<Round[]>([]);
  const [audio, setAudio] = useState<Record<number, string>>({});
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [remaining, setRemaining] = useState(0);
  const [micError, setMicError] = useState(false);
  const transcript = useRef("");
  const sessions = useRef<Session[]>([]);
  const urls = useRef<string[]>([]);
  // Vários ticks podem vencer antes do próximo render; só o primeiro encerra a rodada.
  const active = useRef(false);

  const running = startedAt !== null;
  const finished = rounds.length === durations.length;
  const [first, last] = [rounds[0], rounds[durations.length - 1]].map((r) => (r ? rate(r) : 0));
  const duration = durations[Math.min(rounds.length, durations.length - 1)];

  function start() {
    stopSpeaking();
    const round = rounds.length;
    transcript.current = "";
    active.current = true;
    setMicError(false);
    setRemaining(duration);
    setStartedAt(Date.now());
    sessions.current = [
      startRecording((url) => {
        urls.current.push(url);
        setAudio((a) => ({ ...a, [round]: url }));
      }),
    ];
    if (canRecognize())
      sessions.current.push(
        startListening({
          lang,
          continuous: true,
          onText: (heard) => { transcript.current = heard; },
          onEnd: (error) => { if (error) setMicError(true); },
        }),
      );
  }

  function finish() {
    if (startedAt === null || !active.current) return;
    active.current = false;
    sessions.current.forEach((s) => s.stop());
    const seconds = Math.min(duration, Math.round((Date.now() - startedAt) / 1000));
    setStartedAt(null);
    setRounds([...rounds, { seconds, words: countWords(transcript.current) }]);
    onPractice(seconds);
  }

  const tick = useEffectEvent(() => {
    const left = duration - (Date.now() - (startedAt ?? 0)) / 1000;
    if (left <= 0) finish();
    else setRemaining(Math.ceil(left));
  });

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => tick(), 250);
    return () => clearInterval(timer);
  }, [running]);

  useEffect(() => {
    const created = urls.current;
    return () => {
      sessions.current.forEach((s) => s.cancel());
      created.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  return (
    <section className="step">
      <p>
        Fale em voz alta, em {LANG_INFO[lang].name}, sobre o tema abaixo. Você conta <strong>a mesma história três
        vezes</strong>, cada vez com menos tempo: como já sabe o que dizer, a fala começa a sair sem pensar.
      </p>
      <div className="phrase">
        <p className="hint">Seu tema</p>
        <p className="mt-1 text-xl font-medium">{text.prompt}</p>
        <p className="hint mt-3">Se travar, comece por uma destas:</p>
        <ul lang={lang} className="mt-2 flex flex-wrap gap-2" aria-label="Expressões de apoio">
          {text.cues.map((cue) => <li key={cue} className="cue">{cue}</li>)}
        </ul>
      </div>

      {!finished && (
        <div className="flex flex-wrap items-center gap-5">
          <span role="timer" className="timer" data-running={running}>{clock(running ? remaining : duration)}</span>
          {running ? (
            <button className="btn btn-live" onClick={finish}>Encerrar rodada</button>
          ) : (
            <button className="btn btn-primary" onClick={start}>Começar rodada {rounds.length + 1} de {durations.length}</button>
          )}
        </div>
      )}
      {micError && (
        <p role="alert" className="alert">Não consegui contar suas palavras. Verifique o microfone e a conexão; o tempo de fala continua valendo.</p>
      )}

      <ol className="flex flex-col gap-3" aria-label="Rodadas">
        {durations.map((seconds, i) => {
          const r = rounds[i];
          return (
            <li key={i} className="round" aria-current={i === rounds.length ? "step" : undefined}>
              <span className="font-medium">Rodada {i + 1}, {clock(r ? r.seconds : seconds)}</span>
              {r && r.words > 0 && <span className="tabular-nums">{rate(r)} palavras/min</span>}
              {!r && <span className="hint w-full">{GUIDE[i]}</span>}
              {audio[i] && <audio controls src={audio[i]} aria-label={`Gravação da rodada ${i + 1}`} />}
            </li>
          );
        })}
      </ol>
      {finished && first > 0 && last > 0 && (
        <p className="note">
          {last > first
            ? `Seu ritmo foi de ${first} para ${last} palavras por minuto. Ouça a primeira e a última gravação para notar a diferença.`
            : "O ritmo não subiu desta vez, o que é normal com um tema novo. Repita a missão outro dia e compare."}
        </p>
      )}
      {finished && <button className="btn btn-primary self-start" onClick={onDone}>Concluir missão</button>}
    </section>
  );
}

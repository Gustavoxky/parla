import { useEffect, useState } from "react";
import type { Line } from "@/lib/curriculum";
import { LANG_INFO, ptOf } from "@/lib/lang";
import { useLang } from "@/lib/store";
import { speak, stopSpeaking } from "@/lib/speech";
import { AttemptFeedback, SpeakButton } from "./Attempt";
import { Twin } from "./Twin";
import { useAttempt } from "./useAttempt";

export type DeckCard = Line & { id: string };
type Props = {
  cards: DeckCard[];
  onGrade: (cardId: string, correct: boolean) => void;
  onPractice: (seconds: number) => void;
  onDone: () => void;
};

/** Frases em português para dizer no idioma em estudo; as erradas voltam ao fim da fila. */
export function RecallDeck({ cards, onGrade, onPractice, onDone }: Props) {
  const lang = useLang();
  const [queue, setQueue] = useState(cards);
  const [graded, setGraded] = useState<string[]>([]);
  const [revealed, setRevealed] = useState(false);
  const attempt = useAttempt(onPractice);
  const card = queue[0];
  const showAnswer = revealed || attempt.heard !== null;

  useEffect(() => stopSpeaking, []);

  if (!card) return null;

  function grade(correct: boolean) {
    // Só a primeira resposta mede a memória; as repetições da sessão são reforço.
    if (!graded.includes(card.id)) {
      onGrade(card.id, correct);
      setGraded([...graded, card.id]);
    }
    stopSpeaking();
    attempt.reset();
    setRevealed(false);
    const rest = correct ? queue.slice(1) : [...queue.slice(1), card];
    setQueue(rest);
    if (rest.length === 0) onDone();
  }

  return (
    <section className="step">
      <p>Diga em {LANG_INFO[lang].name}, em voz alta, antes de ver a resposta. O esforço de lembrar é o que fixa.</p>
      <div className="phrase">
        <p className="hint">{queue.length === 1 ? "Última frase" : `Faltam ${queue.length} frases`}</p>
        <p className="text-2xl font-medium">{ptOf(card, lang)}</p>
        {showAnswer && <p lang={lang} className="answer">{card[lang]}</p>}
        {showAnswer && <Twin line={card} lang={lang} />}
      </div>
      <div className="flex flex-wrap gap-2">
        <SpeakButton attempt={attempt} primary={!showAnswer} />
        {showAnswer ? (
          <button className="btn" onClick={() => speak(card[lang], { lang })}>Ouvir</button>
        ) : (
          <button className="btn" onClick={() => { attempt.reset(); setRevealed(true); }}>Ver resposta</button>
        )}
      </div>
      <AttemptFeedback attempt={attempt} target={card[lang]} />
      {showAnswer && !attempt.listening && (
        <div className="flex gap-2">
          <button className="btn flex-1" onClick={() => grade(false)}>Errei</button>
          <button className="btn btn-primary flex-1" onClick={() => grade(true)}>Acertei</button>
        </div>
      )}
    </section>
  );
}

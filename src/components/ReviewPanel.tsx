import { useState } from "react";
import { grade, practice } from "./MissionPanel";
import { Panel } from "./Panel";
import { RecallDeck, type DeckCard } from "./RecallDeck";

export function ReviewPanel({ cards, onClose }: { cards: DeckCard[]; onClose: () => void }) {
  const [done, setDone] = useState(false);
  return (
    <Panel title="Revisão de hoje" subtitle="Frases que você está prestes a esquecer" onClose={onClose}>
      {done ? (
        <section className="step">
          <p className="text-2xl font-medium">Revisão em dia.</p>
          <p>Aproveite a boca aquecida e siga para a próxima missão.</p>
          <button className="btn btn-primary self-start" onClick={onClose}>Voltar ao mapa</button>
        </section>
      ) : (
        <RecallDeck cards={cards} onGrade={grade} onPractice={practice} onDone={() => setDone(true)} />
      )}
    </Panel>
  );
}

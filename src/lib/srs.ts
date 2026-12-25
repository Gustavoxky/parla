import { addDays } from "./dates";

/** Dias até a próxima revisão, por caixa (sistema Leitner). */
export const INTERVALS = [1, 3, 7, 14, 30, 60];

export type Card = { box: number; due: string };

export function reviewCard(card: Card | undefined, correct: boolean, today: string): Card {
  const box = card && correct ? Math.min(card.box + 1, INTERVALS.length - 1) : 0;
  return { box, due: addDays(today, INTERVALS[box]) };
}

export function dueCards(cards: Record<string, Card>, today: string): string[] {
  return Object.keys(cards)
    .filter((id) => cards[id].due <= today)
    .sort((a, b) => cards[a].due.localeCompare(cards[b].due));
}

import { expect, it } from "vitest";
import { cardId, MISSIONS } from "./curriculum";
import { phraseCardId, reviewCards } from "./phrases";
import { emptyProgress } from "./progress";

const day = "2026-01-10";
const cat = { id: 1, pt: "Gato", it: "Gatto", en: "Cat", de: "Katze", fr: "Chat" };
const dog = { id: 2, pt: "Cachorro", it: "Cane", en: "Dog", de: "Hund", fr: "Chien" };
const lesson = cardId(MISSIONS[0].id, 0);
const progress = {
  ...emptyProgress,
  cards: {
    [lesson]: { box: 0, due: day },
    [phraseCardId(dog)]: { box: 1, due: "2026-01-12" },
    "p:Excluída": { box: 0, due: day },
  },
};
const ids = (on: string) => reviewCards(progress, [dog, cat], on).map((c) => c.id);

it("põe as frases novas na frente e deixa de fora as que ainda não venceram e as excluídas", () => {
  expect(ids(day)).toEqual([phraseCardId(cat), lesson]);
});
it("traz a frase de volta quando vence", () => {
  expect(ids("2026-01-12")).toContain(phraseCardId(dog));
});

import { describe, expect, it } from "vitest";
import { compareSpeech, countWords } from "./scoring";

describe("compareSpeech", () => {
  it("dá nota máxima ignorando maiúsculas, pontuação e acentos", () => {
    expect(compareSpeech("Perché no? È vero!", "perche no e vero", "it").score).toBe(1);
  });

  it("marca só as palavras que faltaram", () => {
    const result = compareSpeech("Vorrei un caffè, per favore.", "vorrei caffè per favore", "it");
    expect(result.words.filter((w) => !w.ok).map((w) => w.text)).toEqual(["un"]);
    expect(result.score).toBeCloseTo(0.8);
  });

  it("trata apóstrofo reto e curvo da mesma forma", () => {
    expect(compareSpeech("Un po’ d'acqua", "un po' d’acqua", "it").score).toBe(1);
  });

  it("respeita a ordem das palavras", () => {
    expect(compareSpeech("uno due tre", "tre due uno", "it").score).toBeCloseTo(1 / 3);
  });

  it("não aproveita uma palavra ouvida duas vezes", () => {
    expect(compareSpeech("piano piano", "piano", "it").score).toBe(0.5);
  });

  it("aceita números que o navegador escreve em dígitos", () => {
    expect(compareSpeech("Ci vediamo alle otto.", "ci vediamo alle 8:00", "it").score).toBe(1);
    expect(compareSpeech("Mille grazie", "1000 grazie", "it").score).toBe(1);
  });

  it("dá zero quando nada foi ouvido", () => {
    expect(compareSpeech("Ciao!", "", "it").score).toBe(0);
  });
});

describe("compareSpeech em inglês", () => {
  it.each([
    ["I'm sorry, I can't go.", "I am sorry I cannot go"],
    ["We won't be late, it's close.", "we will not be late it is close"],
    ["I'll take it, okay?", "I will take it OK"],
    ["Do you want to come?", "do you wanna come"],
    ["It takes ten minutes.", "it takes 10 minutes"],
    ["We have a thirty-year mortgage.", "we have a 30-year mortgage"],
    ["See you at twenty-five past.", "see you at 25 past"],
    ["The train leaves at eight.", "the train leaves at 8:00"],
  ])("trata como iguais: %s", (target, heard) => {
    expect(compareSpeech(target, heard, "en").score).toBe(1);
  });

  it("marca a contração inteira quando falta uma parte dela", () => {
    const { words } = compareSpeech("I don't know.", "I do know", "en");
    expect(words.map((w) => w.ok)).toEqual([true, false, true]);
  });
});

describe("countWords", () => {
  it("conta palavras e ignora espaços sobrando", () => {
    expect(countWords("  ieri sono andato  al mare ")).toBe(5);
    expect(countWords("   ")).toBe(0);
  });
});

describe("alemão e francês", () => {
  it.each([
    ["de", "Um acht vor dem Kino?", "um 8:00 vor dem Kino"],
    ["de", "Wir treffen uns um einundzwanzig Uhr.", "wir treffen uns um 21 Uhr"],
    ["de", "Das macht hundertfünfzig Euro.", "das macht 150 Euro"],
    ["de", "Es ist ein Uhr.", "es ist 1 Uhr"],
    ["de", "Wie geht's?", "wie geht es"],
    ["de", "Ich weiß es nicht, die Straße ist zu.", "ich weiss es nicht die Strasse ist zu"],
    ["fr", "À huit heures devant le cinéma ?", "à 8h devant le cinéma"],
    ["fr", "Il est sept heures trente.", "il est 7h30"],
    ["fr", "J'ai quatre-vingt-onze ans.", "j'ai 91 ans"],
    ["fr", "Ça coûte soixante et onze euros.", "ça coûte 71 euros"],
    ["fr", "Deux cent quatre-vingts pages.", "280 pages"],
    ["fr", "Il est une heure.", "il est 1h"],
    ["fr", "Ma sœur t'attend.", "ma soeur t’attend"],
    ["fr", "Qu'est-ce que tu prends ?", "qu'est-ce que tu prends"],
  ] as const)("%s: “%s” vale “%s”", (lang, target, heard) => {
    expect(compareSpeech(target, heard, lang).score).toBe(1);
  });
});

describe("formas que o reconhecimento abrevia", () => {
  it.each([
    ["it", "Sono cento euro in più.", "sono 100 € in più"],
    ["it", "Ho venticinque anni.", "ho 25 anni"],
    ["it", "Ne ho trentotto, lui ventuno.", "ne ho 38 lui 21"],
    ["it", "Costa duemilacinquecento euro.", "costa 2.500 €"],
    ["it", "Il cinquanta per cento.", "il 50%"],
    ["en", "It costs three euros.", "it costs €3"],
    ["en", "Fifty percent of us.", "50% of us"],
    ["en", "Two hundred people came.", "200 people came"],
    ["en", "Two thousand people came.", "2,000 people came"],
    ["en", "See you at three thirty.", "see you at 3:30"],
    ["de", "Drei Euro zusammen.", "3 € zusammen"],
    ["de", "Fünfzig Prozent.", "50 %"],
    ["de", "Es ist sieben Uhr dreißig.", "es ist 7:30 Uhr"],
    ["de", "Zweitausend Leute.", "2.000 Leute"],
    ["de", "Tausend Dank!", "1000 Dank"],
    ["fr", "Trois euros en tout.", "3 € en tout"],
    ["fr", "Cinquante pour cent.", "50 %"],
    ["fr", "Il est sept heures trente.", "il est 7:30"],
    ["fr", "Deux mille cinq cents personnes.", "2 500 personnes"],
  ] as const)("%s: “%s” vale “%s”", (lang, target, heard) => {
    expect(compareSpeech(target, heard, lang).score).toBe(1);
  });
  it("não separa a pontuação francesa da palavra", () => {
    expect(compareSpeech("Et toi ? Ça va !", "et toi ça va", "fr").words.map((w) => w.text)).toEqual(["Et", "toi ?", "Ça", "va !"]);
  });
});

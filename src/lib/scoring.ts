import type { Lang } from "./lang";

export type WordResult = { text: string; ok: boolean };
export type SpeechResult = { words: WordResult[]; score: number };

/** A partir desta nota a frase é considerada compreensível. */
export const GOOD_SCORE = 0.8;

const ITALIAN_ONES = "zero uno due tre quattro cinque sei sette otto nove dieci undici dodici tredici quattordici quindici sedici diciassette diciotto diciannove".split(" ");
const ITALIAN_TENS = "venti trenta quaranta cinquanta sessanta settanta ottanta novanta".split(" ");

function italianNumber(n: number): string {
  if (n < 20) return ITALIAN_ONES[n];
  if (n < 100) {
    const ten = ITALIAN_TENS[Math.floor(n / 10) - 2];
    // A vogal cai antes de uno e otto: ventuno, trentotto.
    return n % 10 === 0 ? ten : (n % 10 === 1 || n % 10 === 8 ? ten.slice(0, -1) : ten) + ITALIAN_ONES[n % 10];
  }
  if (n < 1000) return `${n < 200 ? "" : ITALIAN_ONES[Math.floor(n / 100)]}cento${n % 100 ? italianNumber(n % 100) : ""}`;
  return `${n < 2000 ? "mille" : `${italianNumber(Math.floor(n / 1000))}mila`}${n % 1000 ? italianNumber(n % 1000) : ""}`;
}

const ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
const TENS = "twenty thirty forty fifty sixty seventy eighty ninety".split(" ");

function englishNumber(n: number): string {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10) - 2] + (n % 10 ? ` ${ONES[n % 10]}` : "");
  const [size, name] = n < 1000 ? [100, "hundred"] : [1000, "thousand"];
  const count = Math.floor(n / size);
  return `${count === 1 ? "a" : englishNumber(count)} ${name}${n % size ? ` ${englishNumber(n % size)}` : ""}`;
}

const GERMAN_ONES = "null ein zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn vierzehn fünfzehn sechzehn siebzehn achtzehn neunzehn".split(" ");
const GERMAN_TENS = "zwanzig dreißig vierzig fünfzig sechzig siebzig achtzig neunzig".split(" ");

function germanNumber(n: number): string {
  if (n === 1) return "eins";
  if (n < 20) return GERMAN_ONES[n];
  if (n < 100) return (n % 10 ? `${GERMAN_ONES[n % 10]}und` : "") + GERMAN_TENS[Math.floor(n / 10) - 2];
  if (n < 1000) return `${n < 200 ? "" : GERMAN_ONES[Math.floor(n / 100)]}hundert${n % 100 ? germanNumber(n % 100) : ""}`;
  return `${n < 2000 ? "" : germanNumber(Math.floor(n / 1000))}tausend${n % 1000 ? germanNumber(n % 1000) : ""}`;
}

const FRENCH_ONES = "zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf".split(" ");
const FRENCH_TENS = ["vingt", "trente", "quarante", "cinquante", "soixante", "soixante", "quatre-vingt", "quatre-vingt"];

function frenchNumber(n: number): string {
  if (n < 20) return FRENCH_ONES[n];
  if (n < 100) {
    // 70 e 90 continuam a contagem da dezena anterior: soixante-dix, quatre-vingt-onze.
    const ten = Math.floor(n / 10);
    const rest = n - (ten === 7 || ten === 9 ? ten - 1 : ten) * 10;
    const name = FRENCH_TENS[ten - 2];
    if (rest === 0) return n === 80 ? "quatre-vingts" : name;
    return `${name} ${(rest === 1 || rest === 11) && n < 80 ? "et " : ""}${FRENCH_ONES[rest]}`;
  }
  if (n < 1000) {
    const hundreds = Math.floor(n / 100);
    const rest = n % 100;
    return `${hundreds > 1 ? `${FRENCH_ONES[hundreds]} ` : ""}cent${rest ? ` ${frenchNumber(rest)}` : hundreds > 1 ? "s" : ""}`;
  }
  return `${n < 2000 ? "" : `${frenchNumber(Math.floor(n / 1000))} `}mille${n % 1000 ? ` ${frenchNumber(n % 1000)}` : ""}`;
}

/** Troca os algarismos pelas palavras; acima de seis dígitos, ficam como estão. */
const spell = (text: string, name: (n: number) => string) => text.replace(/\d+/g, (n) => (n.length > 6 ? n : name(Number(n))));

/** O reconhecimento escreve "alle 8:00", "3 €", "50 %" e "2.500" quando se fala por extenso. */
const SYMBOLS: Record<Lang, { euro: string; percent: string }> = {
  it: { euro: "euro", percent: "per cento" },
  en: { euro: "euros", percent: "percent" },
  de: { euro: "euro", percent: "prozent" },
  fr: { euro: "euros", percent: "pour cent" },
};
const expandSymbols = (text: string, lang: Lang) =>
  text.replace(/(\d):00\b/g, "$1")
    .replace(/(\d)[.,\s](?=\d{3}\b)/g, "$1")
    .replace(/€ ?(\d+)/g, "$1 €")
    .replace(/€/g, ` ${SYMBOLS[lang].euro} `)
    .replace(/%/g, ` ${SYMBOLS[lang].percent} `);

/** "8h" e "7h30" são horas ditas por extenso; "1h" é feminino. */
const frenchHours = (text: string) =>
  text.replace(/\b(\d+):(\d\d)\b/g, "$1h$2").replace(/\b(\d+) ?h(?: ?(\d+))?\b/g, (_, h: string, min?: string) => `${h === "1" ? "une heure" : `${h} heures`}${min ? ` ${min}` : ""}`);

/** "I'm" e "I am" são a mesma fala; o reconhecimento escolhe uma das formas. */
const CONTRACTIONS: [RegExp, string][] = [
  [/\bwon't\b/g, "will not"], [/\bcan't\b|\bcannot\b/g, "can not"], [/n't\b/g, " not"],
  [/'m\b/g, " am"], [/'re\b/g, " are"], [/'ve\b/g, " have"], [/'ll\b/g, " will"],
  [/\bgonna\b/g, "going to"], [/\bwanna\b/g, "want to"], [/\bokay\b/g, "ok"],
  // "It's" pode ser is ou has: só as formas inequívocas se expandem.
  [/\b(it|that|there|what|where|how|who|he|she) is\b/g, "$1's"],
];

const normalize: Record<Lang, (text: string) => string> = {
  it: (text) => spell(text, italianNumber),
  en: (text) => spell(CONTRACTIONS.reduce((t, [from, to]) => t.replace(from, to), text), englishNumber),
  de: (text) =>
    spell(text.replace(/\b(\d+):(\d\d)(?: uhr)?\b/g, "$1 uhr $2").replace(/\b1 uhr\b/g, "ein uhr"), germanNumber)
      .replace(/'s\b/g, " es").replace(/ß/g, "ss"),
  fr: (text) => spell(frenchHours(text), frenchNumber).replace(/œ/g, "oe"),
};

const tokenize = (text: string, lang: Lang): string[] =>
  normalize[lang](expandSymbols(text.replace(/’/g, "'").toLowerCase(), lang))
    .normalize("NFD").replace(/\p{M}/gu, "").match(/[\p{L}\p{N}]+/gu) ?? [];

export const countWords = (text: string) => text.split(/\s+/).filter(Boolean).length;

/** Índices de `target` presentes na maior subsequência comum com `heard`. */
function matchedIndexes(target: string[], heard: string[]): Set<number> {
  const table = Array.from({ length: target.length + 1 }, () => new Array<number>(heard.length + 1).fill(0));
  for (let i = target.length - 1; i >= 0; i--)
    for (let j = heard.length - 1; j >= 0; j--)
      table[i][j] = target[i] === heard[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);

  const matched = new Set<number>();
  for (let i = 0, j = 0; i < target.length && j < heard.length; ) {
    if (target[i] === heard[j]) {
      matched.add(i);
      i++;
      j++;
    } else if (table[i + 1][j] >= table[i][j + 1]) i++;
    else j++;
  }
  return matched;
}

export function compareSpeech(target: string, heard: string, lang: Lang): SpeechResult {
  // O espaço antes de "?" e "!" em francês não começa outra palavra.
  const words = target.trim().split(/\s+(?=\S*[\p{L}\p{N}])/u).map((text) => ({ text, tokens: tokenize(text, lang) }));
  const tokens = words.flatMap((w) => w.tokens);
  const matched = matchedIndexes(tokens, tokenize(heard, lang));
  let index = 0;
  return {
    words: words.map(({ text, tokens: own }) => {
      const start = index;
      index += own.length;
      return { text, ok: own.every((_, k) => matched.has(start + k)) };
    }),
    score: tokens.length ? matched.size / tokens.length : 0,
  };
}

/** Idiomas que a pessoa aprende; o português é sempre a ponte entre eles. */
export const LANGS = ["it", "en", "de", "fr"] as const;
export type Lang = (typeof LANGS)[number];
/** O currículo nasce em italiano; os demais são traduções dele. */
export type TranslatedLang = Exclude<Lang, "it">;

type LangInfo = {
  name: string;
  short: string;
  voice: string;
  /** O nó central do mapa. */
  root: string;
  praise: string;
  /** Áudio real para ouvir fora do app. */
  media: string;
};

export const LANG_INFO: Record<Lang, LangInfo> = {
  it: { name: "italiano", short: "IT", voice: "it-IT", root: "Parlare", praise: "Bravissimo!", media: "Easy Italian no YouTube, depois podcasts e RaiPlay Sound" },
  en: { name: "inglês", short: "EN", voice: "en-US", root: "Speak", praise: "Well done!", media: "Easy English no YouTube, depois podcasts e BBC Sounds" },
  de: { name: "alemão", short: "DE", voice: "de-DE", root: "Sprechen", praise: "Sehr gut!", media: "Easy German no YouTube, depois podcasts e a ARD Audiothek" },
  fr: { name: "francês", short: "FR", voice: "fr-FR", root: "Parler", praise: "Bravo !", media: "Easy French no YouTube, depois podcasts e Radio France" },
};

export const otherLangs = (lang: Lang) => LANGS.filter((l) => l !== lang);

export type Line = Record<Lang, string> & {
  pt: string;
  /** Português da frase nos idiomas em que ela não corresponde à italiana. */
  own?: Partial<Record<Lang, string>>;
};

export const ptOf = (line: Line, lang: Lang) => line.own?.[lang] ?? line.pt;

/** A mesma frase em outro idioma, se as duas dizem a mesma coisa. */
export const twinOf = (line: Line, lang: Lang, other: Lang) =>
  lang === other || line.own?.[lang] || line.own?.[other] ? undefined : line[other];

/** Uma missão traduzida; objetivo e tema só aparecem quando mudam em relação ao italiano. */
export type MissionTranslation = {
  title: string;
  goal?: string;
  /** O par traz o português quando a frase é outra. */
  lines: (string | [text: string, pt: string])[];
  note: string;
  prompt?: string;
  cues: string[];
};

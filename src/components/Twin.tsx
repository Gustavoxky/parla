import { LANG_INFO, otherLangs, twinOf, type Lang, type Line } from "@/lib/lang";
import { speak } from "@/lib/speech";
import { setCompare, useCompare } from "@/lib/store";

/** A mesma frase em outro idioma, para comparar e ouvir. */
export function Twin({ line, lang }: { line: Line; lang: Lang }) {
  const other = useCompare(lang);
  const text = twinOf(line, lang, other);
  const options = otherLangs(lang).filter((l) => twinOf(line, lang, l));
  if (options.length === 0) return null;
  return (
    <div className="twin">
      <div className="twin-langs" role="group" aria-label="Comparar com outro idioma">
        {options.map((l) => (
          <button
            key={l}
            aria-pressed={l === other}
            aria-label={`Comparar com ${LANG_INFO[l].name}`}
            onClick={() => {
              setCompare(l);
              speak(line[l], { lang: l });
            }}
          >
            {LANG_INFO[l].short}
          </button>
        ))}
      </div>
      {text && (
        <button className="twin-text" lang={other} aria-label={`Ouvir em ${LANG_INFO[other].name}: ${text}`} onClick={() => speak(text, { lang: other })}>
          {text}
        </button>
      )}
    </div>
  );
}

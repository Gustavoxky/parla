import { LANG_INFO, LANGS } from "@/lib/lang";
import { setLang, useLang } from "@/lib/store";

/** Troca o idioma em estudo sem sair do lugar. */
export function LangSwitch({ onSwitch }: { onSwitch: () => void }) {
  const lang = useLang();
  return (
    <div className="langs" role="group" aria-label="Idioma em estudo">
      {LANGS.map((l) => (
        <button
          key={l}
          aria-pressed={l === lang}
          aria-label={`Estudar ${LANG_INFO[l].name}`}
          onClick={() => {
            if (l === lang) return;
            onSwitch();
            setLang(l);
          }}
        >
          {LANG_INFO[l].short}
        </button>
      ))}
    </div>
  );
}

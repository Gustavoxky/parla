import type { Lang } from "@/lib/lang";
import { speak } from "@/lib/speech";
import { chooseVoice, useVoices } from "@/lib/voices";

/** Escolha da voz do idioma; ao trocar, toca uma frase para comparar. */
export function VoicePicker({ lang, sample }: { lang: Lang; sample: string }) {
  const { options, current } = useVoices(lang);
  if (options.length < 2) return null;
  return (
    <label className="voice">
      Voz
      <select
        value={current}
        onChange={(e) => {
          chooseVoice(lang, e.target.value);
          speak(sample, { lang });
        }}
      >
        {options.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
      </select>
    </label>
  );
}

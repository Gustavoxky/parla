import { useEffect, useState, type Dispatch, type FormEvent, type SetStateAction } from "react";
import { isStatic } from "@/lib/hosting";
import { LANG_INFO, LANGS, type Lang } from "@/lib/lang";
import { addPhrase, fetchPhrases, MAX_PHRASE, removePhrase, type Phrase, type PhraseText } from "@/lib/phrases";
import { speak, stopSpeaking } from "@/lib/speech";
import { canTranslate, downloadPack, missingPacks, translate } from "@/lib/translate";
import { Panel } from "./Panel";

const CHECK = isStatic() ? "Veja se o navegador permite guardar dados deste site" : "Verifique se o servidor do app está rodando";
const SAVE_ERROR = `A tradução está pronta, mas não consegui salvar a frase. ${CHECK} e traduza de novo.`;

type Props = { phrases: Phrase[]; setPhrases: Dispatch<SetStateAction<Phrase[]>>; onClose: () => void };

/** Escrever em português, ver a tradução em todos os idiomas e ouvir cada uma. */
export function PhrasesPanel({ phrases, setPhrases, onClose }: Props) {
  const [openId, setOpenId] = useState<number>();
  const [unsaved, setUnsaved] = useState<PhraseText>();
  const [missing, setMissing] = useState<Lang[]>();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const supported = canTranslate();

  useEffect(() => {
    fetchPhrases().then(setPhrases, () => setError(`Não consegui carregar as frases salvas. ${CHECK}.`));
    if (canTranslate()) missingPacks().then(setMissing, () => setError("O tradutor do navegador não respondeu. Recarregue a página."));
    return stopSpeaking;
  }, [setPhrases]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const pt = text.trim();
    if (!pt || busy) return;
    setBusy(true);
    setError(undefined);
    setUnsaved(undefined);
    try {
      const translated = await translate(pt);
      try {
        const saved = await addPhrase(translated);
        setPhrases((list) => [saved, ...list.filter((p) => p.id !== saved.id)]);
        setOpenId(saved.id);
        setText("");
      } catch {
        setUnsaved(translated);
        setError(SAVE_ERROR);
      }
    } catch {
      setError("Não consegui traduzir agora. Tente de novo.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: number) {
    stopSpeaking();
    setError(undefined);
    try {
      await removePhrase(id);
      setPhrases((list) => list.filter((p) => p.id !== id));
    } catch {
      setError(`Não consegui excluir a frase. ${CHECK}.`);
    }
  }

  return (
    <Panel title="Minhas frases" subtitle="Escreva em português e ouça nos quatro idiomas" onClose={onClose}>
      <section className="step">
        {!supported && <p className="note">Este navegador não tem tradutor embutido. Abra o app no Chrome, no computador, para traduzir frases novas.</p>}
        {supported && missing && missing.length > 0 && (
          <PackDownloads missing={missing} onReady={(lang) => setMissing((list) => list?.filter((l) => l !== lang))} />
        )}
        {supported && missing?.length === 0 && (
          <form className="flex flex-col gap-3" onSubmit={submit}>
            <label htmlFor="phrase" className="font-medium">Frase em português</label>
            <textarea
              id="phrase" className="field" lang="pt-BR" rows={3} maxLength={MAX_PHRASE} value={text}
              placeholder="Ex.: Você pode me ajudar com a mala?"
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
                e.preventDefault();
                e.currentTarget.form?.requestSubmit();
              }}
            />
            <button className="btn btn-primary self-start" disabled={busy || !text.trim()}>{busy ? "Traduzindo…" : "Traduzir e salvar"}</button>
          </form>
        )}
        {supported && missing?.length === 0 && <p className="hint">As frases salvas entram na sua revisão diária, no idioma que você estiver estudando.</p>}
        {error && <p role="alert" className="alert">{error}</p>}
        {unsaved && <Translations phrase={unsaved} />}
        {phrases.length > 0 && (
          <ul aria-label="Frases salvas">
            {phrases.map((phrase) => (
              <li key={phrase.id} className="saved">
                <button className="saved-head" aria-expanded={phrase.id === openId} onClick={() => setOpenId(phrase.id === openId ? undefined : phrase.id)}>
                  {phrase.pt}
                </button>
                {phrase.id === openId && (
                  <>
                    <Translations phrase={phrase} />
                    <button className="btn btn-quiet saved-remove" onClick={() => void remove(phrase.id)}>Excluir frase</button>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </Panel>
  );
}

function Translations({ phrase }: { phrase: PhraseText }) {
  const [playing, setPlaying] = useState<Lang>();
  function play(lang: Lang) {
    setPlaying(lang);
    speak(phrase[lang], { lang, onEnd: () => setPlaying(undefined) });
  }
  return (
    <ul className="translations">
      {LANGS.map((lang) => (
        <li key={lang}>
          <button data-playing={playing === lang} aria-label={`Ouvir em ${LANG_INFO[lang].name}: ${phrase[lang]}`} onClick={() => play(lang)}>
            <span className="hint">{LANG_INFO[lang].short}</span>
            <span lang={lang}>{phrase[lang]}</span>
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden><path d="M4 2.5v11l9-5.5z" fill="currentColor" /></svg>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Só no primeiro uso. O navegador exige um clique para cada pacote. */
function PackDownloads({ missing, onReady }: { missing: Lang[]; onReady: (lang: Lang) => void }) {
  const [progress, setProgress] = useState<Partial<Record<Lang, number>>>({});
  const [failed, setFailed] = useState<Lang>();

  async function download(lang: Lang) {
    const report = (value?: number) => setProgress((p) => ({ ...p, [lang]: value }));
    setFailed(undefined);
    report(0);
    try {
      await downloadPack(lang, report);
      onReady(lang);
    } catch {
      setFailed(lang);
      report(undefined);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <p>Antes da primeira frase, baixe os idiomas do tradutor do Chrome. É uma vez só, e depois a tradução acontece no seu computador.</p>
      <div className="flex flex-wrap gap-2">
        {missing.map((lang) => {
          const done = progress[lang];
          return (
            <button key={lang} className="btn" disabled={done !== undefined} onClick={() => void download(lang)}>
              {done === undefined ? `Baixar ${LANG_INFO[lang].name}` : `Baixando ${LANG_INFO[lang].name}… ${Math.round(done * 100)}%`}
            </button>
          );
        })}
      </div>
      {failed && <p role="alert" className="alert">O download do {LANG_INFO[failed].name} falhou. Verifique a conexão e tente de novo.</p>}
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import { useLang } from "@/lib/store";
import { startListening, stopSpeaking, type Session } from "@/lib/speech";

const ERRORS: Record<string, string> = {
  "not-allowed": "O microfone está bloqueado. Libere o acesso nas permissões do navegador e tente de novo.",
  "service-not-allowed": "O microfone está bloqueado. Libere o acesso nas permissões do navegador e tente de novo.",
  "audio-capture": "Nenhum microfone encontrado. Conecte um e tente de novo.",
  "no-speech": "Não ouvi nada. Clique em Falar e comece logo em seguida.",
  network: "O reconhecimento de voz precisa de internet. Verifique a conexão e tente de novo.",
};

/** Uma tentativa de falar uma frase: ouve, para sozinha no silêncio e devolve o texto. */
export function useAttempt(onPractice: (seconds: number) => void) {
  const lang = useLang();
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const session = useRef<Session | null>(null);

  useEffect(() => () => session.current?.cancel(), []);

  function reset() {
    session.current?.cancel();
    session.current = null;
    setListening(false);
    setHeard(null);
    setError(null);
  }

  function start() {
    stopSpeaking();
    reset();
    setListening(true);
    const startedAt = Date.now();
    let text = "";
    session.current = startListening({
      lang,
      onText: (t) => { text = t; },
      onEnd: (code) => {
        setListening(false);
        if (text) {
          setHeard(text);
          onPractice(Math.round((Date.now() - startedAt) / 1000));
        } else setError(ERRORS[code ?? "no-speech"] ?? "O reconhecimento de voz falhou. Tente de novo.");
      },
    });
  }

  return { listening, heard, error, start, stop: () => session.current?.stop(), reset };
}

import { useRef, useState } from "react";
import { exportBackup, importBackup } from "@/lib/backup";
import { today } from "@/lib/dates";
import type { Phrase } from "@/lib/phrases";

/** Baixar o progresso e trazê-lo de volta, neste ou em outro aparelho. */
export function BackupSection({ onImport }: { onImport: (phrases: Phrase[]) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ text: string; failed?: boolean }>();

  async function save() {
    try {
      const url = URL.createObjectURL(new Blob([await exportBackup()], { type: "application/json" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = `parla-${today()}.json`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMessage(undefined);
    } catch {
      setMessage({ text: "Não consegui exportar. Verifique se o servidor do app está rodando.", failed: true });
    }
  }

  async function load(file: File) {
    try {
      onImport(await importBackup(await file.text()));
      setMessage({ text: "Pronto. O progresso do arquivo foi somado ao que já estava aqui." });
    } catch {
      setMessage({ text: "Não consegui importar. Escolha um arquivo exportado pelo Parla! e tente de novo.", failed: true });
    }
  }

  return (
    <div>
      <h3 className="text-xl font-semibold">Seu progresso</h3>
      <p className="mt-1">Exporte um arquivo com o progresso e as suas frases para guardar uma cópia ou levar a outro aparelho.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button className="btn" onClick={() => void save()}>Exportar</button>
        <button className="btn" onClick={() => input.current?.click()}>Importar</button>
        <input
          ref={input} type="file" accept="application/json,.json" hidden aria-label="Arquivo de progresso"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = ""; // Permite escolher o mesmo arquivo outra vez.
            if (file) void load(file);
          }}
        />
      </div>
      {message && <p role={message.failed ? "alert" : "status"} className={`mt-3 ${message.failed ? "alert" : "note"}`}>{message.text}</p>}
    </div>
  );
}

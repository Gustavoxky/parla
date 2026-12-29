import { useEffect, useEffectEvent, useRef, type ReactNode } from "react";

type Props = { title: string; subtitle?: string; lang?: string; onClose: () => void; children: ReactNode };

export function Panel({ title, subtitle, lang, onClose, children }: Props) {
  const ref = useRef<HTMLElement>(null);
  const close = useEffectEvent(onClose);

  useEffect(() => {
    const opener = document.activeElement;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, []);

  return (
    <aside ref={ref} role="dialog" aria-label={title} tabIndex={-1} className="panel">
      <header className="panel-head">
        <div>
          <h2 lang={lang} className="text-2xl font-semibold">{title}</h2>
          {subtitle && <p className="hint mt-1">{subtitle}</p>}
        </div>
        <button className="btn btn-quiet" onClick={onClose}>Fechar</button>
      </header>
      <div className="panel-body">{children}</div>
    </aside>
  );
}

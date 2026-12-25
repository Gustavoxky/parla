import { useEffect, useEffectEvent, useRef, type ReactNode } from "react";

type Props = { title: string; subtitle?: string; color?: string; lang?: string; onClose: () => void; children: ReactNode };

export function Panel({ title, subtitle, color = "var(--ink)", lang, onClose, children }: Props) {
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
    <aside ref={ref} role="dialog" aria-label={title} tabIndex={-1} className="panel" style={{ "--accent": color } as React.CSSProperties}>
      <header className="panel-head">
        <div>
          <h2 lang={lang} className="text-3xl font-semibold">{title}</h2>
          {subtitle && <p className="mt-1 text-(--muted)">{subtitle}</p>}
        </div>
        <button className="close" onClick={onClose}>Fechar</button>
      </header>
      <div className="panel-body">{children}</div>
    </aside>
  );
}

import { useSyncExternalStore } from "react";

/** Mesmo limite do @media em globals.css. */
const QUERY = "(max-width: 1023px)";
const query = () => (typeof window.matchMedia === "function" ? window.matchMedia(QUERY) : undefined);

function subscribe(onChange: () => void) {
  const media = query();
  media?.addEventListener("change", onChange);
  return () => media?.removeEventListener("change", onChange);
}

/** Verdadeiro quando a tela é estreita demais para o mapa horizontal. */
export const useStacked = () => useSyncExternalStore(subscribe, () => query()?.matches ?? false, () => false);

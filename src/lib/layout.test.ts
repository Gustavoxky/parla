import { describe, expect, it } from "vitest";
import { PHASES } from "./curriculum";
import { layoutMap, mapBounds } from "./layout";

describe("layoutMap", () => {
  it("mostra só o centro e as fases quando nenhuma está aberta", () => {
    const { nodes, edges } = layoutMap(PHASES);
    expect(nodes).toHaveLength(1 + PHASES.length);
    expect(edges.every((e) => e.source === "root")).toBe(true);
    expect(nodes.filter((n) => n.side === "left")).toHaveLength(5);
    expect(nodes.filter((n) => n.side === "right")).toHaveLength(5);
  });

  it.each(PHASES.map((p) => [p.title, p] as const))("abre %s sem sobrepor nada nem sair da área do mapa", (_, phase) => {
    const { nodes } = layoutMap(PHASES, phase.id);
    expect(nodes.filter((n) => n.kind === "mission").map((n) => n.id)).toEqual(phase.missions.map((m) => m.id));
    expect(nodes.filter((n) => n.kind === "words")).toHaveLength(1);
    const area = mapBounds(PHASES);
    for (const [i, a] of nodes.entries()) {
      expect(a.x >= area.x && a.x + a.width <= area.x + area.width && a.y >= area.y && a.y + a.height <= area.y + area.height, a.id).toBe(true);
      for (const b of nodes.slice(i + 1))
        expect(a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height, `${a.id} x ${b.id}`).toBe(false);
    }
  });

  it("não move as fases ao trocar a aberta", () => {
    const phasesIn = (id: string) => layoutMap(PHASES, id).nodes.filter((n) => n.kind === "phase");
    expect(phasesIn(PHASES[0].id)).toEqual(phasesIn(PHASES[9].id));
  });
});

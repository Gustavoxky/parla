import { describe, expect, it } from "vitest";
import { PHASES } from "./curriculum";
import { layoutMap } from "./layout";

const { nodes, edges } = layoutMap(PHASES);

describe("layoutMap", () => {
  it("cria centro, fases, palavras e missões, todos ligados ao centro", () => {
    expect(nodes).toHaveLength(1 + 10 + 10 + 50);
    expect(edges).toHaveLength(10 + 10 + 50);
    expect(edges.filter((e) => e.source === "root")).toHaveLength(10);
  });
  it("divide as fases igualmente entre os dois lados", () => {
    const phases = nodes.filter((n) => n.kind === "phase");
    expect(phases.filter((n) => n.side === "right")).toHaveLength(5);
    expect(phases.filter((n) => n.side === "left")).toHaveLength(5);
  });
  it("não sobrepõe nenhum nó", () => {
    for (const [i, a] of nodes.entries())
      for (const b of nodes.slice(i + 1)) {
        const overlap = a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
        expect(overlap, `${a.id} x ${b.id}`).toBe(false);
      }
  });
  it("mantém cada missão mais longe do centro que sua fase", () => {
    const mid = (id: string) => { const n = nodes.find((x) => x.id === id)!; return Math.abs(n.x + n.width / 2); };
    for (const p of PHASES) for (const m of p.missions) expect(mid(m.id)).toBeGreaterThan(mid(p.id));
  });
});

describe("layoutMap empilhado, para telas estreitas", () => {
  const stacked = layoutMap(PHASES, "stacked");
  it("mantém os mesmos nós e ligações, sem sobreposição", () => {
    expect(stacked.nodes.map((n) => n.id).sort()).toEqual(nodes.map((n) => n.id).sort());
    expect(stacked.edges).toHaveLength(edges.length);
    for (const [i, a] of stacked.nodes.entries())
      for (const b of stacked.nodes.slice(i + 1))
        expect(a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height, `${a.id} x ${b.id}`).toBe(false);
  });
  it("cabe numa coluna estreita e segue a ordem das fases de cima para baixo", () => {
    const left = Math.min(...stacked.nodes.map((n) => n.x));
    const right = Math.max(...stacked.nodes.map((n) => n.x + n.width));
    expect(right - left).toBeLessThan(480);
    const ys = PHASES.map((p) => stacked.nodes.find((n) => n.id === p.id)!.y);
    expect(ys).toEqual([...ys].sort((a, b) => a - b));
    expect(stacked.nodes.find((n) => n.id === "root")!.y).toBeLessThan(ys[0]);
  });
});

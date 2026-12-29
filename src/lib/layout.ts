import type { Phase } from "./curriculum";

export type MapNode = {
  id: string;
  kind: "root" | "phase" | "words" | "mission";
  side: "center" | "left" | "right";
  x: number;
  y: number;
  width: number;
  height: number;
};
export type MapEdge = { id: string; source: string; target: string; side: "left" | "right" };
export type MapLayout = { nodes: MapNode[]; edges: MapEdge[] };

const ROOT = 168;
const PHASE = { width: 204, height: 48, step: 112 };
const LEAF = { width: 232, height: 42 };
const GAP = { phase: 60, leaf: 40 };
const PHASE_X = ROOT / 2 + GAP.phase;
const LEAF_X = PHASE_X + PHASE.width + GAP.leaf;

export const wordsNodeId = (phaseId: string) => `words:${phaseId}`;

/** Área fixa, com lugar para os dois lados abertos: trocar de fase não move o mapa. */
export function mapBounds(phases: Phase[]) {
  const width = 2 * (LEAF_X + LEAF.width);
  const leaves = Math.max(...phases.map((p) => p.missions.length)) + 1;
  const height = (Math.ceil(phases.length / 2) - 1) * PHASE.step + leaves * LEAF.height;
  return { x: -width / 2, y: -height / 2, width, height };
}

/** Centro, metade das fases de cada lado e, só na fase aberta, as missões e as palavras. */
export function layoutMap(phases: Phase[], openId?: string): MapLayout {
  const nodes: MapNode[] = [{ id: "root", kind: "root", side: "center", x: -ROOT / 2, y: -ROOT / 2, width: ROOT, height: ROOT }];
  const edges: MapEdge[] = [];
  const half = Math.ceil(phases.length / 2);

  phases.forEach((phase, index) => {
    const side = index < half ? "left" : "right";
    const count = side === "left" ? half : phases.length - half;
    const center = ((index % half) - (count - 1) / 2) * PHASE.step;
    const place = (x: number, width: number) => (side === "right" ? x : -x - width);
    nodes.push({ id: phase.id, kind: "phase", side, x: place(PHASE_X, PHASE.width), y: center - PHASE.height / 2, width: PHASE.width, height: PHASE.height });
    edges.push({ id: `root-${phase.id}`, source: "root", target: phase.id, side });
    if (phase.id !== openId) return;

    const leaves = [...phase.missions.map((m) => ({ id: m.id, kind: "mission" as const })), { id: wordsNodeId(phase.id), kind: "words" as const }];
    leaves.forEach(({ id, kind }, i) => {
      nodes.push({ id, kind, side, x: place(LEAF_X, LEAF.width), y: center + (i - leaves.length / 2) * LEAF.height, ...LEAF });
      edges.push({ id: `${phase.id}-${id}`, source: phase.id, target: id, side });
    });
  });
  return { nodes, edges };
}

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
export type MapEdge = { id: string; source: string; target: string; side: "left" | "right"; phaseId: string };

const SIZE = {
  root: { width: 200, height: 200 },
  phase: { width: 220, height: 84 },
  words: { width: 220, height: 44 },
  mission: { width: 250, height: 37 },
};
const GAP = { phase: 64, mission: 48, row: 5, group: 18, words: 10 };

export const wordsNodeId = (phaseId: string) => `words:${phaseId}`;

export type MapLayout = { nodes: MapNode[]; edges: MapEdge[] };
export type MapMode = "wide" | "stacked";

export const layoutMap = (phases: Phase[], mode: MapMode = "wide"): MapLayout =>
  mode === "wide" ? layoutWide(phases) : layoutStacked(phases);

/** Uma coluna só, na ordem do percurso, para telas estreitas. */
function layoutStacked(phases: Phase[]): MapLayout {
  const nodes: MapNode[] = [{ id: "root", kind: "root", side: "center", x: 0, y: 0, width: 360, height: 88 }];
  const edges: MapEdge[] = [];
  const side = "right";
  let y = 88 + 28;
  for (const { id: phaseId, missions } of phases) {
    nodes.push({ id: phaseId, kind: "phase", side, x: 28, y, width: 204, height: 84 });
    nodes.push({ id: wordsNodeId(phaseId), kind: "words", side, x: 240, y, width: 120, height: 84 });
    edges.push({ id: `root-${phaseId}`, source: "root", target: phaseId, side, phaseId });
    edges.push({ id: `${phaseId}-words`, source: phaseId, target: wordsNodeId(phaseId), side, phaseId });
    y += 84 + 12;
    for (const m of missions) {
      nodes.push({ id: m.id, kind: "mission", side, x: 72, y, width: 288, height: 48 });
      edges.push({ id: `${phaseId}-${m.id}`, source: phaseId, target: m.id, side, phaseId });
      y += 48 + GAP.row;
    }
    y += 28;
  }
  return { nodes, edges };
}

/** Árvore horizontal: centro no meio, metade das fases de cada lado. */
function layoutWide(phases: Phase[]): MapLayout {
  const nodes: MapNode[] = [
    { id: "root", kind: "root", side: "center", x: -SIZE.root.width / 2, y: -SIZE.root.height / 2, ...SIZE.root },
  ];
  const edges: MapEdge[] = [];
  const half = Math.ceil(phases.length / 2);
  const phaseX = SIZE.root.width / 2 + GAP.phase;
  const missionX = phaseX + SIZE.phase.width + GAP.mission;
  const place = (side: "left" | "right", x: number, width: number) => (side === "right" ? x : -x - width);
  const groupHeight = (p: Phase) => p.missions.length * (SIZE.mission.height + GAP.row) - GAP.row;

  for (const [side, group] of [["left", phases.slice(0, half)], ["right", phases.slice(half)]] as const) {
    let y = -(group.reduce((sum, p) => sum + groupHeight(p) + GAP.group, 0) - GAP.group) / 2;
    for (const phase of group) {
      const phaseY = y + (groupHeight(phase) - SIZE.phase.height) / 2;
      nodes.push({
        id: phase.id, kind: "phase", side,
        x: place(side, phaseX, SIZE.phase.width),
        y: phaseY,
        ...SIZE.phase,
      });
      // As palavras ficam sob a fase, na mesma coluna, para não alongar o mapa.
      nodes.push({
        id: wordsNodeId(phase.id), kind: "words", side,
        x: place(side, phaseX, SIZE.words.width),
        y: phaseY + SIZE.phase.height + GAP.words,
        ...SIZE.words,
      });
      edges.push({ id: `${phase.id}-words`, source: phase.id, target: wordsNodeId(phase.id), side, phaseId: phase.id });
      edges.push({ id: `root-${phase.id}`, source: "root", target: phase.id, side, phaseId: phase.id });
      phase.missions.forEach((m, i) => {
        nodes.push({
          id: m.id, kind: "mission", side,
          x: place(side, missionX, SIZE.mission.width),
          y: y + i * (SIZE.mission.height + GAP.row),
          ...SIZE.mission,
        });
        edges.push({ id: `${phase.id}-${m.id}`, source: phase.id, target: m.id, side, phaseId: phase.id });
      });
      y += groupHeight(phase) + GAP.group;
    }
  }
  return { nodes, edges };
}

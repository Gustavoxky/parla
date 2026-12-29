import {
  BezierEdge, Handle, Position, ReactFlow, ReactFlowProvider, useReactFlow, useViewportStore,
  type Edge, type Node, type NodeProps,
} from "@xyflow/react";
import { createContext, useContext, useEffect, useMemo } from "react";
import { MISSIONS, missionText, PHASES, phaseTitle, type Mission } from "@/lib/curriculum";
import { LANG_INFO, type Lang } from "@/lib/lang";
import { layoutMap, mapBounds, wordsNodeId, type MapNode } from "@/lib/layout";
import { missionStatus, type Progress } from "@/lib/progress";
import { useLang } from "@/lib/store";
import { packDone, packsOf } from "@/lib/vocabulary";
import { MissionMark, STATUS } from "./MissionMark";

export type MapProps = {
  progress: Progress;
  nextId?: string;
  /** A única fase com as missões à mostra. */
  openPhaseId: string;
  onExpand: (phaseId: string) => void;
  onOpen: (mission: Mission) => void;
  onOpenWords: (phaseId: string) => void;
};
const MapContext = createContext<(MapProps & { lang: Lang }) | null>(null);
const useMap = () => {
  const value = useContext(MapContext);
  if (!value) throw new Error("Nó fora do mapa");
  return value;
};

type FlowNode = Node<{ side: MapNode["side"] }>;
const sides = (side: MapNode["side"]) =>
  side === "left" ? { inner: Position.Right, outer: Position.Left } : { inner: Position.Left, outer: Position.Right };

function RootNode() {
  const { progress, lang } = useMap();
  const done = MISSIONS.filter((m) => missionStatus(progress, m.id) === "done").length;
  return (
    <div className="root-node">
      <span lang={lang} className="text-3xl font-semibold">{LANG_INFO[lang].root}</span>
      <span className="hint">{done} de {MISSIONS.length}</span>
      <Handle id="right" type="source" position={Position.Right} />
      <Handle id="left" type="source" position={Position.Left} />
    </div>
  );
}

function PhaseNode({ id, data }: NodeProps<FlowNode>) {
  const { lang, openPhaseId, onExpand } = useMap();
  const phase = PHASES.find((p) => p.id === id);
  if (!phase) return null;
  const { inner, outer } = sides(data.side);
  const title = phaseTitle(phase, lang);
  return (
    <>
      <button className="phase-node" title={phase.subtitle} aria-expanded={id === openPhaseId} aria-label={`Fase ${title}: ${phase.subtitle}`} onClick={() => onExpand(id)}>
        <span lang={lang}>{title}</span>
        <span className="hint">{phase.level}</span>
      </button>
      <Handle type="target" position={inner} />
      <Handle type="source" position={outer} />
    </>
  );
}

function WordsNode({ id, data }: NodeProps<FlowNode>) {
  const { progress, lang, onOpenWords } = useMap();
  const phase = PHASES.find((p) => wordsNodeId(p.id) === id);
  if (!phase) return null;
  const packs = packsOf(phase.id);
  const done = packs.filter((k) => packDone(progress, k)).length;
  return (
    <>
      <button
        className="leaf-node leaf-words"
        data-side={data.side}
        aria-label={`Palavras da fase ${phaseTitle(phase, lang)}, ${done} de ${packs.length} pacotes`}
        onClick={() => onOpenWords(phase.id)}
      >
        <span>Palavras</span>
        <span className="tabular-nums">{done} de {packs.length}</span>
      </button>
      <Handle type="target" position={sides(data.side).inner} />
    </>
  );
}

function MissionNode({ id, data }: NodeProps<FlowNode>) {
  const { progress, nextId, lang, onOpen } = useMap();
  const mission = MISSIONS.find((m) => m.id === id);
  if (!mission) return null;
  const { title } = missionText(mission, lang);
  const status = missionStatus(progress, id);
  return (
    <>
      <button className="leaf-node" data-side={data.side} data-next={id === nextId} aria-label={`${title}, ${STATUS[status]}`} onClick={() => onOpen(mission)}>
        <span lang={lang}>{title}</span>
        <MissionMark progress={progress} id={id} />
      </button>
      <Handle type="target" position={sides(data.side).inner} />
    </>
  );
}

const BOUNDS = mapBounds(PHASES);

/** Mantém o mapa inteiro à vista quando o painel ou a janela muda de tamanho. */
function KeepFramed() {
  const { fitBounds } = useReactFlow();
  const width = useViewportStore((s) => s.width);
  const height = useViewportStore((s) => s.height);
  useEffect(() => {
    if (width && height) void fitBounds(BOUNDS, { padding: 0.04 });
  }, [width, height, fitBounds]);
  return null;
}

const nodeTypes = { root: RootNode, phase: PhaseNode, words: WordsNode, mission: MissionNode };
const edgeTypes = { default: BezierEdge };

function buildMap(openPhaseId: string) {
  const layout = layoutMap(PHASES, openPhaseId);
  const nodes: FlowNode[] = layout.nodes.map(({ id, kind, side, x, y, width, height }) => ({
    id, type: kind, position: { x, y }, width, height, data: { side },
    // Sem seleção nem arraste, o React Flow desligaria os cliques do nó.
    style: { pointerEvents: "all" },
  }));
  const edges: Edge[] = layout.edges.map(({ id, source, target, side }) => {
    const open = source === openPhaseId || target === openPhaseId;
    return { id, source, target, sourceHandle: source === "root" ? side : undefined, style: { stroke: open ? "var(--branch-open)" : "var(--branch)", strokeWidth: 1.5 } };
  });
  return { nodes, edges };
}

export function MindMap(props: MapProps) {
  const lang = useLang();
  const { nodes, edges } = useMemo(() => buildMap(props.openPhaseId), [props.openPhaseId]);
  return (
    <MapContext value={{ ...props, lang }}>
      <div className="map">
        <ReactFlowProvider>
          <ReactFlow
            nodes={nodes} edges={edges} nodeTypes={nodeTypes} edgeTypes={edgeTypes} forceColorMode="dark" minZoom={0.2} maxZoom={1.25}
            nodesDraggable={false} nodesConnectable={false} nodesFocusable={false} edgesFocusable={false} elementsSelectable={false}
            panOnDrag={false} zoomOnScroll={false} zoomOnPinch={false} zoomOnDoubleClick={false} preventScrolling={false}
            aria-label="Mapa mental das missões"
          >
            <KeepFramed />
          </ReactFlow>
        </ReactFlowProvider>
      </div>
    </MapContext>
  );
}

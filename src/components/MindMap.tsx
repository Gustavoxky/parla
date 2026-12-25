import {
  BezierEdge, Controls, Handle, Position, ReactFlow, ReactFlowProvider, SmoothStepEdge, useReactFlow, useViewportStore,
  type Edge, type Node, type NodeProps,
} from "@xyflow/react";
import { createContext, useContext, useEffect, useRef } from "react";
import { MISSIONS, missionText, PHASES, phaseOf, phaseTitle, type Mission, type Phase } from "@/lib/curriculum";
import { layoutMap, wordsNodeId, type MapMode, type MapNode } from "@/lib/layout";
import { missionStatus, STEPS, type Progress } from "@/lib/progress";
import { LANG_INFO, type Lang } from "@/lib/lang";
import { useLang } from "@/lib/store";
import { packDone, packsOf } from "@/lib/vocabulary";
import { useStacked } from "./useStacked";

type Props = { progress: Progress; nextId?: string; openPhaseId?: string; onOpen: (mission: Mission) => void; onOpenWords: (phaseId: string) => void };
type Context = Props & { stacked: boolean; lang: Lang };
const MapContext = createContext<Context | null>(null);
const useMap = () => {
  const value = useContext(MapContext);
  if (!value) throw new Error("Nó fora do mapa");
  return value;
};

type FlowNode = Node<{ side: MapNode["side"] }>;
const STATUS = { new: "nova", active: "em andamento", done: "completa" };
const FIT = { padding: { x: "24px", top: "24px", bottom: "72px" } } as const;

const phaseNodeIds = (phase: Phase) => [phase.id, wordsNodeId(phase.id), ...phase.missions.map((m) => m.id)];

function RootNode() {
  const { progress, stacked, lang } = useMap();
  const isDone = (m: Mission) => missionStatus(progress, m.id) === "done";
  const done = MISSIONS.filter(isDone).length;
  // Cada fase tem uma fatia do anel (ou da barra, no mapa empilhado), preenchida conforme as missões dela.
  const slice = 100 / PHASES.length;
  const ring = PHASES.map((p, i) => {
    const filled = i * slice + (slice * p.missions.filter(isDone).length) / p.missions.length;
    return `${p.color} ${i * slice}% ${filled}%, var(--line) ${filled}% ${(i + 1) * slice}%`;
  });
  return (
    <div className="root-node" style={{ "--ring": `${stacked ? "linear-gradient(90deg," : "conic-gradient("}${ring.join(", ")})` } as React.CSSProperties}>
      <span lang={lang} className="text-3xl font-semibold">{LANG_INFO[lang].root}</span>
      <span>{done} de {MISSIONS.length} missões</span>
      <Handle id="right" type="source" position={stacked ? Position.Bottom : Position.Right} style={stacked ? { left: 5 } : undefined} />
      <Handle id="left" type="source" position={Position.Left} />
    </div>
  );
}

const sides = (side: MapNode["side"]) =>
  side === "left" ? { inner: Position.Right, outer: Position.Left } : { inner: Position.Left, outer: Position.Right };

function PhaseNode({ id, data }: NodeProps<FlowNode>) {
  const { fitView } = useReactFlow();
  const { stacked, lang } = useMap();
  const phase = PHASES.find((p) => p.id === id);
  if (!phase) return null;
  const { inner, outer } = sides(data.side);
  const label = (
    <>
      <span className="flex items-baseline justify-between gap-2">
        <span lang={lang} className="text-xl font-semibold">{phaseTitle(phase, lang)}</span>
        <span className="text-sm font-medium">{phase.level}</span>
      </span>
      <span className="text-sm leading-tight">{phase.subtitle}</span>
    </>
  );
  const ids = phaseNodeIds(phase);
  return (
    <>
      {stacked ? (
        <div className="phase-node" style={{ background: phase.color }}>{label}</div>
      ) : (
        <button
          className="phase-node"
          style={{ background: phase.color }}
          aria-label={`Aproximar fase ${phaseTitle(phase, lang)}: ${phase.subtitle}`}
          onClick={() => void fitView({ nodes: ids.map((n) => ({ id: n })), duration: 400, padding: 0.15 })}
        >
          {label}
        </button>
      )}
      <Handle type="target" position={inner} />
      <Handle id="missions" type="source" position={stacked ? Position.Bottom : outer} style={stacked ? { left: 21 } : undefined} />
      <Handle id="words" type="source" position={stacked ? Position.Right : Position.Bottom} />
    </>
  );
}

function WordsNode({ id }: NodeProps<FlowNode>) {
  const { progress, stacked, lang, onOpenWords } = useMap();
  const phase = PHASES.find((p) => wordsNodeId(p.id) === id);
  if (!phase) return null;
  const packs = packsOf(phase.id);
  const done = packs.filter((k) => packDone(progress, k)).length;
  return (
    <>
      <button
        className="words-node"
        style={{ "--accent": phase.color, "--done": `${(done / packs.length) * 100}%` } as React.CSSProperties}
        aria-label={`Palavras da fase ${phaseTitle(phase, lang)}, ${done} de ${packs.length} pacotes`}
        onClick={() => onOpenWords(phase.id)}
      >
        <span>Palavras</span>
        <span className="tabular-nums">{done} de {packs.length}</span>
      </button>
      <Handle type="target" position={stacked ? Position.Left : Position.Top} />
    </>
  );
}

function MissionNode({ id, data }: NodeProps<FlowNode>) {
  const { progress, nextId, lang, onOpen } = useMap();
  const mission = MISSIONS.find((m) => m.id === id);
  if (!mission) return null;
  const status = missionStatus(progress, id);
  const steps = progress.steps[id] ?? [];
  return (
    <>
      <button
        className="mission-node"
        data-status={status}
        data-next={id === nextId}
        style={{ "--accent": phaseOf(id)?.color } as React.CSSProperties}
        aria-label={`${missionText(mission, lang).title}, ${STATUS[status]}`}
        onClick={() => onOpen(mission)}
      >
        <span lang={lang}>{missionText(mission, lang).title}</span>
        <span className="dots" aria-hidden>{STEPS.map((s) => <i key={s} data-on={steps.includes(s)} />)}</span>
      </button>
      <Handle type="target" position={sides(data.side).inner} />
    </>
  );
}

/** Enquadra a fase aberta, ou o mapa inteiro, sempre que o painel ou a janela muda. */
function KeepFramed() {
  const { openPhaseId, stacked } = useMap();
  const { fitView } = useReactFlow();
  const width = useViewportStore((s) => s.width);
  const height = useViewportStore((s) => s.height);
  const focusId = stacked ? undefined : openPhaseId;
  const previous = useRef(focusId);
  useEffect(() => {
    if (!width || !height) return;
    // Espera o mapa medir o novo tamanho, já com o painel aberto ou fechado.
    const timer = setTimeout(() => {
      const duration = previous.current === focusId ? 0 : 400;
      previous.current = focusId;
      const phase = PHASES.find((p) => p.id === focusId);
      const focus = phase && phaseNodeIds(phase).map((id) => ({ id }));
      void fitView(stacked ? { padding: 0 } : { ...FIT, nodes: focus, duration, maxZoom: 1.1 });
    }, 60);
    return () => clearTimeout(timer);
  }, [focusId, stacked, width, height, fitView]);
  return null;
}

const nodeTypes = { root: RootNode, phase: PhaseNode, words: WordsNode, mission: MissionNode };

function buildMap(mode: MapMode) {
  const layout = layoutMap(PHASES, mode);
  const nodes: FlowNode[] = layout.nodes.map(({ id, kind, side, x, y, width, height }) => ({
    id, type: kind, position: { x, y }, width, height, data: { side },
    // Sem seleção nem arraste, o React Flow desligaria os cliques do nó.
    style: { pointerEvents: "all" },
  }));
  const edges: Edge[] = layout.edges.map(({ id, source, target, side, phaseId }) => ({
    id, source, target,
    sourceHandle: source === "root" ? side : target === wordsNodeId(phaseId) ? "words" : "missions",
    style: source === "root" && mode === "stacked"
      ? { stroke: "var(--muted)", strokeWidth: 2 } // Tronco comum: as linhas das fases se sobrepõem.
      : { stroke: PHASES.find((p) => p.id === phaseId)?.color, strokeWidth: source === "root" ? 5 : 2 },
  }));
  const right = Math.max(...layout.nodes.map((n) => n.x + n.width));
  const bottom = Math.max(...layout.nodes.map((n) => n.y + n.height));
  return { nodes, edges, edgeTypes: { default: mode === "wide" ? BezierEdge : SmoothStepEdge }, ratio: right / bottom };
}
const maps = { wide: buildMap("wide"), stacked: buildMap("stacked") };

export function MindMap(props: Props) {
  const stacked = useStacked();
  const lang = useLang();
  const { nodes, edges, edgeTypes, ratio } = maps[stacked ? "stacked" : "wide"];
  // Empilhado, quem rola é a página; o mapa fica parado.
  const gestures = !stacked;
  return (
    <MapContext value={{ ...props, stacked, lang }}>
      <div className="map" data-stacked={stacked} style={stacked ? { aspectRatio: ratio } : undefined}>
        <ReactFlowProvider key={String(stacked)}>
          <ReactFlow
            nodes={nodes} edges={edges} nodeTypes={nodeTypes} edgeTypes={edgeTypes} forceColorMode="dark"
            fitView fitViewOptions={stacked ? { padding: 0 } : FIT} minZoom={0.2} maxZoom={1.6}
            nodesDraggable={false} nodesConnectable={false} nodesFocusable={false} edgesFocusable={false} elementsSelectable={false}
            panOnDrag={gestures} zoomOnScroll={gestures} zoomOnPinch={gestures} zoomOnDoubleClick={gestures} preventScrolling={gestures}
            aria-label="Mapa mental das missões"
          >
            <KeepFramed />
            {!stacked && (
              <Controls showInteractive={false} fitViewOptions={FIT} position="bottom-center" orientation="horizontal"
                aria-label="Controles do mapa" />
            )}
          </ReactFlow>
        </ReactFlowProvider>
      </div>
    </MapContext>
  );
}

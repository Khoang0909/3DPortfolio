// Shared per-frame state between the page (DOM) and the 3D scene. Plain object
// on purpose: it changes every frame and must not re-render React.
export const store = {
  stage: 0, // 0..7, fractional while moving between sections
  explore: 0, // how much of the draggable graph is on screen
  yaw: 0,
  pitch: 0,
  velocity: 0,
  dragging: false,
  pointer: [0, 0],
  labels: new Map(), // node id -> element
};

// Which shape each section shows, in page order
export const SHAPE = { brain: 0, graph: 1, wave: 2, bars: 3, board: 4, spine: 5 };
export const sections = [
  { id: "top", shape: SHAPE.brain },
  { id: "work", shape: SHAPE.graph },
  { id: "study-buddy", shape: SHAPE.wave },
  { id: "cleatbook", shape: SHAPE.bars },
  { id: "job-tracker", shape: SHAPE.board },
  { id: "graph", shape: SHAPE.graph },
  { id: "experience", shape: SHAPE.spine },
  { id: "contact", shape: SHAPE.brain },
];

const smooth = (t) => t * t * (3 - 2 * t);

export function readStage() {
  const vh = window.innerHeight;
  const mid = vh / 2;
  const zone = vh * 0.8;
  let stage = 0;
  for (let i = 1; i < sections.length; i++) {
    const el = document.getElementById(sections[i].id);
    if (!el) continue;
    const t = (mid + zone / 2 - el.getBoundingClientRect().top) / zone;
    if (t <= 0) break;
    stage = i - 1 + smooth(Math.min(1, t));
  }
  const g = document.getElementById("graph-stage")?.getBoundingClientRect();
  const seen = g ? Math.min(g.bottom, vh) - Math.max(g.top, 0) : 0;
  return { stage, explore: Math.max(0, Math.min(1, (seen / vh - 0.35) / 0.4)) };
}

import { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Euler, MathUtils, Vector3 } from "three";
import { nodeById, nodes } from "../content";
import Links from "./Links";
import Particles, { SPINE } from "./Particles";
import { readStage, sections, store } from "./store";

const FOV = 45;
const at = (id) => new Vector3(...nodeById[id].at);
const origin = new Vector3();

// Camera stops, one per section: what to look at, from how far, and where on
// screen it should sit (-1..1). "tall" is for phones, where text sits below.
const stops = [
  { target: origin, wide: [9.6, 0.24, 0.04], tall: [14.5, 0, 0.26] },
  { target: origin, wide: [28, 0.42, 0], tall: [58, 0, 0.42] },
  { target: at("study-buddy"), wide: [10.4, 0.46, 0], tall: [17, 0, 0.5] },
  { target: at("cleatbook"), wide: [10.4, 0.46, 0], tall: [17, 0, 0.5] },
  { target: at("job-tracker"), wide: [10.4, 0.46, 0.04], tall: [17, 0, 0.5] },
  { target: origin, wide: [21, 0.08, -0.02], tall: [56, 0, 0.1] },
  { target: SPINE, wide: [13, -0.72, 0], tall: [15, -0.86, 0] },
  { target: origin, wide: [12.4, 0.46, 0], tall: [16, 0, 0.5] },
];

const spot = (stop, aspect, out) => {
  const [dist, nx, ny] = aspect > 1 ? stop.wide : stop.tall;
  const half = Math.tan(MathUtils.degToRad(FOV / 2)) * dist;
  return out.set(stop.target.x - nx * half * aspect, stop.target.y - ny * half, stop.target.z + dist);
};

const Director = ({ frame, still }) => {
  const { camera, size } = useThree();
  const tmp = useMemo(() => ({ a: new Vector3(), b: new Vector3(), v: new Vector3(), e: new Euler() }), []);

  useFrame((_, rawDt) => {
    const f = frame.current;
    const dt = Math.min(rawDt, 0.1);
    const now = readStage();
    const ease = still ? 1 : 1 - Math.exp(-dt * 7);
    f.stage += ((still ? Math.round(now.stage) : now.stage) - f.stage) * ease;
    if (Math.abs(now.stage - f.stage) < 0.0005) f.stage = now.stage;
    f.explore += (now.explore - f.explore) * ease;
    if (!still) f.time += dt;
    for (const i of [0, 1]) f.pointer[i] += (store.pointer[i] - f.pointer[i]) * (still ? 0 : 1 - Math.exp(-dt * 3));

    const i = Math.min(sections.length - 1, Math.floor(f.stage));
    const j = Math.min(sections.length - 1, i + 1);
    const t = f.stage - i;

    // The graph drifts and can be turned while exploring, and faces forward otherwise
    const graphOn = Math.max(0, 1 - Math.abs(f.stage - 5));
    if (!store.dragging) {
      store.velocity *= Math.exp(-dt * 2.5);
      store.yaw += store.velocity * dt;
      if (!still && !f.selected && Math.abs(store.velocity) < 0.05) store.yaw += dt * 0.05;
      if (graphOn < 0.05) store.yaw = store.pitch = store.velocity = 0;
    }
    f.yaw = Math.atan2(Math.sin(store.yaw), Math.cos(store.yaw)) * graphOn;
    f.pitch = store.pitch * graphOn;

    const near = (n) => Math.max(0, 1 - Math.abs(f.stage - n));
    f.focus = Math.max(near(2), near(3), near(4));
    f.links = Math.max(near(1) * 0.8, graphOn * (0.15 + 0.75 * f.explore), f.focus * 0.22);
    const reading = graphOn * (1 - f.explore) * 0.72;
    f.dim = 1 - reading;

    const aspect = size.width / size.height;
    spot(stops[i], aspect, tmp.a);
    spot(stops[j], aspect, tmp.b);
    camera.position.lerpVectors(tmp.a, tmp.b, t);
    const hop = i >= 1 && j <= 5 ? 5 : 2;
    camera.position.z += Math.sin(t * Math.PI) * hop;
    camera.position.x += f.pointer[0] * 0.35;
    camera.position.y -= f.pointer[1] * 0.25;
    camera.rotation.set(0, 0, Math.sin(t * Math.PI) * 0.05);
    camera.updateMatrixWorld();

    // Labels are real page elements that follow their nodes
    const intro = near(1);
    tmp.e.set(f.pitch, f.yaw, 0);
    for (const n of nodes) {
      const el = store.labels.get(n.id);
      if (!el) continue;
      const show = Math.max(graphOn * f.explore, n.kind === "project" ? Math.max(0, intro * 2 - 1) : 0);
      if (show < 0.02) {
        if (el.style.visibility !== "hidden") el.style.visibility = "hidden";
        continue;
      }
      tmp.v.set(...n.at).applyEuler(tmp.e);
      const depth = camera.position.z - tmp.v.z;
      tmp.v.project(camera);
      const x = (tmp.v.x * 0.5 + 0.5) * size.width;
      const y = (-tmp.v.y * 0.5 + 0.5) * size.height;
      el.style.visibility = "visible";
      el.style.opacity = show * MathUtils.clamp(1.7 - depth / (aspect > 1 ? 32 : 72), 0.35, 1);
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    }
  }, -2);
  return null;
};

const Scene = ({ selected, still }) => {
  const frame = useRef({
    stage: 0, explore: 0, time: 0, yaw: 0, pitch: 0, pointer: [0, 0], dim: 1, focus: 0, links: 0, selected: null,
  });
  frame.current.selected = selected;
  const count = useMemo(
    () => (Math.min(window.innerWidth, window.innerHeight) < 700 ? 12000 : 40000),
    [],
  );

  return (
    <Canvas
      className="scene"
      aria-hidden="true"
      dpr={[1, 1.75]}
      flat
      camera={{ fov: FOV, near: 0.1, far: 120, position: [0, 0, 10] }}
      gl={{ antialias: false, powerPreference: "high-performance" }}
      style={{ position: "fixed", pointerEvents: "none" }}
    >
      <Director frame={frame} still={still} />
      <Particles count={count} frame={frame} still={still} />
      <Links frame={frame} selected={selected} />
      <Render />
    </Canvas>
  );
};

// Frame callbacks above use priorities, which hands drawing over to us
const Render = () => {
  useFrame(({ gl, scene, camera }) => gl.render(scene, camera), 1);
  return null;
};

export default Scene;

import { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { AdditiveBlending, CanvasTexture, Euler, MathUtils, Vector3 } from "three";
import { nodeById, nodes } from "../content";
import Links from "./Links";
import Particles, { FACE, SPINE } from "./Particles";
import { readStage, sections, store } from "./store";

const FOV = 48;
const at = (id, y = 0, z = 0) => new Vector3(...nodeById[id].at).add(new Vector3(0, y, z));
const origin = new Vector3();

// Camera stops, one per section. The camera circles `target`: `dist` away,
// turned by `turn` and raised by `rise` (radians). A pair moves from the first
// value to the second as you scroll through the section. `shift` slides the
// picture on screen (-1..1) to leave room for text, without bending it.
// `blur` is how strongly points off the target's distance go out of focus.
// "tall" overrides are for phones, where text sits below the shape.
const stops = [
  { target: origin, dist: [8.8, 6.4], turn: 0, rise: -0.12, shift: [0.36, 0.06], blur: 1.9, near: 1.6, tall: { dist: [13, 10], shift: [0, 0.24] } },
  { target: origin, dist: [28, 25], turn: [0.42, 0.1], rise: [0.26, 0.12], shift: [0.38, 0], blur: 1.5, near: 2, tall: { dist: [52, 48], shift: [0, 0.4] } },
  { target: at("study-buddy", 0, -2), dist: [9.5, 6.6], turn: [-0.42, 0.2], rise: [0.34, 0.2], shift: [0.3, 0.1], blur: 1.6, near: 0, tall: { dist: [12, 10], shift: [0, 0.5] } },
  { target: at("cleatbook", 0, -4), dist: [12.5, 6.5], turn: [0.3, -0.12], rise: [0.34, 0.16], shift: [0.3, 0.1], blur: 1.6, near: 1, tall: { dist: [15, 11], shift: [0, 0.5] } },
  { target: at("job-tracker", 0, -3), dist: [12, 7.6], turn: [-0.5, 0.3], rise: [0.2, 0.12], shift: [0.3, 0.06], blur: 1.6, near: 1, tall: { dist: [15, 12], shift: [0, 0.5] } },
  { target: origin, dist: 20, turn: 0, rise: 0, shift: [0.08, -0.02], blur: 0.7, near: 0, tall: { dist: 54, shift: [0, 0.1] } },
  { target: FACE, dist: [8, 6.8], turn: 0, rise: 0, shift: [0.44, 0.0], blur: 0.35, near: 0, tall: { dist: [11.5, 11], shift: [0, 0.36] } },
  { target: SPINE, dist: 12, turn: [-0.2, 0.2], rise: [0.35, -0.25], shift: [-0.72, 0], blur: 1.2, near: 0, tall: { dist: 14, shift: [-0.86, 0] } },
  { target: origin, dist: [12, 11], turn: 0, rise: 0, shift: [0.46, 0], blur: 0.9, near: 2, tall: { dist: 15, shift: [0, 0.5] } },
];

const along = (v, t) => (Array.isArray(v) ? v[0] + (v[1] - v[0]) * t : v);

const place = (stop, tall, travel, out) => {
  const s = tall ? { ...stop, ...stop.tall } : stop;
  const dist = along(s.dist, travel);
  const turn = along(s.turn, travel);
  const rise = along(s.rise, travel);
  out.look.copy(s.target);
  out.eye.set(Math.sin(turn) * Math.cos(rise), Math.sin(rise), Math.cos(turn) * Math.cos(rise)).multiplyScalar(dist).add(s.target);
  out.shift = s.shift;
  out.sharp = dist - s.near;
  out.blur = s.blur;
};

const Director = ({ frame, still }) => {
  const { camera, size } = useThree();
  const tmp = useMemo(() => ({
    a: { eye: new Vector3(), look: new Vector3() },
    b: { eye: new Vector3(), look: new Vector3() },
    look: new Vector3(), v: new Vector3(), e: new Euler(),
  }), []);

  useFrame((_, rawDt) => {
    const f = frame.current;
    const dt = Math.min(rawDt, 0.1);
    const now = readStage();
    const ease = still ? 1 : 1 - Math.exp(-dt * 7);
    f.stage += ((still ? Math.round(now.stage) : now.stage) - f.stage) * ease;
    if (Math.abs(now.stage - f.stage) < 0.0005) f.stage = now.stage;
    f.explore += (now.explore - f.explore) * ease;
    sections.forEach((_, n) => (f.travel[n] += ((still ? 0.4 : now.travel[n]) - f.travel[n]) * ease));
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
    place(stops[i], aspect <= 1, f.travel[i], tmp.a);
    place(stops[j], aspect <= 1, f.travel[j], tmp.b);
    const mix = (a, b) => a + (b - a) * t;
    const arc = Math.sin(t * Math.PI);
    camera.position.lerpVectors(tmp.a.eye, tmp.b.eye, t);
    tmp.look.lerpVectors(tmp.a.look, tmp.b.look, t);
    // Leaving the brain dives in. Every other move lifts off and lands.
    if (i === 0) camera.position.z -= arc * 6;
    else {
      camera.position.y += arc * 2.5;
      camera.position.z += arc * 4;
    }
    camera.position.x += f.pointer[0] * 0.5;
    camera.position.y -= f.pointer[1] * 0.35;
    camera.lookAt(tmp.look);
    camera.rotateZ(arc * (i % 2 ? 0.1 : -0.1));
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8] = -mix(tmp.a.shift[0], tmp.b.shift[0]);
    camera.projectionMatrix.elements[9] = -mix(tmp.a.shift[1], tmp.b.shift[1]);
    camera.updateMatrixWorld();
    f.sharp = mix(tmp.a.sharp, tmp.b.sharp);
    f.blur = mix(tmp.a.blur, tmp.b.blur);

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
      const depth = camera.position.distanceTo(tmp.v);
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

// A sparse field through the whole space, so every camera move has something
// near and something far to pass
const Dust = ({ frame }) => {
  const ref = useRef();
  const spots = useMemo(() => {
    const out = new Float32Array(1500 * 3);
    for (let i = 0; i < out.length; i++) out[i] = (Math.random() - 0.5) * (i % 3 === 1 ? 70 : 80);
    return out;
  }, []);
  const dot = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 32;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0.3, "#fff");
    g.addColorStop(1, "#000");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 32, 32);
    return new CanvasTexture(c);
  }, []);
  useFrame(() => {
    ref.current.rotation.y = frame.current.time * 0.006;
    ref.current.material.opacity = 0.55 * frame.current.dim;
  });
  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[spots, 3]} />
      </bufferGeometry>
      <pointsMaterial map={dot} color="#9fb0e8" size={0.11} transparent depthWrite={false} blending={AdditiveBlending} />
    </points>
  );
};

const Scene = ({ selected, still }) => {
  const frame = useRef({
    stage: 0, travel: sections.map(() => 0), sharp: 10, blur: 0, explore: 0, time: 0, yaw: 0, pitch: 0, pointer: [0, 0], dim: 1, focus: 0, links: 0, selected: null,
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
      <Dust frame={frame} />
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

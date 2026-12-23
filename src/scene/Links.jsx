import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, Color } from "three";
import { edges, nodeById } from "../content";
import { makeDot } from "./dot";

const PULSES = 4;

// The lines between nodes, plus lights that travel along them.
const Links = ({ frame, selected }) => {
  const group = useRef();
  const lines = useRef();
  const dots = useRef();
  const dot = useMemo(makeDot, []);

  const { ends, tint, pulsePos, pulseTint } = useMemo(() => {
    const ends = new Float32Array(edges.length * 6);
    const pulseTint = new Float32Array(edges.length * PULSES * 3);
    const c = new Color();
    edges.forEach(([a, b], i) => {
      ends.set([...nodeById[a].at, ...nodeById[b].at], i * 6);
      c.set(nodeById[a].color).lerp(new Color("#fff"), 0.45);
      for (let k = 0; k < PULSES; k++) pulseTint.set([c.r, c.g, c.b], (i * PULSES + k) * 3);
    });
    return {
      ends,
      tint: new Float32Array(edges.length * 6),
      pulsePos: new Float32Array(edges.length * PULSES * 3),
      pulseTint,
    };
  }, []);

  useEffect(() => {
    const c = new Color();
    edges.forEach(([a, b], i) => {
      const on = selected && (a === selected || b === selected);
      c.set(nodeById[a].color).multiplyScalar(selected ? (on ? 1.6 : 0.12) : 0.55);
      tint.set([c.r, c.g, c.b, c.r, c.g, c.b], i * 6);
    });
    lines.current.geometry.attributes.color.needsUpdate = true;
  }, [selected, tint]);

  useFrame(() => {
    const f = frame.current;
    group.current.visible = f.links > 0.01;
    if (!group.current.visible) return;
    group.current.rotation.set(f.pitch, f.yaw, 0);
    lines.current.material.opacity = f.links;
    dots.current.material.opacity = f.links;
    for (let i = 0; i < edges.length; i++) {
      for (let k = 0; k < PULSES; k++) {
        const t = (f.time * 0.17 + i * 0.37 + k / PULSES) % 1;
        const o = (i * PULSES + k) * 3;
        for (let j = 0; j < 3; j++) pulsePos[o + j] = ends[i * 6 + j] * (1 - t) + ends[i * 6 + 3 + j] * t;
      }
    }
    dots.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <group ref={group}>
      <lineSegments ref={lines} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[ends, 3]} />
          <bufferAttribute attach="attributes-color" args={[tint, 3]} />
        </bufferGeometry>
        <lineBasicMaterial vertexColors transparent depthWrite={false} blending={AdditiveBlending} />
      </lineSegments>
      <points ref={dots} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[pulsePos, 3]} />
          <bufferAttribute attach="attributes-color" args={[pulseTint, 3]} />
        </bufferGeometry>
        <pointsMaterial map={dot} vertexColors transparent size={0.17} depthWrite={false} blending={AdditiveBlending} />
      </points>
    </group>
  );
};

export default Links;

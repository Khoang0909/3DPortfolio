import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { AdditiveBlending, Vector3 } from "three";
import { nodeById } from "../content";
import { buildParticles } from "./formations";
import { sections } from "./store";

const vertex = /* glsl */ `
  attribute vec3 aBrain, aGraph, aWave, aBars, aBoard, aSpine, aNodeColor, aRand;
  uniform float uTime, uIntro, uMix, uSize, uBrainYaw, uYaw, uPitch, uDim, uFocus, uPicked;
  uniform int uFrom, uTo;
  uniform vec3 uNodes[3];
  uniform vec3 uSpine, uPick;
  varying vec3 vColor;
  varying float vAlpha;

  vec3 spectrum(float t) {
    t = clamp(t, 0.0, 1.0) * 6.0;
    vec3 a = vec3(1.0, 0.25, 0.26), b = vec3(1.0, 0.58, 0.1), c = vec3(1.0, 0.87, 0.26);
    vec3 d = vec3(0.2, 0.86, 0.48), e = vec3(0.12, 0.74, 0.95), f = vec3(0.36, 0.42, 1.0), g = vec3(0.82, 0.36, 1.0);
    if (t < 1.0) return mix(a, b, t);
    if (t < 2.0) return mix(b, c, t - 1.0);
    if (t < 3.0) return mix(c, d, t - 2.0);
    if (t < 4.0) return mix(d, e, t - 3.0);
    if (t < 5.0) return mix(e, f, t - 4.0);
    return mix(f, g, t - 5.0);
  }
  mat3 rotY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0., -s, 0., 1., 0., s, 0., c); }
  mat3 rotX(float a) { float c = cos(a), s = sin(a); return mat3(1., 0., 0., 0., c, s, 0., -s, c); }

  // xyz = position, w = brightness. Color goes to col.
  vec4 shape(int f, out vec3 col) {
    // A fifth of the points keep drawing the graph behind each project
    bool stay = f >= 2 && f <= 4 && aRand.x < 0.2;
    if (f == 0) {
      mat3 r = rotX(0.1) * rotY(uBrainYaw);
      vec3 p = r * aBrain;
      float h = aBrain.x / 2.7 + 0.5;
      float band = exp(-pow((h - (0.5 + 0.75 * sin(uTime * 0.22))) * 7.5, 2.0));
      col = mix(spectrum(h), vec3(1.0), band * 0.55);
      vec3 n = r * normalize(aBrain * vec3(0.7, 1.1, 1.0));
      float facing = smoothstep(-0.25, 0.6, n.z);
      // Impulses: a few points flare at any moment
      float fire = pow(max(0.0, sin(uTime * (0.6 + aRand.y) + aRand.z * 40.0)), 40.0);
      return vec4(p * 3.0, 0.05 + 0.95 * facing + fire * 0.9);
    }
    if (f == 1 || stay) {
      col = aNodeColor;
      vec3 p = rotX(uPitch) * rotY(uYaw) * aGraph;
      float others = mix(1.0, 0.3, uPicked * smoothstep(0.9, 1.3, distance(aGraph, uPick)));
      return vec4(p, stay ? 0.55 : others);
    }
    if (f == 2) {
      float x = aWave.x, s = aWave.y;
      float env = exp(-x * x * 0.42);
      float voice = sin(x * 5.0 - uTime * 2.2 + s * 3.0) * 0.6 + sin(x * 9.0 + uTime * 1.6 + s * 7.0) * 0.4;
      float y = env * voice * (0.55 + 0.75 * sin(s * 3.14159));
      col = spectrum(0.52 + 0.4 * s + 0.08 * x);
      col = mix(col, vec3(1.0), 0.35 * smoothstep(0.5, 1.2, abs(y)));
      return vec4(rotX(0.42) * rotY(-0.3) * vec3(x, y, aWave.z) + uNodes[0], 0.62);
    }
    if (f == 3) {
      vec3 p = aBars;
      float bar = floor((abs(p.x) - 0.11) / 0.265);
      float live = 0.9 + 0.16 * sin(uTime * 1.3 + bar * 2.1 + sign(p.x) * 1.7);
      p.y = (p.y + 1.25) * live - 1.25;
      col = p.x < 0.0 ? mix(vec3(0.1, 0.62, 0.42), vec3(0.5, 1.0, 0.68), (p.y + 1.25) / 2.5)
                      : mix(vec3(0.85, 0.2, 0.28), vec3(1.0, 0.66, 0.42), (p.y + 1.25) / 2.5);
      return vec4(rotX(0.22) * rotY(-0.42) * p + uNodes[1], 0.55);
    }
    if (f == 4) {
      vec3 p = aBoard;
      float column = floor((p.x + 2.6) / 1.3);
      p.y += 0.05 * sin(uTime * 0.9 + column * 1.4);
      col = spectrum(0.02 + column * 0.155);
      return vec4(rotX(0.12) * rotY(-0.38) * p + uNodes[2], 0.6);
    }
    vec3 p = rotY(uTime * 0.15) * vec3(aSpine.x, 0.0, aSpine.z);
    p.y = aSpine.y;
    col = spectrum(0.5 - aSpine.y / 15.0);
    float pulse = exp(-pow(fract(aSpine.y / 15.0 + uTime * 0.09) - 0.5, 2.0) * 90.0);
    return vec4(p + uSpine, 0.5 + pulse * 0.7);
  }

  void main() {
    vec3 ca, cb;
    vec4 a = shape(uFrom, ca);
    vec4 b = shape(uTo, cb);
    // Points leave one after another, so shapes pour into each other
    float m = smoothstep(aRand.y * 0.4, 0.6 + aRand.y * 0.4, uMix);
    vec4 p = mix(a, b, m);
    vec3 col = mix(ca, cb, m);
    float loose = sin(m * 3.14159);
    p.xyz += (aRand - 0.5) * loose * 2.4;

    float born = smoothstep(aRand.z * 0.45, 0.55 + aRand.z * 0.45, uIntro);
    p.xyz = mix(position, p.xyz, born);
    p.w *= 0.25 + 0.75 * born;
    p.xyz += 0.02 * sin(uTime * 0.8 + aRand * 30.0);

    vec4 mv = modelViewMatrix * vec4(p.xyz, 1.0);
    gl_Position = projectionMatrix * mv;
    float s = 0.55 + aRand.z * aRand.z * 1.1;
    gl_PointSize = max(1.0, uSize * s / -mv.z);
    vColor = col;
    vAlpha = p.w * uDim * smoothstep(0.4, 2.5, -mv.z) * mix(1.0, 0.5, smoothstep(14.0, 34.0, -mv.z) * uFocus);
  }
`;

const fragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float r = length(gl_PointCoord - 0.5) * 2.0;
    if (r > 1.0) discard;
    float core = smoothstep(0.55, 0.2, r);
    float halo = pow(1.0 - r, 2.5) * 0.45;
    gl_FragColor = vec4(vColor * (core + halo) + vec3(core * 0.12), (core + halo) * vAlpha);
  }
`;

const featuredNodes = ["study-buddy", "cleatbook", "job-tracker"].map(
  (id) => new Vector3(...nodeById[id].at),
);
export const SPINE = new Vector3(0, -22, 0);

const Particles = ({ count, frame, still }) => {
  const material = useRef();
  const height = useThree((s) => s.size.height);
  const data = useMemo(() => buildParticles(count), [count]);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 }, uIntro: { value: 0 }, uMix: { value: 0 }, uSize: { value: 1 },
      uBrainYaw: { value: 0 }, uYaw: { value: 0 }, uPitch: { value: 0 }, uDim: { value: 1 }, uFocus: { value: 0 }, uPicked: { value: 0 }, uPick: { value: new Vector3() },
      uFrom: { value: 0 }, uTo: { value: 0 },
      uNodes: { value: featuredNodes }, uSpine: { value: SPINE },
    }),
    [],
  );

  useFrame(({ gl }) => {
    const u = material.current.uniforms;
    const f = frame.current;
    const from = Math.min(sections.length - 1, Math.floor(f.stage));
    const to = Math.min(sections.length - 1, from + 1);
    u.uFrom.value = sections[from].shape;
    u.uTo.value = sections[to].shape;
    u.uMix.value = f.stage - from;
    u.uTime.value = f.time;
    u.uIntro.value = still ? 1 : Math.min(1, f.time / 2.8);
    u.uBrainYaw.value = 0.12 + Math.sin(f.time * 0.16) * 0.42 + (f.stage * Math.PI * 2) / 7 + f.pointer[0] * 0.15;
    u.uYaw.value = f.yaw;
    u.uPitch.value = f.pitch;
    u.uDim.value = f.dim;
    u.uFocus.value = f.focus;
    if (f.selected) u.uPick.value.set(...nodeById[f.selected].at);
    u.uPicked.value += ((f.selected ? 1 : 0) - u.uPicked.value) * (still ? 1 : 0.12);
    u.uSize.value = height * gl.getPixelRatio() * 0.05 * (count < 20000 ? 1.35 : 1);
  }, -1);

  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        {Object.entries(data).map(([name, array]) => (
          <bufferAttribute key={name} attach={`attributes-${name}`} args={[array, 3]} />
        ))}
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertex}
        fragmentShader={fragment}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  );
};

export default Particles;

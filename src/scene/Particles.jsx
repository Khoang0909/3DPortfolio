import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { AdditiveBlending, Vector2, Vector3 } from "three";
import { nodeById } from "../content";
import { buildParticles, fillFace } from "./formations";
import { sections } from "./store";

const vertex = /* glsl */ `
  attribute vec3 aBrain, aGraph, aVoice, aMarket, aLanes, aSpine, aFace, aFaceColor, aNodeColor, aRand;
  uniform float uTime, uIntro, uMix, uSize, uBrainYaw, uYaw, uPitch, uDim, uFocus, uPicked, uSharp, uBlur, uMaxSize;
  uniform int uFrom, uTo;
  uniform vec3 uNodes[3];
  uniform vec3 uSpine, uFace, uPick;
  uniform vec2 uLook;
  varying vec3 vColor;
  varying float vAlpha, vSoft;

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

  float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
  float bell(float x, float k) { return exp(-x * x * k); }

  // xyz = position, w = brightness. Color goes to col.
  vec4 shape(int f, out vec3 col) {
    // A fifth of the points keep drawing the graph behind each project
    bool stay = f >= 2 && f <= 4 && aRand.x < 0.1;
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
      // Thoughts: rings that start somewhere on the surface and spread
      float ring = 0.0;
      for (int k = 0; k < 3; k++) {
        float t = uTime * 0.26 + float(k) * 0.333;
        float n = floor(t) * 3.0 + float(k);
        vec3 from = normalize(vec3(hash(n) - 0.5, hash(n + 4.0) - 0.3, hash(n + 9.0) - 0.2));
        float age = fract(t);
        ring += bell(distance(normalize(aBrain), from) - age * 2.0, 90.0) * (1.0 - age) * smoothstep(0.0, 0.08, age);
      }
      col = mix(col, vec3(1.0), min(0.75, ring * 0.7));
      return vec4(p * (3.0 + ring * 0.16), 0.05 + 0.95 * facing + fire * 0.9 + ring * 1.4 * (0.25 + facing));
    }
    if (f == 1 || stay) {
      col = aNodeColor;
      // A ripple runs out through the graph, lighting each cluster it meets
      float ripple = bell(length(aGraph) - fract(uTime * 0.13) * 15.0, 1.1);
      vec3 p = aGraph + normalize(aGraph) * ripple * 0.22 + 0.05 * sin(uTime * 0.7 + aNodeColor * 9.0);
      p = rotX(uPitch) * rotY(uYaw) * p;
      col = mix(col, vec3(1.0), ripple * 0.35);
      float others = mix(1.0, 0.3, uPicked * smoothstep(0.9, 1.3, distance(aGraph, uPick)));
      return vec4(p, (stay ? 0.55 : others) * (1.0 + ripple * 1.1));
    }
    if (f == 2) {
      // Sound rolls away from you, loudest along the middle
      float x = aVoice.x, z = aVoice.z, s = aVoice.y;
      float env = exp(-x * x * 0.085);
      float t = uTime * 2.1 - s * 13.0;
      // Words: bursts of sound with quiet between them
      float say = 0.3 + 0.95 * pow(0.5 + 0.5 * sin(s * 12.0 - uTime * 1.5), 2.0) * (0.65 + 0.35 * sin(s * 5.0 - uTime * 0.62));
      float y = env * say * (sin(x * 1.9 + t) * 0.7 + sin(x * 3.7 - t * 1.3) * 0.42 + sin(x * 7.1 + t * 0.6) * 0.16);
      y = abs(y) * 1.7;
      col = mix(spectrum(0.56 + 0.4 * s), vec3(1.0), 0.6 * smoothstep(0.7, 1.7, y));
      return vec4(vec3(x, y - 1.4, z) + uNodes[0], (0.6 + 0.9 * smoothstep(0.05, 1.3, y)) * (1.0 - 0.5 * s));
    }
    if (f == 3) {
      // The book moves back one row at a time, so the past recedes from you
      float side = sign(aMarket.x);
      float bar = floor((abs(aMarket.x) - 0.66) / 0.68);
      float row = floor(aMarket.z);
      float along = row + uTime * 0.42;
      float lap = floor(along / 9.0);
      float slot = along - lap * 9.0;
      float id = row - lap * 9.0;
      float seed = bar * 3.7 + side * 11.0;
      float settled = hash(id * 1.31 + seed);
      // Bars near the front are still trading: they jump several times a second
      float beat = uTime * 3.2 + hash(seed) * 5.0;
      float jump = mix(hash(floor(beat) + seed), hash(floor(beat) + 1.0 + seed), smoothstep(0.0, 0.35, fract(beat)));
      float fresh = 1.0 - smoothstep(0.6, 3.2, slot);
      float tall = (0.55 + bar * 0.34) * (0.55 + 0.85 * mix(settled, jump, fresh * 0.75));
      vec3 p = vec3(aMarket.x, aMarket.y * tall - 1.4, 3.4 - (slot + fract(aMarket.z)) * 1.9);
      float up = clamp(aMarket.y * tall / 2.6, 0.0, 1.0);
      col = side < 0.0 ? mix(vec3(0.08, 0.58, 0.36), vec3(0.62, 1.0, 0.74), up)
                       : mix(vec3(0.8, 0.16, 0.24), vec3(1.0, 0.7, 0.45), up);
      // A trade: one bar flashes, then the light runs down the aisle
      float strike = floor(uTime * 1.7);
      float hit = step(abs(bar - floor(hash(strike) * 4.0)), 0.1) * step(0.0, side * (hash(strike + 3.0) - 0.5)) * fresh * (1.0 - fract(uTime * 1.7));
      hit += bell(p.z - 5.0 + fract(uTime * 0.3) * 24.0, 0.7) * smoothstep(2.4, 0.7, abs(p.x));
      col = mix(col, vec3(1.0), min(0.7, hit * 0.6));
      float edge = smoothstep(0.0, 0.7, slot) * smoothstep(9.0, 7.6, slot);
      return vec4(p + uNodes[1], (0.75 + 0.45 * up + hit * 1.3) * edge);
    }
    if (f == 4) {
      // Each card walks towards you, moving Applied, Interview, then Offer or Rejected
      float id = aLanes.z;
      float age = fract(id / 26.0 + uTime * 0.026);
      float last = mod(id, 3.0) < 1.0 ? 3.0 : 2.0;
      float first = smoothstep(0.3, 0.37, age), second = smoothstep(0.58, 0.65, age);
      float lane = first + (last - 1.0) * second;
      float hop = 4.0 * (first * (1.0 - first) + second * (1.0 - second));
      float spin = (first + second) * 6.28318;
      vec3 p = vec3(aLanes.x * cos(spin), aLanes.y, aLanes.x * sin(spin));
      p.x += (lane - 1.5) * 2.5;
      p.y += (hash(id) - 0.5) * 1.2 + hop * 0.8 - 0.1 + 0.08 * sin(uTime * 0.9 + id * 1.7);
      p.z += -11.5 + age * 14.5;
      col = mix(vec3(1.0, 0.63, 0.14), vec3(1.0, 0.87, 0.3), first);
      col = mix(col, last < 2.5 ? vec3(0.28, 0.9, 0.52) : vec3(1.0, 0.36, 0.36), second);
      col = mix(col, vec3(1.0), hop * 0.4);
      // A reading light passes over each card
      float scan = bell(aLanes.y - 0.9 + fract(uTime * 0.35 + hash(id + 2.0)) * 1.8, 90.0);
      return vec4(p + uNodes[2], (0.55 + hop * 0.6 + scan * 0.5) * smoothstep(0.0, 0.1, age) * smoothstep(1.0, 0.92, age));
    }
    if (f == 6) {
      float sweep = bell(aFace.y - 3.4 + fract(uTime * 0.14) * 8.0, 9.0);
      vec3 p = aFace;
      p.z += sweep * 0.16 + 0.025 * sin(aFace.y * 5.0 - uTime * 1.6);
      p = rotX(uLook.y) * rotY(uLook.x) * p;
      float light = dot(aFaceColor, vec3(0.3, 0.59, 0.11));
      // The photo's own light, tinted by the same spectrum as the brain
      vec3 tint = spectrum(0.5 + aFace.x * 0.17 - aFace.y * 0.03);
      col = mix(tint, aFaceColor / max(light, 0.08), 0.22) + sweep * 0.2;
      return vec4(p + uFace, light < 0.001 ? 0.0 : 0.1 + 1.9 * pow(light, 1.5) + sweep * 0.1);
    }
        vec3 p = rotY(uTime * 0.4) * vec3(aSpine.x, 0.0, aSpine.z);
    p.y = aSpine.y;
    col = spectrum(0.5 - aSpine.y / 15.0);
    // Signals run down it, swelling the strands as they pass
    float pulse = bell(fract(aSpine.y / 5.0 + uTime * 0.28) - 0.5, 70.0);
    p.xz *= 1.0 + pulse * 0.35;
    col = mix(col, vec3(1.0), pulse * 0.4);
    return vec4(p + uSpine, 0.5 + pulse * 0.9);
  }

  void main() {
    vec3 ca, cb;
    vec4 a = shape(uFrom, ca);
    vec4 b = shape(uTo, cb);
    // Points leave one after another, so shapes pour into each other
    float m = smoothstep(aRand.y * 0.4, 0.6 + aRand.y * 0.4, uMix);
    vec4 p = mix(a, b, m);
    vec3 col = mix(ca, cb, m);
    float face = (uFrom == 6 ? 1.0 - m : 0.0) + (uTo == 6 ? m : 0.0);
    // Leaving the brain means flying through it: it swells past the camera
    if (uFrom == 0 && uTo == 1) p.xyz = mix(a.xyz * (1.0 + uMix * uMix * 5.0), b.xyz, smoothstep(0.25, 1.0, m));
    float loose = sin(m * 3.14159);
    p.xyz += (aRand - 0.5) * loose * 2.4;

    float born = smoothstep(aRand.z * 0.45, 0.55 + aRand.z * 0.45, uIntro);
    p.xyz = mix(position, p.xyz, born);
    p.w *= 0.25 + 0.75 * born;
    p.xyz += 0.02 * (1.0 - face) * sin(uTime * 0.8 + aRand * 30.0);

    vec4 mv = modelViewMatrix * vec4(p.xyz, 1.0);
    gl_Position = projectionMatrix * mv;
    float far = -mv.z;
    float s = mix(0.55 + aRand.z * aRand.z * 1.1, aFace.y < -0.2 ? 1.0 : 0.68, face);
    // Depth of field: points off the focal distance grow and thin out
    float soft = min(3.2, uBlur * abs(far - uSharp) / max(far, 0.6));
    gl_PointSize = clamp(uSize * s * (1.0 + soft) / far, 1.0, uMaxSize);
    vColor = col;
    vSoft = clamp(soft, 0.0, 1.0);
    vAlpha = p.w * uDim * smoothstep(0.3, 2.2, far) / (1.0 + soft * soft * 1.6 + soft)
      * mix(1.0, 0.5, smoothstep(16.0, 34.0, far) * uFocus);
  }
`;

const fragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha, vSoft;
  void main() {
    float r = length(gl_PointCoord - 0.5) * 2.0;
    if (r > 1.0) discard;
    float core = smoothstep(0.55, 0.2, r);
    float halo = pow(1.0 - r, 2.5) * 0.45;
    float shape = mix(core + halo, smoothstep(1.0, 0.75, r) * 0.8, vSoft);
    gl_FragColor = vec4(vColor * shape + vec3(core * 0.12 * (1.0 - vSoft)), shape * vAlpha);
  }
`;

const featuredNodes = ["study-buddy", "cleatbook", "job-tracker"].map(
  (id) => new Vector3(...nodeById[id].at),
);
export const SPINE = new Vector3(0, -26, 0);
export const FACE = new Vector3(14, -14, 0);

const Particles = ({ count, frame, still }) => {
  const material = useRef();
  const height = useThree((s) => s.size.height);
  const data = useMemo(() => buildParticles(count), [count]);
  const geometry = useRef();

  useEffect(() => {
    const image = new Image();
    image.onload = () => {
      fillFace(data, image);
      if (!geometry.current) return;
      geometry.current.attributes.aFace.needsUpdate = true;
      geometry.current.attributes.aFaceColor.needsUpdate = true;
    };
    image.src = "/portrait.webp";
    return () => (image.onload = null);
  }, [data]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 }, uIntro: { value: 0 }, uMix: { value: 0 }, uSize: { value: 1 },
      uBrainYaw: { value: 0 }, uYaw: { value: 0 }, uPitch: { value: 0 }, uDim: { value: 1 }, uFocus: { value: 0 }, uPicked: { value: 0 }, uPick: { value: new Vector3() },
      uFrom: { value: 0 }, uTo: { value: 0 },
      uNodes: { value: featuredNodes }, uSpine: { value: SPINE }, uFace: { value: FACE }, uLook: { value: new Vector2() },
      uSharp: { value: 10 }, uBlur: { value: 0 }, uMaxSize: { value: 40 },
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
    u.uBrainYaw.value = 0.12 - 0.55 * Math.max(0, 1 - f.stage) + Math.sin(f.time * 0.16) * 0.42 + (f.stage * Math.PI * 2) / (sections.length - 1) + f.pointer[0] * 0.15;
    u.uYaw.value = f.yaw;
    u.uPitch.value = f.pitch;
    u.uDim.value = f.dim;
    u.uFocus.value = f.focus;
    u.uSharp.value = f.sharp;
    u.uBlur.value = f.blur;
    u.uLook.value.set(Math.sin(f.time * 0.35) * 0.2 + f.pointer[0] * 0.22, Math.sin(f.time * 0.27) * 0.05 + f.pointer[1] * 0.12);
    u.uMaxSize.value = 46 * gl.getPixelRatio();
    if (f.selected) u.uPick.value.set(...nodeById[f.selected].at);
    u.uPicked.value += ((f.selected ? 1 : 0) - u.uPicked.value) * (still ? 1 : 0.12);
    u.uSize.value = height * gl.getPixelRatio() * 0.05 * (count < 20000 ? 1.35 : 1);
  }, -1);

  return (
    <points frustumCulled={false}>
      <bufferGeometry ref={geometry}>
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

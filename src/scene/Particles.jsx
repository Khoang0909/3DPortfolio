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
      return vec4(p * 3.0, 0.05 + 0.95 * facing + fire * 0.9);
    }
    if (f == 1 || stay) {
      col = aNodeColor;
      vec3 p = rotX(uPitch) * rotY(uYaw) * aGraph;
      float others = mix(1.0, 0.3, uPicked * smoothstep(0.9, 1.3, distance(aGraph, uPick)));
      return vec4(p, stay ? 0.55 : others);
    }
    if (f == 2) {
      // Sound rolls away from you, loudest along the middle
      float x = aVoice.x, z = aVoice.z, s = aVoice.y;
      float env = exp(-x * x * 0.085);
      float t = uTime * 1.5 + s * 11.0;
      float say = 0.55 + 0.45 * sin(uTime * 0.7 + s * 6.0);
      float y = env * say * (sin(x * 1.9 + t) * 0.7 + sin(x * 3.7 - t * 1.3) * 0.42 + sin(x * 7.1 + t * 0.6) * 0.16);
      y = abs(y) * 1.7;
      col = mix(spectrum(0.56 + 0.4 * s), vec3(1.0), 0.6 * smoothstep(0.7, 1.7, y));
      return vec4(vec3(x, y - 1.4, z) + uNodes[0], (0.6 + 0.9 * smoothstep(0.05, 1.3, y)) * (1.0 - 0.5 * s));
    }
    if (f == 3) {
      vec3 p = aMarket;
      float bar = floor((abs(p.x) - 0.66) / 0.68);
      float row = floor((3.95 - p.z) / 1.9);
      p.y = (p.y + 1.4) * (0.9 + 0.13 * sin(uTime * 1.1 + bar * 2.1 + row * 0.9 + sign(p.x) * 1.7)) - 1.4;
      float up = clamp((p.y + 1.4) / 3.0, 0.0, 1.0);
      col = p.x < 0.0 ? mix(vec3(0.08, 0.58, 0.36), vec3(0.62, 1.0, 0.74), up)
                      : mix(vec3(0.8, 0.16, 0.24), vec3(1.0, 0.7, 0.45), up);
      // A trade runs down the aisle now and then
      float hit = exp(-pow(p.z - 5.0 + fract(uTime * 0.16) * 24.0, 2.0) * 0.7) * smoothstep(2.4, 0.7, abs(p.x));
      return vec4(p + uNodes[1], 0.75 + 0.45 * up + hit);
    }
    if (f == 4) {
      vec3 p = aLanes;
      float lane = floor((p.x + 5.0) / 2.5 - 0.02);
      p.y += 0.09 * sin(uTime * 0.8 + lane * 1.4 + floor(p.z * 0.4) * 1.9);
      col = lane < 0.5 ? vec3(1.0, 0.63, 0.14) : lane < 1.5 ? vec3(1.0, 0.87, 0.3) : lane < 2.5 ? vec3(0.28, 0.9, 0.52) : vec3(1.0, 0.36, 0.36);
      return vec4(p + uNodes[2], 0.55);
    }
    if (f == 6) {
      vec3 p = rotX(uLook.y) * rotY(uLook.x) * aFace;
      float light = dot(aFaceColor, vec3(0.3, 0.59, 0.11));
      // The photo's own light, tinted by the same spectrum as the brain
      vec3 tint = spectrum(0.5 + aFace.x * 0.17 - aFace.y * 0.03);
      float sweep = exp(-pow(aFace.y - 3.4 + fract(uTime * 0.11) * 8.0, 2.0) * 9.0);
      col = mix(tint, aFaceColor / max(light, 0.08), 0.22) + sweep * 0.2;
      return vec4(p + uFace, light < 0.001 ? 0.0 : 0.1 + 1.9 * pow(light, 1.5) + sweep * 0.1);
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

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { AdditiveBlending, BackSide, Mesh, OrthographicCamera, PlaneGeometry, ShaderMaterial, WebGLRenderTarget } from "three";

// The sky: clouds of gas along a Milky Way band, stars that twinkle, and one
// spiral galaxy. The clouds are painted into a picture once at load, because
// drawing them fresh every frame would be slow.

const clouds = /* glsl */ `
  varying vec2 vUv;
  float hash(vec3 p) { p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float noise(vec3 x) {
    vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float fbm(vec3 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 6; i++) { s += a * noise(p); p = p * 2.03 + 7.1; a *= 0.5; } return s; }
  void main() {
    float lon = (vUv.x - 0.5) * 6.28318, lat = (vUv.y - 0.5) * 3.14159;
    vec3 d = vec3(sin(lon) * cos(lat), sin(lat), -cos(lon) * cos(lat));
    vec3 q = d * 2.4 + vec3(3.0, 1.0, 5.0);
    float warp = fbm(q);
    float gas = fbm(q * 1.4 + warp * 2.2);
    float dust = fbm(q * 2.6 - warp * 1.7 + 9.0);
    // The band leans across the sky
    float off = dot(d, normalize(vec3(0.5, 0.82, 0.16))) + (warp - 0.5) * 0.35;
    float band = exp(-off * off * 11.0);
    float lit = smoothstep(0.36, 0.78, gas) * (0.22 + 0.95 * band);
    lit *= 1.0 - 0.75 * smoothstep(0.46, 0.66, dust) * band;
    vec3 violet = vec3(0.36, 0.14, 0.72), blue = vec3(0.06, 0.3, 0.72), rose = vec3(0.8, 0.2, 0.46), gold = vec3(1.0, 0.72, 0.44);
    vec3 col = mix(blue, violet, smoothstep(0.35, 0.62, warp));
    col = mix(col, rose, smoothstep(0.52, 0.72, fbm(q * 1.1 + 20.0)) * 0.8);
    col = mix(col, gold, pow(band, 3.0) * smoothstep(0.5, 0.75, gas) * 0.5);
    gl_FragColor = vec4(col * lit * 0.62, 1.0);
  }
`;
const flat = /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

const skyFragment = /* glsl */ `
  uniform sampler2D uSky; uniform float uGlow; varying vec3 vDir;
  void main() {
    vec3 d = normalize(vDir);
    // Read the neighbouring pixels' step so the picture's seam never shows
    vec2 uv = vec2(atan(d.x, -d.z) / 6.28318 + 0.5, asin(clamp(d.y, -1.0, 1.0)) / 3.14159 + 0.5);
    float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    gl_FragColor = vec4(texture2D(uSky, uv).rgb * uGlow + grain / 160.0, 1.0);
  }
`;
const skyVertex = /* glsl */ `varying vec3 vDir; void main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

const starVertex = /* glsl */ `
  attribute vec4 aStar; // color, size
  attribute float aPhase;
  uniform float uTime, uScale, uGlow;
  varying vec4 vColor;
  void main() {
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    float twinkle = 0.72 + 0.28 * sin(uTime * (0.6 + fract(aPhase * 7.3) * 2.2) + aPhase * 6.28318);
    gl_PointSize = max(1.0, aStar.w * uScale);
    vColor = vec4(aStar.rgb, twinkle * uGlow);
  }
`;
const starFragment = /* glsl */ `
  varying vec4 vColor;
  void main() {
    float r = length(gl_PointCoord - 0.5) * 2.0;
    if (r > 1.0) discard;
    gl_FragColor = vec4(vColor.rgb, vColor.a * (smoothstep(0.5, 0.0, r) + 0.3 * (1.0 - r)));
  }
`;

const tones = [[0.72, 0.82, 1], [1, 1, 1], [1, 0.86, 0.7], [0.62, 0.72, 1], [1, 0.72, 0.62]];

const makeStars = (count) => {
  const position = new Float32Array(count * 3);
  const star = new Float32Array(count * 4);
  const phase = new Float32Array(count);
  const n = [0.51, 0.84, 0.16];
  for (let i = 0; i < count; i++) {
    let v;
    do {
      const y = Math.random() * 2 - 1;
      const a = Math.random() * Math.PI * 2;
      const s = Math.sqrt(1 - y * y);
      v = [s * Math.cos(a), y, s * Math.sin(a)];
    } while (Math.random() > 0.25 + Math.exp(-((v[0] * n[0] + v[1] * n[1] + v[2] * n[2]) ** 2) * 14));
    position.set(v.map((x) => x * 95), i * 3);
    const big = Math.random() ** 9;
    star.set([...tones[Math.floor(Math.random() * tones.length)], 1.7 + big * 7], i * 4);
    phase[i] = Math.random();
  }
  return { position, star, phase };
};

// Two main arms wound around a warm core, seen at an angle
const makeSpiral = (count) => {
  const position = new Float32Array(count * 3);
  const star = new Float32Array(count * 4);
  const phase = new Float32Array(count);
  const bell = () => (Math.random() + Math.random() + Math.random()) / 1.5 - 1;
  for (let i = 0; i < count; i++) {
    const core = Math.random() < 0.24;
    const r = core ? Math.abs(bell()) * 0.22 : 0.08 + Math.random() ** 0.8 * 0.92;
    const arm = Math.floor(Math.random() * 2) * Math.PI;
    const a = core ? Math.random() * Math.PI * 2 : arm + Math.log(r + 0.09) * 2.7 + bell() * (0.55 + 0.25 * r);
    position.set([Math.cos(a) * r, bell() * (core ? 0.09 : 0.022), Math.sin(a) * r], i * 3);
    const warm = Math.max(0, 1 - r * 2.6);
    const pink = Math.random() < 0.09 && !core;
    star.set(pink ? [1, 0.35, 0.6, 2.4] : [0.45 + 0.55 * warm, 0.6 + 0.24 * warm, 1 - 0.38 * warm, 1.3 + Math.random() * 1.5], i * 4);
    phase[i] = Math.random();
  }
  return { position, star, phase };
};

const Stars = ({ data, uniforms }) => (
  <points frustumCulled={false} renderOrder={-1}>
    <bufferGeometry>
      <bufferAttribute attach="attributes-position" args={[data.position, 3]} />
      <bufferAttribute attach="attributes-aStar" args={[data.star, 4]} />
      <bufferAttribute attach="attributes-aPhase" args={[data.phase, 1]} />
    </bufferGeometry>
    <shaderMaterial uniforms={uniforms} vertexShader={starVertex} fragmentShader={starFragment} transparent depthWrite={false} blending={AdditiveBlending} />
  </points>
);

const Galaxy = ({ frame, small }) => {
  const gl = useThree((s) => s.gl);
  const tall = useThree((s) => s.size.width <= s.size.height);
  const group = useRef();
  const disc = useRef();
  const stars = useMemo(() => makeStars(small ? 2600 : 6500), [small]);
  const spiral = useMemo(() => makeSpiral(small ? 5000 : 14000), [small]);
  const uniforms = useMemo(
    () => ({ uSky: { value: null }, uGlow: { value: 1 }, uTime: { value: 0 }, uScale: { value: 1 } }),
    [],
  );
  const faint = useMemo(() => ({ ...uniforms, uGlow: { value: 1 } }), [uniforms]);

  useEffect(() => {
    const target = new WebGLRenderTarget(small ? 1024 : 2048, small ? 512 : 1024);
    const quad = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ vertexShader: flat, fragmentShader: clouds, depthTest: false }));
    const camera = new OrthographicCamera(-1, 1, 1, -1, -1, 1);
    gl.setRenderTarget(target);
    gl.render(quad, camera);
    gl.setRenderTarget(null);
    quad.geometry.dispose();
    quad.material.dispose();
    uniforms.uSky.value = target.texture;
    return () => target.dispose();
  }, [gl, small, uniforms]);

  useFrame(({ camera }) => {
    const f = frame.current;
    // Nearly infinitely far: the sky follows the camera, a little behind it
    group.current.position.copy(camera.position).multiplyScalar(0.8);
    group.current.rotation.set(0, f.time * 0.004, f.time * 0.0025);
    disc.current.rotation.y = f.time * 0.035;
    uniforms.uTime.value = f.time;
    uniforms.uScale.value = gl.getPixelRatio();
    // Quieter while there is text to read
    uniforms.uGlow.value = (1 - 0.3 * f.focus - 0.4 * Math.max(0, 1 - Math.abs(f.stage - 7))) * (0.55 + 0.45 * f.dim);
    faint.uGlow.value = uniforms.uGlow.value * 1.15;
  });

  return (
    <group ref={group}>
      <mesh renderOrder={-2} frustumCulled={false}>
        <sphereGeometry args={[110, 32, 20]} />
        <shaderMaterial uniforms={uniforms} vertexShader={skyVertex} fragmentShader={skyFragment} side={BackSide} depthWrite={false} />
      </mesh>
      <Stars data={stars} uniforms={uniforms} />
      <group position={tall ? [7, 17, -74] : [-40, 23, -74]} rotation={[0.82, 0, -0.38]} scale={tall ? 10 : 25}>
        <group ref={disc}>
          <Stars data={spiral} uniforms={faint} />
        </group>
      </group>
    </group>
  );
};

export default Galaxy;

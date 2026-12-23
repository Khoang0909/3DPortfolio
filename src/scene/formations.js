import { Color, Vector3 } from "three";
import { ImprovedNoise } from "three/examples/jsm/math/ImprovedNoise.js";
import { edges, nodeById, nodes } from "../content";

// Every particle carries one position per shape. The vertex shader blends
// between two shapes at a time, so nothing here runs after load.

function mulberry(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function onSphere(rand, out) {
  const u = rand() * 2 - 1;
  const p = rand() * Math.PI * 2;
  const s = Math.sqrt(1 - u * u);
  return out.set(s * Math.cos(p), u, s * Math.sin(p));
}

// The brain is made from noise, not a model: x runs front to back, y up, z
// across the two hemispheres. Points are rejected inside the grooves, which is
// what makes the folds readable.
function brainPoint(rand, noise, d, out) {
  const pick = rand();
  if (pick < 0.07) {
    const t = rand();
    const a = rand() * Math.PI * 2;
    const r = 0.17 - 0.07 * t;
    return out.set(0.3 + 0.22 * t + Math.cos(a) * r, -0.5 - 1.0 * t, Math.sin(a) * r);
  }
  if (pick < 0.2) {
    do onSphere(rand, d);
    while (rand() > 0.12 + 0.88 * Math.pow(Math.abs(Math.sin(d.y * 11 + d.x * 1.5)), 1.5));
    return out.set(0.8 + d.x * 0.48, -0.63 + d.y * 0.3, d.z * 0.62);
  }
  for (;;) {
    onSphere(rand, d);
    const side = d.z < 0 ? -1 : 1;
    const fissure = Math.exp(-((d.z / 0.1) ** 2)) * smooth(-0.1, 0.5, d.y);
    const wx = noise.noise(d.x * 2.1 + 7, d.y * 2.1, d.z * 2.1 + side * 5);
    const wy = noise.noise(d.x * 2.1, d.y * 2.1 + 13, d.z * 2.1 + side * 5);
    const n = noise.noise(d.x * 4.2 + wx * 1.5, d.y * 4.2 + wy * 1.5, d.z * 4.2 + side * 11);
    // The long groove above the temporal lobe
    const lateral = Math.exp(-(((d.y + 0.16 - d.x * 0.28) / 0.05) ** 2)) * smooth(0.35, 0.6, Math.abs(d.z)) * smooth(0.55, 0.2, d.x);
    const ridge = smooth(0.02, 0.17, Math.abs(n)) * (1 - fissure) * (1 - 0.9 * lateral);
    // Points crowd along the lip of each groove, which draws the folds
    const lip = Math.exp(-(((Math.abs(n) - 0.1) / 0.032) ** 2)) * (1 - fissure) * (1 - lateral);
    if (rand() > 0.015 + 0.09 * ridge + 0.895 * lip) continue;
    const r = 0.92 + 0.08 * ridge - 0.22 * fissure;
    let y = d.y * (d.y < 0 ? 0.66 : 0.94) * (1 - 0.14 * Math.max(0, -d.x));
    y -= 0.2 * smooth(0.35, 0.8, Math.abs(d.z)) * smooth(0.0, -0.5, d.y) * Math.exp(-(((d.x + 0.2) / 0.5) ** 2));
    return out.set(d.x * 1.32 * r, y * r + 0.08, d.z * 0.98 * r + side * 0.03);
  }
}

const RIDGES = 46;

// A point on a box standing on the floor, mostly along its edges
function boxEdge(rand, out, w, h, l) {
  const v = [rand() < 0.5 ? -1 : 1, rand() < 0.5 ? 0 : 1, rand() < 0.5 ? -1 : 1];
  const total = 2 * w + h + 2 * l;
  const r = rand() * total;
  if (rand() < 0.16) return out.set((rand() * 2 - 1) * w, h, (rand() * 2 - 1) * l);
  if (r < h) v[1] = rand();
  else if (r < h + 2 * w) v[0] = rand() * 2 - 1;
  else v[2] = rand() * 2 - 1;
  return out.set(v[0] * w, v[1] * h, v[2] * l);
}

const nodeSize = { project: 0.62, role: 0.36, skill: 0.24 };
const nodeWeight = { project: 9, role: 3, skill: 1.6 };

export function buildParticles(count) {
  const rand = mulberry(909);
  const noise = new ImprovedNoise();
  const d = new Vector3();
  const p = new Vector3();
  const c = new Color();
  const make = () => new Float32Array(count * 3);
  const out = {
    position: make(),
    aBrain: make(),
    aGraph: make(),
    aVoice: make(),
    aMarket: make(),
    aLanes: make(),
    aFace: make(),
    aFaceColor: make(),
    aSpine: make(),
    aNodeColor: make(),
    aRand: make(),
  };
  const put = (arr, i, x, y, z) => {
    arr[i * 3] = x;
    arr[i * 3 + 1] = y;
    arr[i * 3 + 2] = z;
  };

  const wheel = nodes.flatMap((n) => Array(Math.round(nodeWeight[n.kind] * 5)).fill(n));

  // Order book: how many contracts wait at each price, moving out from the middle
  const depth = [0.7, 1.1, 0.95, 1.6, 1.9, 2.4, 2.2, 3.1];
  const barArea = depth.reduce((a, b) => a + b + 0.6, 0);

  // Lanes: how many applications sit in each status
  const cards = [6, 4, 2, 3].flatMap((n, col) => Array.from({ length: n }, (_, at) => [col, at]));

  for (let i = 0; i < count; i++) {
    onSphere(rand, d).multiplyScalar(7 + rand() * 16);
    put(out.position, i, d.x, d.y, d.z);

    brainPoint(rand, noise, d, p);
    put(out.aBrain, i, p.x, p.y, p.z);

    if (rand() < 0.62) {
      const n = wheel[Math.floor(rand() * wheel.length)];
      const r = nodeSize[n.kind] * (rand() < 0.75 ? 1 : 1 + rand() * 0.9);
      onSphere(rand, d).multiplyScalar(r);
      put(out.aGraph, i, n.at[0] + d.x, n.at[1] + d.y, n.at[2] + d.z);
      c.set(n.color ?? "#dfe6ff");
    } else {
      const [a, b] = edges[Math.floor(rand() * edges.length)];
      const A = nodeById[a];
      const B = nodeById[b];
      const t = rand();
      const j = 0.07;
      put(
        out.aGraph, i,
        A.at[0] + (B.at[0] - A.at[0]) * t + (rand() - 0.5) * j,
        A.at[1] + (B.at[1] - A.at[1]) * t + (rand() - 0.5) * j,
        A.at[2] + (B.at[2] - A.at[2]) * t + (rand() - 0.5) * j,
      );
      c.set(A.color).multiplyScalar(0.6);
    }
    put(out.aNodeColor, i, c.r, c.g, c.b);

    // Voice: ridgelines running away from you. The shader works out the height.
    const ridge = Math.floor(rand() * RIDGES) / (RIDGES - 1);
    put(out.aVoice, i, (rand() * 2 - 1) * 9, ridge, 4 - ridge * 20);

    // Market: an order book you stand inside. Bids wall the left, asks the
    // right, and each row further back is a moment earlier.
    const row = Math.floor(rand() * 9);
    let pick = rand() * barArea;
    let k = 0;
    while (pick > depth[k] + 0.6) pick -= depth[k++] + 0.6;
    const sideX = rand() < 0.5 ? -1 : 1;
    const h = depth[k] * (0.72 + 0.4 * Math.abs(Math.sin(k * 2.3 + row * 1.1 + sideX)));
    boxEdge(rand, p, 0.24, h, 0.4);
    put(out.aMarket, i, sideX * (1.0 + k * 0.68) + p.x, p.y - 1.4, 3 - row * 1.9 + p.z);

    // Lanes: cards standing in four columns, one behind another
    const [col, at] = cards[Math.floor(rand() * cards.length)];
    let x = rand() * 2 - 1;
    let y = rand() * 2 - 1;
    const kind = rand();
    if (kind < 0.55) {
      if (rand() < 0.64) y = Math.sign(y);
      else x = Math.sign(x);
    } else if (kind < 0.85) {
      y = [0.45, 0, -0.4][Math.floor(rand() * 3)];
      x = -0.78 + rand() * (y > 0.4 ? 1.35 : y === 0 ? 0.95 : 0.6);
    }
    put(
      out.aLanes, i,
      (col - 1.5) * 2.5 + x * 0.98 + at * 0.1,
      (at % 2) * 0.35 + y * 0.56 - 0.2,
      3.2 - at * 2.5 - col * 0.7 + (rand() - 0.5) * 0.05,
    );

    // The portrait arrives with the photo. Until then its points wait in a cloud.
    onSphere(rand, d).multiplyScalar(2.6);
    put(out.aFace, i, d.x, d.y, d.z);

    // Brainstem and spine for the timeline
    const t = rand();
    const strandS = Math.floor(rand() * 3);
    const turn = t * 26 + (strandS * Math.PI * 2) / 3;
    const loose = rand() < 0.25 ? 1 + rand() * 2.2 : 1;
    const rs = (0.34 + 0.1 * Math.sin(t * 40)) * loose;
    put(out.aSpine, i, Math.cos(turn) * rs + Math.sin(t * 5) * 0.35, 7.5 - t * 15, Math.sin(turn) * rs);

    put(out.aRand, i, rand(), rand(), rand());
  }
  return out;
}

// The portrait: public/portrait.webp holds the photo on the left and its depth
// on the right. Points sit on an even grid, like a printed photo, so the
// picture reads clearly, and the depth pushes them forward. The face gets a
// finer grid than the shirt.
export function fillFace(data, image) {
  const size = image.height;
  const canvas = document.createElement("canvas");
  canvas.width = size * 2;
  canvas.height = size;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(image, 0, 0);
  const px = ctx.getImageData(0, 0, size * 2, size).data;
  const rand = mulberry(41);
  const count = data.aFace.length / 3;
  const cells = (step) => {
    const out = [];
    for (let v = step / 2; v < 0.82; ) {
      const fine = v < 0.43;
      const pitch = fine ? step : step * 1.75;
      for (let u = pitch / 2; u < 1; u += pitch) {
        const at = (Math.floor(v * size) * size * 2 + Math.floor(u * size)) * 4;
        if (px[at + size * 4] > 14) out.push([u, v, at]);
      }
      v += pitch;
    }
    return out;
  };
  // Shrink the grid until it uses nearly every point
  let step = 0.012;
  let grid = cells(step);
  for (let next = grid; next.length <= count; next = cells(step)) {
    grid = next;
    step *= 0.985;
  }
  for (let i = grid.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [grid[i], grid[j]] = [grid[j], grid[i]];
  }
  for (let i = 0; i < count; i++) {
    const cell = grid[i];
    if (!cell) {
      data.aFaceColor.set([0, 0, 0], i * 3);
      continue;
    }
    const [u, v, at] = cell;
    data.aFace.set([(u - 0.54) * 6.6, (0.4 - v) * 6.6, (px[at + size * 4] / 255 - 0.45) * 1.8], i * 3);
    data.aFaceColor.set([px[at] / 255, px[at + 1] / 255, px[at + 2] / 255], i * 3);
  }
}

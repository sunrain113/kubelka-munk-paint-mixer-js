// Zero-dependency 10-band Kubelka-Munk subtractive paint mixer,
// CIEDE2000 perceptual scorer, and seeded reverse Hex-to-paint solver.
// Extracted from Color Matching Game (https://colormatchinggame.io/paint-mixing-game).

const RAW_X = [0.0435 * 0.915, 0.3483 * 1.049, 0.1954 * 1.149, 0.0049 * 1.094, 0.1655 * 1.077, 0.5945 * 1.000, 1.0263 * 0.887, 0.8544 * 0.877, 0.2835 * 0.800, 0.0468 * 0.783];
const RAW_Y = [0.0012 * 0.915, 0.0230 * 1.049, 0.0910 * 1.149, 0.3230 * 1.094, 0.8620 * 1.077, 0.9950 * 1.000, 0.7570 * 0.887, 0.3810 * 0.877, 0.1070 * 0.800, 0.0170 * 0.783];
const RAW_Z = [0.2074 * 0.915, 1.7471 * 1.049, 1.2876 * 1.149, 0.2720 * 1.094, 0.0422 * 1.077, 0.0039 * 1.000, 0.0011 * 0.887, 0.0002 * 0.877, 0.0000 * 0.800, 0.0000 * 0.783];

const sumArr = (a) => a.reduce((s, v) => s + v, 0);

/** D65-normalized 10-band CIE color-matching weights (X). */
export const WX = RAW_X.map((v) => v * (0.95047 / sumArr(RAW_X)));
/** D65-normalized 10-band CIE color-matching weights (Y). */
export const WY = RAW_Y.map((v) => v * (1.00000 / sumArr(RAW_Y)));
/** D65-normalized 10-band CIE color-matching weights (Z). */
export const WZ = RAW_Z.map((v) => v * (1.08883 / sumArr(RAW_Z)));

/** Six studio pigments with 10-band reflectance spectra and scattering weights. */
export const PIGMENTS = [
  { name: 'Cadmium Red', short: 'Red', code: 'R', hex: '#ee4016', sWeight: 1.0, R: [0.036, 0.028, 0.026, 0.026, 0.036, 0.085, 0.40, 0.84, 0.91, 0.91] },
  { name: 'Cadmium Yellow', short: 'Yellow', code: 'Y', hex: '#ffeb00', sWeight: 0.95, R: [0.032, 0.028, 0.048, 0.22, 0.88, 0.93, 0.94, 0.94, 0.94, 0.94] },
  { name: 'Cobalt Blue', short: 'Blue', code: 'B', hex: '#0082db', sWeight: 0.88, R: [0.16, 0.56, 0.82, 0.60, 0.26, 0.060, 0.028, 0.024, 0.028, 0.046] },
  { name: 'Magenta', short: 'Magenta', code: 'M', hex: '#dc009e', sWeight: 1.48, R: [0.56, 0.42, 0.20, 0.046, 0.028, 0.040, 0.22, 0.74, 0.87, 0.88] },
  { name: 'Titanium White', short: 'White', code: 'W', hex: '#fafbf9', sWeight: 5.5, R: [0.91, 0.95, 0.96, 0.96, 0.96, 0.96, 0.96, 0.96, 0.96, 0.95] },
  { name: 'Ivory Black', short: 'Black', code: 'Bk', hex: '#242424', sWeight: 0.26, R: [0.018, 0.018, 0.018, 0.018, 0.018, 0.018, 0.018, 0.018, 0.018, 0.018] },
];

const P_K = PIGMENTS.map((p) => p.R.map((r) => {
  const c = Math.max(0.008, Math.min(0.995, r));
  return p.sWeight * (((1 - c) * (1 - c)) / (2 * c));
}));
const P_S = PIGMENTS.map((p) => p.sWeight);

/** 40 studio paint recipes grouped by color family. */
export const PRESETS = {
  greens: [
    ['Clover Green', [0, 2, 2, 0, 0, 0]],
    ['Meadow Leaf', [0, 5, 1, 0, 0, 0]],
    ['Sage Leaf', [0, 2, 2, 0, 3, 1]],
    ['Olive Grove', [1, 3, 1, 0, 0, 0]],
    ['Deep Forest', [0, 2, 2, 0, 0, 2]],
    ['Matcha Green', [0, 4, 1, 0, 2, 1]],
    ['Seafoam', [0, 1, 2, 0, 2, 0]],
    ['Celadon Glaze', [0, 2, 1, 0, 6, 1]],
  ],
  purples: [
    ['Royal Violet', [0, 0, 2, 2, 0, 0]],
    ['Wisteria', [0, 0, 2, 2, 4, 0]],
    ['Grape Plum', [0, 0, 1, 3, 0, 0]],
    ['Lavender Silk', [0, 0, 2, 1, 3, 0]],
    ['Amethyst', [0, 0, 3, 2, 2, 0]],
    ['Dusty Rose', [1, 0, 0, 2, 3, 2]],
    ['Dusk Plum', [0, 0, 2, 2, 2, 3]],
    ['Fig Jam', [2, 0, 1, 3, 1, 2]],
  ],
  browns: [
    ['Warm Brown', [2, 2, 1, 0, 0, 0]],
    ['Terracotta', [2, 1, 0, 0, 1, 1]],
    ['Burnt Sienna', [3, 2, 0, 0, 0, 2]],
    ['Raw Ochre', [1, 4, 0, 0, 1, 2]],
    ['Espresso', [2, 1, 1, 0, 0, 3]],
    ['Cinnamon', [3, 2, 1, 0, 2, 0]],
    ['Sandstone', [1, 2, 0, 0, 4, 2]],
    ['Caramel', [3, 4, 0, 0, 2, 2]],
  ],
  pastels: [
    ['Peach Cream', [1, 1, 0, 0, 2, 0]],
    ['Buttercream', [0, 1, 0, 0, 3, 0]],
    ['Mint Mist', [0, 2, 1, 0, 3, 0]],
    ['Lilac Cloud', [0, 0, 1, 1, 5, 0]],
    ['Petal Pink', [0, 0, 0, 1, 5, 0]],
    ['Sky Wash', [0, 0, 1, 0, 3, 0]],
    ['Apricot Tint', [1, 3, 0, 0, 2, 0]],
    ['Rose Quartz', [0, 0, 0, 1, 9, 0]],
  ],
  blues: [
    ['Azure Pool', [0, 0, 1, 0, 1, 0]],
    ['Teal Lagoon', [0, 1, 4, 0, 1, 0]],
    ['Slate Blue', [0, 0, 2, 0, 2, 2]],
    ['Denim Wash', [0, 0, 3, 0, 4, 2]],
    ['Midnight Navy', [0, 0, 2, 0, 0, 3]],
    ['Dove Grey', [0, 0, 0, 0, 3, 1]],
    ['Warm Greige', [1, 2, 1, 0, 9, 3]],
    ['Charcoal Ink', [0, 0, 0, 0, 1, 5]],
  ],
};

/** Full reference swatch list used for nearest-swatch detection and solver seeding. */
export const ALL_REFS = Object.values(PRESETS).flat().concat([
  ['Tangerine', [2, 2, 0, 0, 0, 0]],
  ['Marigold', [1, 4, 0, 0, 0, 0]],
  ['Vermilion', [4, 1, 0, 0, 0, 0]],
  ['Strawberry', [2, 0, 0, 2, 0, 0]],
  ['Crimson Rose', [4, 0, 0, 1, 0, 0]],
  ['Salmon Glow', [1, 0, 0, 0, 1, 0]],
  ['Brick Red', [3, 0, 0, 0, 0, 1]],
  ['Burgundy Wine', [0, 0, 0, 3, 0, 2]],
  ['Periwinkle', [0, 0, 3, 1, 5, 0]],
  ['Indigo Ink', [0, 0, 4, 1, 0, 0]],
  ['Mustard Seed', [1, 5, 1, 0, 1, 0]],
  ['Walnut Bark', [3, 2, 1, 0, 0, 1]],
  ['Cadmium Red', [1, 0, 0, 0, 0, 0]],
  ['Cadmium Yellow', [0, 1, 0, 0, 0, 0]],
  ['Cobalt Blue', [0, 0, 1, 0, 0, 0]],
  ['Quin. Magenta', [0, 0, 0, 1, 0, 0]],
  ['Titanium White', [0, 0, 0, 0, 1, 0]],
  ['Ivory Black', [0, 0, 0, 0, 0, 1]],
]);

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const linToSrgb = (c) => {
  const v = clamp01(c);
  return v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
};
const srgbToLin = (c) => {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
};

/**
 * Mix six pigment drop counts `[R, Y, B, M, W, Bk]` using 10-band Kubelka-Munk reflectance.
 * @param {number[]} counts
 * @returns {[number, number, number]} sRGB tuple `[0..255, 0..255, 0..255]`
 */
export function mixPigments(counts) {
  let totalS = 0;
  for (let i = 0; i < 6; i++) totalS += Math.max(0, counts[i] || 0) * P_S[i];
  if (totalS <= 1e-9) return [246, 246, 242];
  let X = 0;
  let Y = 0;
  let Z = 0;
  for (let b = 0; b < 10; b++) {
    let kSum = 0;
    for (let i = 0; i < 6; i++) {
      const c = Math.max(0, counts[i] || 0);
      if (c > 0) kSum += c * P_K[i][b];
    }
    const ks = kSum / totalS;
    const R = 1 + ks - Math.sqrt(ks * ks + 2 * ks);
    X += R * WX[b];
    Y += R * WY[b];
    Z += R * WZ[b];
  }
  return [
    Math.round(linToSrgb(3.2406 * X - 1.5372 * Y - 0.4986 * Z) * 255),
    Math.round(linToSrgb(-0.9689 * X + 1.8758 * Y + 0.0415 * Z) * 255),
    Math.round(linToSrgb(0.0557 * X - 0.2040 * Y + 1.0570 * Z) * 255),
  ];
}

/**
 * Convert `[r, g, b]` tuple to lowercase `#rrggbb`.
 * @param {number[]} rgb
 * @returns {string}
 */
export function rgbToHex(rgb) {
  return '#' + rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
}

/**
 * Normalize a 3-digit or 6-digit hex color string to lowercase `#rrggbb`, or return `null`.
 * @param {string} str
 * @returns {string|null}
 */
export function parseHex(str) {
  let s = String(str || '').trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(s)) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
  if (!/^[0-9a-fA-F]{6}$/.test(s)) return null;
  return '#' + s.toLowerCase();
}

/**
 * Convert a hex color string to `[r, g, b]`. Throws on invalid hex.
 * @param {string} hex
 * @returns {[number, number, number]}
 */
export function hexToRgb(hex) {
  const norm = parseHex(hex);
  if (!norm) throw new Error(`Invalid hex color: ${hex}`);
  return [
    parseInt(norm.slice(1, 3), 16),
    parseInt(norm.slice(3, 5), 16),
    parseInt(norm.slice(5, 7), 16),
  ];
}

/**
 * Convert sRGB `[r, g, b]` (`0..255`) to CIELAB `[L*, a*, b*]` (D65).
 * @param {number[]} rgb
 * @returns {[number, number, number]}
 */
export function rgbToLab(rgb) {
  const r = srgbToLin(rgb[0]);
  const g = srgbToLin(rgb[1]);
  const b = srgbToLin(rgb[2]);
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const x = f((0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047);
  const y = f((0.2126729 * r + 0.7151522 * g + 0.0721750 * b) / 1.00000);
  const z = f((0.0193339 * r + 0.1191920 * g + 0.9503041 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

/**
 * Compute CIEDE2000 perceptual color difference (Delta-E00) between two CIELAB tuples.
 * @param {number[]} lab1
 * @param {number[]} lab2
 * @returns {number}
 */
export function deltaE2000(lab1, lab2) {
  const [L1, a1, b1] = lab1;
  const [L2, a2, b2] = lab2;
  const rad = Math.PI / 180;
  const deg = 180 / Math.PI;
  const C1 = Math.hypot(a1, b1);
  const C2 = Math.hypot(a2, b2);
  const Cbar = (C1 + C2) / 2;
  const Cbar7 = Math.pow(Cbar, 7);
  const G = 0.5 * (1 - Math.sqrt(Cbar7 / (Cbar7 + Math.pow(25, 7))));
  const a1p = (1 + G) * a1;
  const a2p = (1 + G) * a2;
  const C1p = Math.hypot(a1p, b1);
  const C2p = Math.hypot(a2p, b2);
  const hp = (ap, b) => (ap === 0 && b === 0 ? 0 : (Math.atan2(b, ap) * deg + 360) % 360);
  const h1p = hp(a1p, b1);
  const h2p = hp(a2p, b2);
  const dLp = L2 - L1;
  const dCp = C2p - C1p;
  let dhp = 0;
  if (C1p * C2p !== 0) {
    if (Math.abs(h2p - h1p) <= 180) dhp = h2p - h1p;
    else if (h2p - h1p > 180) dhp = h2p - h1p - 360;
    else dhp = h2p - h1p + 360;
  }
  const dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin((dhp / 2) * rad);
  const Lpbar = (L1 + L2) / 2;
  const Cpbar = (C1p + C2p) / 2;
  let hpbar = h1p + h2p;
  if (C1p * C2p !== 0) {
    if (Math.abs(h1p - h2p) <= 180) hpbar = (h1p + h2p) / 2;
    else if (h1p + h2p < 360) hpbar = (h1p + h2p + 360) / 2;
    else hpbar = (h1p + h2p - 360) / 2;
  }
  const T =
    1 -
    0.17 * Math.cos((hpbar - 30) * rad) +
    0.24 * Math.cos(2 * hpbar * rad) +
    0.32 * Math.cos((3 * hpbar + 6) * rad) -
    0.20 * Math.cos((4 * hpbar - 63) * rad);
  const dTheta = 30 * Math.exp(-Math.pow((hpbar - 275) / 25, 2));
  const Cpbar7 = Math.pow(Cpbar, 7);
  const RC = 2 * Math.sqrt(Cpbar7 / (Cpbar7 + Math.pow(25, 7)));
  const SL = 1 + (0.015 * Math.pow(Lpbar - 50, 2)) / Math.sqrt(20 + Math.pow(Lpbar - 50, 2));
  const SC = 1 + 0.045 * Cpbar;
  const SH = 1 + 0.015 * Cpbar * T;
  const RT = -Math.sin(2 * dTheta * rad) * RC;
  const tL = dLp / SL;
  const tC = dCp / SC;
  const tH = dHp / SH;
  return Math.sqrt(tL * tL + tC * tC + tH * tH + RT * tC * tH);
}

/**
 * Map a Delta-E00 value to the studio accuracy score (`0.0` to `100.0`).
 * `Accuracy (%) = 100 * exp(-(dE00 / 36)^1.25)`
 * @param {number} dE
 * @returns {number}
 */
export function accuracyFromDeltaE(dE) {
  if (dE <= 0.001) return 100;
  return Math.max(0, Math.min(100, Math.round(100 * Math.exp(-Math.pow(dE / 36, 1.25)) * 10) / 10));
}

const REF_LABS = ALL_REFS.map(([name, rec]) => ({ name, rec, lab: rgbToLab(mixPigments(rec)) }));

/**
 * Find the closest named studio swatch to a CIELAB color (or `{ r, g, b }` / sRGB triplet).
 * @param {number[]} lab
 * @returns {{ name: string, rec: number[], dE: number, pct: number }}
 */
export function findNearestSwatch(lab) {
  let best = REF_LABS[0];
  let minD = Infinity;
  for (let i = 0; i < REF_LABS.length; i++) {
    const d = deltaE2000(lab, REF_LABS[i].lab);
    if (d < minD) {
      minD = d;
      best = REF_LABS[i];
    }
  }
  return { name: best.name, rec: best.rec.slice(), dE: minD, pct: accuracyFromDeltaE(minD) };
}

function fmtDrop(v) {
  const r = Math.round(v * 1000) / 1000;
  return Math.abs(r - Math.round(r)) < 0.001 ? String(Math.round(r)) : String(Number(r.toFixed(3)));
}

/**
 * Format a 6-pigment recipe array as compact studio shorthand (e.g. `2Y + 2B`).
 * @param {number[]} counts
 * @returns {string}
 */
export function formatFormula(counts) {
  const codes = ['R', 'Y', 'B', 'M', 'W', 'Bk'];
  const out = [];
  for (let i = 0; i < 6; i++) {
    if (counts[i] > 0) out.push(fmtDrop(counts[i]) + codes[i]);
  }
  return out.join(' + ');
}

/**
 * Quantize a recipe to quarter-drop increments and halve evenly divisible ratios.
 * @param {number[]} rec
 * @returns {number[]}
 */
export function normalizeRecipe(rec) {
  let out = rec.map((v) => Math.max(0, Math.round(v * 4) / 4));
  if (out.reduce((s, v) => s + v, 0) <= 0) return [0, 0, 0, 0, 1, 0];
  while (out.every((v) => v === 0 || (v * 4) % 8 === 0) && out.reduce((s, v) => s + v, 0) >= 2) {
    out = out.map((v) => v / 2);
  }
  return out;
}

let solverSeeds = null;
function getSolverSeeds() {
  if (solverSeeds) return solverSeeds;
  const raw = ALL_REFS.map((r) => r[1]);
  const pairs = [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3]];
  for (let i = 0; i < 6; i++) {
    const v = [0, 0, 0, 0, 0, 0];
    v[i] = 2;
    raw.push(v);
  }
  for (let pi = 0; pi < pairs.length; pi++) {
    const [a, b] = pairs[pi];
    const ws = [[1, 1], [3, 1], [1, 3]];
    const mods = [[0, 0], [2, 0], [6, 0], [0, 2], [2, 2]];
    for (let wi = 0; wi < ws.length; wi++) {
      for (let mi = 0; mi < mods.length; mi++) {
        const v = [0, 0, 0, 0, mods[mi][0], mods[mi][1]];
        v[a] = ws[wi][0];
        v[b] = ws[wi][1];
        raw.push(v);
      }
    }
  }
  for (let i = 0; i < 4; i++) {
    const mods = [[1, 0], [4, 0], [0, 1], [0, 3], [3, 2]];
    for (let mi = 0; mi < mods.length; mi++) {
      const v = [0, 0, 0, 0, mods[mi][0], mods[mi][1]];
      v[i] = 2;
      raw.push(v);
    }
  }
  raw.push([0, 0, 0, 0, 1, 1], [0, 0, 0, 0, 4, 1], [0, 0, 0, 0, 1, 4]);
  solverSeeds = raw.map((rec) => ({ rec, lab: rgbToLab(mixPigments(rec)) }));
  return solverSeeds;
}

/**
 * Reverse-solve a target hex color into a 6-pigment Kubelka-Munk recipe
 * using seeded coordinate descent in CIELAB / CIEDE2000 space.
 * @param {string} hex
 * @returns {{ targetHex: string, rec: number[], formula: string, mixRgb: [number, number, number], mixHex: string, dE: number, acc: number }}
 */
export function solveHexToRecipe(hex) {
  const targetHex = parseHex(hex);
  if (!targetHex) throw new Error(`Invalid hex color: ${hex}`);
  const tgtLab = rgbToLab(hexToRgb(targetHex));
  const seeds = getSolverSeeds();
  const top = seeds
    .map((s) => ({ rec: s.rec, dE: deltaE2000(tgtLab, s.lab) }))
    .sort((a, b) => a.dE - b.dE)
    .slice(0, 4);

  let best = { rec: top[0].rec.slice(), dE: top[0].dE };
  const deltas = [2, 1, 0.5, 0.25, -0.25, -0.5, -1];
  for (let si = 0; si < top.length; si++) {
    let cur = top[si].rec.slice();
    let curDE = top[si].dE;
    for (let it = 0; it < 22; it++) {
      let bestMove = null;
      let bestDE = curDE - 0.015;
      const curSum = cur.reduce((s, v) => s + v, 0);
      for (let i = 0; i < 6; i++) {
        for (let di = 0; di < deltas.length; di++) {
          const nv = Math.round((cur[i] + deltas[di]) * 4) / 4;
          if (nv < 0 || nv > 16) continue;
          const nextSum = curSum - cur[i] + nv;
          if (nextSum < 0.5 || nextSum > 24) continue;
          const cand = cur.slice();
          cand[i] = nv;
          const dE = deltaE2000(tgtLab, rgbToLab(mixPigments(cand)));
          if (dE < bestDE) {
            bestDE = dE;
            bestMove = cand;
          }
        }
      }
      if (!bestMove) break;
      cur = bestMove;
      curDE = bestDE;
    }
    if (curDE < best.dE) best = { rec: cur, dE: curDE };
  }

  const rec = normalizeRecipe(best.rec);
  const mixRgb = mixPigments(rec);
  const dE = deltaE2000(tgtLab, rgbToLab(mixRgb));
  return {
    targetHex,
    rec,
    formula: formatFormula(rec),
    mixRgb,
    mixHex: rgbToHex(mixRgb),
    dE,
    acc: accuracyFromDeltaE(dE),
  };
}

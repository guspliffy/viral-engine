import { ink, clamp, color, n, path, grad, ref, spline } from '../legend-gr-nell/ink.mjs';
import { JACK_MOODS } from '../legend-gr-jack2.mjs';

const TV_BRIEF = {
  shirtLit: '#bfa79d',
  shirtTone2: '#a8928a',
  shirtShade: '#8a706b',
  shirtDeep: '#5f4b4e',
  rim: '#a9c8f5',
  rimHi: '#a9c8f5',
  skinLit: '#c78e7b',
  skinMid: '#bd8371',
  skinShade: '#8f5d52',
  skinHi: '#d8a695',
  tieLit: '#1e5645',
  tieMid: '#154236',
  tieDeep: '#0f3028',
  tieHi: '#2c6c56',
  trLit: '#4a2c24',
  trMid: '#3a221d',
  trDeep: '#261719',
  trHi: '#643f33',
  ring: '#d8a446',
  ringHi: '#fae094',
  ringDark: '#885d1e',
};

const SUIT_B1B = {
  cloth: '#2a2226',
  far: '#221b1f',
  fold: '#17121a',
  lit: '#3d3238',
};

const safeId = (s) => String(s).replace(/[^a-zA-Z0-9_]/g, 'd');

export function colours(r) {
  const { o } = r;
  const chair = o.pose === 'chair';
  const tvPose = chair || o.pose === 'bent' || o.pose === 'kneel' || o.pose === 'floor';
  const lap = o.pose === 'lap';
  const table = o.pose === 'table';
  const a = clamp(o.light?.a ?? (o.mode === 'morning' ? 0 : tvPose || o.mode === 'tv' || lap || o.mode === 'road' ? 1 : table || o.mode === 'dinner' ? 0.85 : 0));
  const mode = o.mode ?? (lap ? 'road' : table ? 'dinner' : a > 0.5 ? 'tv' : 'morning');
  const m = JACK_MOODS[mode === 'warm' ? 'morning' : mode] ?? JACK_MOODS.morning;
  const useBlend = !o.mode;
  const blend = (c0, c1) => (useBlend ? color(c0, c1, a) : c1);

  const from = o.light?.from;
  let lightSide = 1;
  if (Array.isArray(from)) {
    const isVec = Math.abs(from[0]) <= 2 && Math.abs(from[1]) <= 2;
    lightSide = (isVec ? from[0] : from[0] - (o.x || 0)) < 0 ? -1 : 1;
  }

  // Exact B1b TV colours when in tv / chair-blend; warm stand-ruler palette in morning; mood-harmonised otherwise
  const isTv = mode === 'tv' || (useBlend && !lap && !table);
  const isStandMorning = !tvPose && !lap && !table && mode === 'morning' && !useBlend;
  const shirtLit = isTv ? blend(JACK_MOODS.morning.shirt.f, TV_BRIEF.shirtLit) : table ? '#d0ac94' : isStandMorning ? '#e2be98' : m.shirt.f;
  const shirtHi = isTv ? blend(JACK_MOODS.morning.shirt.l, '#cab3a9') : table ? '#e5c4a8' : isStandMorning ? '#efd2b2' : m.shirt.l;
  const shirtTone2 = isTv ? blend(color(JACK_MOODS.morning.shirt.f, JACK_MOODS.morning.shirt.d, 0.42), TV_BRIEF.shirtTone2) : table ? '#ae8876' : isStandMorning ? '#cfa782' : color(m.shirt.f, m.shirt.d, 0.42);
  const shirtShade = isTv ? blend(JACK_MOODS.morning.shirt.d, TV_BRIEF.shirtShade) : table ? '#846056' : isStandMorning ? '#b68966' : m.shirt.d;
  const shirtDeep = isTv ? blend('#8e7562', TV_BRIEF.shirtDeep) : table ? '#5a3e3c' : isStandMorning ? '#8a6045' : color(m.shirt.d, '#241a24', 0.36);

  const skinLit = isTv ? blend(JACK_MOODS.morning.skin.f, TV_BRIEF.skinLit) : m.skin.f;
  const skinHi = isTv ? blend(JACK_MOODS.morning.skin.l, TV_BRIEF.skinHi) : m.skin.l;
  const skinShade = isTv ? blend(JACK_MOODS.morning.skin.s, TV_BRIEF.skinShade) : m.skin.s;
  const skinDeep = color(skinShade, '#3c2128', 0.42);

  const tieLit = isTv ? blend(JACK_MOODS.morning.tie.f, TV_BRIEF.tieLit) : m.tie.f;
  const tieMid = isTv ? blend('#1c3828', TV_BRIEF.tieMid) : color(m.tie.f, m.tie.d, 0.5);
  const tieDeep = isTv ? blend(JACK_MOODS.morning.tie.d, TV_BRIEF.tieDeep) : m.tie.d;
  const tieHi = isTv ? blend(JACK_MOODS.morning.tie.l, TV_BRIEF.tieHi) : m.tie.l;

  const trLit = isTv ? blend(JACK_MOODS.morning.trouser.f, TV_BRIEF.trLit) : isStandMorning ? '#4e3326' : m.trouser.f;
  const trHi = isTv ? blend(JACK_MOODS.morning.trouser.l, TV_BRIEF.trHi) : isStandMorning ? '#644432' : m.trouser.l;
  const trDeep = isTv ? blend(JACK_MOODS.morning.trouser.d, TV_BRIEF.trDeep) : isStandMorning ? '#2c1b16' : m.trouser.d;

  // Standing suit uses exact B1b cloth #2a2226, folds #17121a, lit #3d3238; soaked lap suit is wetter/darker
  const suitLit = lap ? '#1e1c24' : SUIT_B1B.cloth;
  const suitHi = lap ? '#3a3946' : SUIT_B1B.lit;
  const suitDeep = lap ? '#0f0e15' : SUIT_B1B.fold;
  const suitWet = lap ? '#a8c2dc' : null;

  const rim = isTv ? blend('#fff0d6', TV_BRIEF.rim) : (table ? '#f7d9a4' : lap ? '#a8c2dc' : (m.shirt.rim ?? m.rim ?? '#f6ead8'));
  const rimHi = isTv ? blend('#fff8ea', TV_BRIEF.rimHi) : color(rim, '#ffffff', 0.45);
  const rimOp = mode === 'morning' && !useBlend ? 0 : (useBlend ? clamp(a * 1.05) : (table || lap || m.rim ? clamp(Math.max(a, 0.85)) : 0));

  const hTag = (h) => (h?.at ? `${Math.round(h.at[0])}_${Math.round(h.at[1])}` : '0');
  const pTag = (o.pose || 'st').slice(0, 2) + (o.to ? o.to.slice(0, 2) + n((o.mix || 0) * 100) : '');
  const id = 'jB' + safeId([
    n(o.x || 0), n(o.y || 0), n(o.k || 300), n(o.yaw || 0),
    pTag, o.wear === 'suit' ? 'u' : 'h',
    mode[0], n(a * 100), lightSide > 0 ? 'r' : 'l', n((o.t || 0) * 30),
    hTag(o.handL), hTag(o.handR),
  ].join('_'));

  let defs = '';
  const paint = (name, stops, attr = 'cx="54%" cy="32%" r="78%"', tag = 'radialGradient') => {
    defs += grad(id + name, stops, attr, tag);
    return ref(id + name);
  };

  const cx = lightSide > 0 ? '62%' : '38%';
  const skin = paint('skin', [[0, skinHi], [0.45, skinLit], [1, color(skinLit, skinShade, 0.55)]], `cx="${cx}" cy="28%" r="78%"`);
  // Chair shirt base is clean flat #bfa79d (with flat second tone #a8928a + solid #8a706b folds)
  const shirt = tvPose && isTv
    ? shirtLit
    : paint('shirt', [[0, shirtHi], [0.55, shirtLit], [1, color(shirtLit, shirtShade, 0.48)]], `cx="${cx}" cy="34%" r="82%"`);
  const shirtFar = paint('shirtF', [[0, color(shirtLit, shirtShade, 0.35)], [0.7, shirtShade], [1, shirtDeep]], 'cx="50%" cy="40%" r="75%"');
  const trouser = paint('tr', [[0, trHi], [0.45, trLit], [1, trDeep]], `cx="${cx}" cy="35%" r="80%"`);
  const trouserFar = paint('trF', [[0, trLit], [0.6, color(trLit, trDeep, 0.55)], [1, trDeep]], 'cx="50%" cy="40%" r="75%"');
  const suit = suitLit;
  const suitFar = lap ? '#16141b' : SUIT_B1B.far;
  const tie = paint('tie', [[0, tieHi], [0.35, tieLit], [0.85, tieMid], [1, tieDeep]], `cx="${lightSide > 0 ? '72%' : '28%'}" cy="30%" r="82%"`);
  const shoe = o.wear === 'suit'
    ? paint('shoe', [[0, '#463a3e'], [0.45, '#2b2226'], [1, '#141016']], `cx="${cx}" cy="30%" r="78%"`)
    : paint('shoe', [[0, m.shoe.l], [0.45, m.shoe.f], [1, m.shoe.d]], `cx="${cx}" cy="30%" r="78%"`);

  return {
    ...r, id, defs, mode, a, lightSide, big: (o.k || 300) >= 260,
    ink, skin, skinLit, skinHi, skinShade, skinDeep,
    shirt, shirtFar, shirtLit, shirtHi, shirtTone2, shirtShade, shirtDeep,
    trouser, trouserFar, trLit, trHi, trDeep,
    suit, suitFar, suitLit, suitHi, suitDeep, suitWet,
    tie, tieLit, tieMid, tieDeep, tieHi,
    belt: isStandMorning ? '#493125' : m.belt.f,
    beltDark: isStandMorning ? '#2b1b15' : m.belt.d,
    beltHi: isStandMorning ? '#644434' : m.belt.l,
    buckle: isStandMorning ? '#5b3f30' : tvPose ? '#6e533c' : m.belt.buckle,
    shoe, shoeSole: o.wear === 'suit' ? '#120e14' : m.shoe.sole,
    shoeHi: o.wear === 'suit' ? '#66565c' : m.shoe.l,
    shoeDark: o.wear === 'suit' ? '#17121a' : m.shoe.d,
    ring: m.ring.f, ringHi: m.ring.l, ringDark: m.ring.s,
    rim, rimHi, rimOp,
  };
}

export const mid = (a, b) => [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5];

// Concatenate open smooth spline segments at exact sharp corners.
export function joinCurves(segs, closed = true, t = 0.8) {
  let d = '';
  for (const seg of segs) {
    if (!seg || seg.length < 2) continue;
    const s = spline(seg, false, t);
    d += d ? 'L' + s.slice(1) : s;
  }
  return closed ? d + 'Z' : d;
}

// Closed tapered brush-blade shape: thick in the middle, pointed at both ends.
export function blade(pts, w, fill, op = 1, bow = 0) {
  if (!pts || pts.length < 2 || w <= 0.1 || op <= 0.005) return '';
  let spine = pts;
  if (pts.length === 2) {
    const [a, b] = pts;
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l, ny = dx / l;
    const m = [(a[0] + b[0]) * 0.5 + nx * bow, (a[1] + b[1]) * 0.5 + ny * bow];
    spine = [a, m, b];
  }
  const mLen = spine.length;
  const L = [], R = [];
  for (let i = 0; i < mLen; i++) {
    const t = i / (mLen - 1);
    const p = spine[i];
    const prev = spine[Math.max(0, i - 1)];
    const next = spine[Math.min(mLen - 1, i + 1)];
    const tx = next[0] - prev[0], ty = next[1] - prev[1];
    const tl = Math.hypot(tx, ty) || 1;
    const nx = -ty / tl, ny = tx / tl;
    const hw = 0.5 * w * Math.sin(t * Math.PI);
    if (i === 0 || i === mLen - 1) {
      L.push(p);
    } else {
      L.push([p[0] + nx * hw, p[1] + ny * hw]);
      R.unshift([p[0] - nx * hw, p[1] - ny * hw]);
    }
  }
  const d = spline(L, false, 0.9) + spline([L[L.length - 1], ...R, L[0]], false, 0.9).replace('M', 'L') + 'Z';
  return path(d, fill, 0, ink, op);
}

// Tapered closed ribbon with explicit widths at each spine vertex (0 at ends -> sharp points).
export function band(pts, widths, fill, op = 1) {
  if (!pts || pts.length < 2 || op <= 0.005) return '';
  const mLen = pts.length;
  const L = [], R = [];
  for (let i = 0; i < mLen; i++) {
    const p = pts[i];
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(mLen - 1, i + 1)];
    const tx = next[0] - prev[0], ty = next[1] - prev[1];
    const tl = Math.hypot(tx, ty) || 1;
    const nx = -ty / tl, ny = tx / tl;
    const hw = 0.5 * (widths[i] ?? 0);
    if (hw <= 0.05) {
      L.push(p);
    } else {
      L.push([p[0] + nx * hw, p[1] + ny * hw]);
      R.unshift([p[0] - nx * hw, p[1] - ny * hw]);
    }
  }
  const ring = [...L, ...R];
  return path(spline(ring, true, 0.85), fill, 0, ink, op);
}

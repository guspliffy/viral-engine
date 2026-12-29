// The Green Ribbon, board core (28 Dec 2026). Times are 1x board seconds (timing.json; posted = 1x / 1.08).
// Scene libs draw and move every shot: draw(shot, t, x) => svg body. Missing shots show their number on black.
// Kit x = { shot, t0, t1, d, s, u, framing, f0, f1, view, talk(id, t), word(id, n | "word"), voEnd(id), at(id), LINE, GR, mood,
//   mark(name, i), marks(name), finish: { cam, tv, faces } }.
// Job T sets the finish here once for all jobs: soft edge shade (corners 25% darker) + paperDef()/grainFill() (none on TV glass, half on faces).
import { readFileSync, existsSync } from "node:fs";
import * as GR from "../../../../tools/svg2d/lib/legend-gr-look.mjs";
import { align, phrases, captionSvg, capGroups } from "../../../../tools/svg2d/lib/captions.mjs";

export const W = 1080, H = 1920, FPS = 30;
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;
const DIR = "storyboards/series/legend/green-ribbon";
const TIM = JSON.parse(readFileSync(`${DIR}/timing.json`, "utf8")), SPEC = JSON.parse(readFileSync(`${DIR}/lines.json`, "utf8"));
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const r1 = GR.r1;
export const DUR = TIM.end;
export const T = Object.assign(Object.fromEntries(TIM.shots.map((s) => [s.shot, s.t0])), { END: TIM.end });

const BREAKS = {
  L01: "Every night,|while he slept,|she pulled it tighter.",
  L02: "Your tie slipped,|darling.",
  L03: "What's under there?",
  L04: "Please.|Never untie it.",
  L05: "It's too tight.",
  L06: "Never loosen it, Jack.|Never.",
  L07: "That evening,|he loosened it.|Just a finger's width.",
  L08: "What did I tell you,|darling?",
  L09: "What did you|do to me?",
  L10: "You weren't wearing it|when I married you.",
  L11: "It isn't my secret,|Jack.",
  L12: "Paris knew a bride|with a ribbon like that.",
  L13: "She had already been|to the guillotine.",
  L14: "Hold still,|darling.",
  L15: "For two hundred years,|the story ended|right here.",
  L16: "Jack.|Don't touch your tie.",
  L17: "Nell...|what am I?",
  L18: "Our wedding night.|We never got home.",
  L19: "I had one ribbon.|I tied you first.",
  L20: "You opened your eyes|and said: we made it.|I let you believe it.",
  L21: "Every night,|she pulled his.|Nobody ever pulled hers.",
  L22: "It takes two hands|to tie a ribbon.",
  L23: "It's all right,|darling.",
  L24: "Nell?",
  L25: "Your tie slipped,|darling.",
};
const rows = (SPEC.lines ?? SPEC).filter((r) => Array.isArray(r));
export const LINE = {};
for (const [id, who, text] of rows) {
  const tl = TIM.lines[id]; if (!tl) continue;
  const at = tl.at, words = align(text.split(/\s+/), tl.words.map((q) => [q[0], q[1] - at, q[2] - at]));
  const ln = { id, who, text, at, dur: tl.dur, voEnd: tl.voEnd, words, abs: tl.words.map((q) => [q[0], q[1], q[2]]) };
  ln.phrases = phrases(words, text, BREAKS[id] ?? capGroups(text));
  for (let i = 1; i < ln.phrases.length; i++) {
    const pv = ln.phrases[i - 1], lw = pv.ws[pv.ws.length - 1];
    ln.phrases[i].at = Math.max(ln.phrases[i].at, Math.min(ln.phrases[i].at + 0.55, lw[1] + 0.35));
  }
  ln.end = tl.voEnd;
  LINE[id] = ln;
}
export const ORDER = Object.keys(LINE).sort((a, b) => LINE[a].at - LINE[b].at);
export const LINES = ORDER.map((id) => ({ id, t0: LINE[id].at, t1: LINE[id].end }));

// mouth driver: word runs (gap >= 0.12 s closes), cosine flutter 0.55..1.0, 0.06 s ramp, 0 after voEnd
const RAMP = 0.06;
function talkAt(id, t) {
  const ln = LINE[id]; if (!ln || t > ln.voEnd) return 0;
  const w = ln.abs, runs = [];
  for (const q of w) { const r = runs[runs.length - 1]; if (r && q[1] - r.e < 0.12) { r.e = q[2]; r.w.push(q); } else runs.push({ s: q[1], e: q[2], w: [q] }); }
  for (const r of runs) {
    if (t < r.s - RAMP / 2 || t > r.e + RAMP / 2) continue;
    const ramp = clamp((t - (r.s - RAMP / 2)) / RAMP) * clamp((r.e + RAMP / 2 - t) / RAMP);
    let q = r.w[0]; for (const x of r.w) if (t >= x[1]) q = x;
    const len = Math.max(0.05, q[2] - q[1]), flaps = Math.max(1, Math.round(len / 0.25 * 3)), p = clamp((t - q[1]) / len);
    return ramp * (0.55 + 0.45 * (0.5 + 0.5 * Math.cos(p * flaps * 2 * Math.PI)));
  }
  return 0;
}
const talk = (id, t) => talkAt(id, t);
const word = (id, n) => { const ln = LINE[id]; if (!ln) return null; const i = typeof n === "number" ? n : ln.abs.findIndex((q) => q[0] === n); return ln.abs[i]?.[1] ?? null; };

// ---------------------------------------------------------------- scenes
import * as ST from "../../../../tools/svg2d/lib/legend-gr-scene-t.mjs";
const DRAW = {};
const SCENES = [ST];   // jobs a to h plug in here: tools/svg2d/lib/legend-gr-scene-<job>.mjs with HAS and draw(shot, t, x); a file that is not there yet is skipped
for (const j of "abcdefgh") { const u = new URL(`../../../../tools/svg2d/lib/legend-gr-scene-${j}.mjs`, import.meta.url); if (existsSync(u)) SCENES.push(await import(u.href)); }
for (const m of SCENES) for (const n of m.HAS) DRAW[n] = (t, x) => m.draw(n, t, x);
const SH = Object.fromEntries(TIM.shots.map((s) => [s.shot, s]));
const ALL = TIM.shots.map((s, i) => ({ id: "S" + String(s.shot).padStart(2, "0"), n: s.shot, at: s.t0, end: i === TIM.shots.length - 1 ? TIM.end : s.t1 }));
export const TIMELINE = ALL.map((s) => ({ id: s.id, at: s.at, end: s.end }));
function shotAt(t) { let s = null; for (const q of ALL) if (t >= q.at && t < q.end + 1e-9) s = q; return s ?? ALL[ALL.length - 1]; }

// ---------------------------------------------------------------- captions (upper third y 200-640; gold key accent, zero green)
const CAPY = { 2: 225, 4: 585, "26B": 170, "12B": 690, "16B": 630 };
const KEY = /^(tighter|slipped|darling|under|never|untie|tight|loosen|jack|finger's|width|married|secret|paris|bride|ribbon|guillotine|still|ended|touch|tie|nell|wedding|night|home|first|believe|pulled|two|hands|right)\W*$/i;
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 940, wrapAt: 19, reveal: true, y: 285 };
const framingAt = (n, t) => { const f = (TIM.shots.find((q) => q.shot === n)?.framings ?? []).filter((q) => t >= q[1] - 1e-4).pop(); return f ? n + f[0] : n; };
const optAt = (n, t) => { const y = CAPY[framingAt(n, t)] ?? CAPY[n]; return y ? { ...OPT, y } : OPT; };
const holdEnd = (i) => Math.min(i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.13 : 1e9, LINE[ORDER[i]].end + 0.3, ...TIM.shots.filter((q) => q.t0 >= LINE[ORDER[i]].end - 0.06).map((q) => q.t0));
const lineAt = (t) => { let k = null; ORDER.forEach((id, i) => { const ln = LINE[id]; if (t >= ln.at - 0.04 && t < holdEnd(i)) k = ln; }); return k; };
function phraseAt(t) { const ln = lineAt(t); if (!ln) return null; const u = t - ln.at; let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i; return pi < 0 ? null : { ln, u, pi }; }
function capBox(ph, y) {
  const ws = ph.ws.map((q) => q[0]), len = (a) => a.join(" ").length; let k = ws.length;
  if (len(ws) > OPT.wrapAt && ws.length > 1) { let best = 1e9; for (let i = 1; i < ws.length; i++) { const d = Math.abs(len(ws.slice(0, i)) - len(ws.slice(i))); if (d < best) { best = d; k = i; } } }
  const r = k < ws.length ? [ws.slice(0, k), ws.slice(k)] : [ws], mx = Math.max(...r.map(len)), fs = Math.min(OPT.maxFs, Math.round(OPT.width / Math.max(1, mx * 0.6)));
  const w = mx * fs * 0.6 + 24, h = r.length * fs * 1.08 + 12;
  return { x0: 540 - w / 2, x1: 540 + w / 2, y0: y - h / 2, y1: y + h / 2 };
}
const MARKS = TIM.marks;
export const CUTS = TIM.shots.flatMap((s) => (s.framings ?? []).slice(1).map((f) => f[1]));
export const SUBS = { on: true };

// ---------------------------------------------------------------- finish (edge shade below; warm multiply, dual-tile overlay strokes, violet soft-light, tv screen light)
const r3 = (n) => Math.round(n * 1000) / 1000;

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildGrainTile(size, count, seed) {
  const rng = mulberry32(seed);
  const buckets = ["", "", "", ""];
  for (let i = 0; i < count; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const ang = rng() * Math.PI * 2;
    const len = 1.6 + rng() * 2.6;
    const dx = Math.cos(ang) * len;
    const dy = Math.sin(ang) * len;
    const dx1 = r1(dx), dy1 = r1(dy);
    const b = i & 3;
    buckets[b] += `M${r1(x)} ${r1(y)}l${dx1} ${dy1}`;
    const ox = x + dx < 0 ? size : x + dx > size ? -size : 0;
    const oy = y + dy < 0 ? size : y + dy > size ? -size : 0;
    if (ox) buckets[b] += `M${r1(x + ox)} ${r1(y)}l${dx1} ${dy1}`;
    if (oy) buckets[b] += `M${r1(x)} ${r1(y + oy)}l${dx1} ${dy1}`;
    if (ox && oy) buckets[b] += `M${r1(x + ox)} ${r1(y + oy)}l${dx1} ${dy1}`;
  }
  const styles = [
    'stroke="#000" stroke-width="1.3" stroke-opacity=".2"',
    'stroke="#000" stroke-width="1.3" stroke-opacity=".12"',
    'stroke="#fff" stroke-width="1.2" stroke-opacity=".16"',
    'stroke="#fff" stroke-width="1.2" stroke-opacity=".1"',
  ];
  return buckets.map((d, i) => `<path d="${d}" fill="none" stroke-linecap="round" ${styles[i]}/>`).join("");
}

// Built once per process, seeded and deterministic
const GRAIN_A = buildGrainTile(128, 1500, 0x51a7c3);
const GRAIN_B = buildGrainTile(178, 2600, 0x9b4f21);

function camTr(cam) {
  if (!cam) return "";
  const { s = 1, cx = 540, cy = 960, tx = 0, ty = 0, rot = 0 } = cam;
  const parts = [];
  if (Math.abs(tx) > 0.05 || Math.abs(ty) > 0.05) parts.push(`translate(${r1(tx)} ${r1(ty)})`);
  if (Math.abs(rot) > 0.005) parts.push(`rotate(${r1(rot)} ${r1(cx)} ${r1(cy)})`);
  if (Math.abs(s - 1) > 0.0005) parts.push(`translate(${r1(cx)} ${r1(cy)}) scale(${Math.round(s * 10000) / 10000}) translate(${r1(-cx)} ${r1(-cy)})`);
  return parts.join(" ");
}

function patTr(cam) {
  if (!cam) return "";
  if (cam.s0) {
    const s = (cam.s ?? 1) / cam.s0;
    const dx = ((cam.fx0 ?? cam.cx ?? 540) - (cam.cx ?? 540)) * (cam.s ?? 1);
    const dy = ((cam.fy0 ?? cam.cy ?? 960) - (cam.cy ?? 960)) * (cam.s ?? 1);
    return camTr({ s, cx: 540, cy: 960, tx: dx, ty: dy, rot: cam.rot ?? 0 });
  }
  return camTr(cam);
}

function camPt(cam, pt) {
  if (!cam) return { x: pt[0], y: pt[1], s: 1 };
  const { s = 1, cx = 540, cy = 960, tx = 0, ty = 0, rot = 0 } = cam;
  const dx = (pt[0] - cx) * s, dy = (pt[1] - cy) * s;
  const rad = (rot * Math.PI) / 180, c = Math.cos(rad), sn = Math.sin(rad);
  return { x: cx + tx + dx * c - dy * sn, y: cy + ty + dx * sn + dy * c, s };
}

function edgeShade() {
  const id = GR.uid("v");
  return `<defs><radialGradient id="${id}" cx="50%" cy="48%" r="72%" fx="50%" fy="48%">`
    + `<stop offset="52%" stop-color="${GR.E.black}" stop-opacity="0"/>`
    + `<stop offset="82%" stop-color="${GR.E.black}" stop-opacity="0.11"/>`
    + `<stop offset="100%" stop-color="${GR.E.black}" stop-opacity="0.28"/>`
    + `</radialGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/>`;
}

function finishOverlay(fin, mood) {
  const cam = fin?.cam ?? null;
  const tr = camTr(cam);
  const camMoves = !!(cam && (cam.moves || Math.abs((cam.s ?? 1) - 1) >= 0.01 || Math.hypot(cam.tx ?? 0, cam.ty ?? 0) >= 11 || Math.abs(cam.rot ?? 0) >= 0.5));
  const ptr = camMoves ? patTr(cam) : "";
  const pTrAttr = ptr ? ` patternTransform="${ptr}"` : "";

  const idA = GR.uid("ga"), idB = GR.uid("gb");
  let defs = `<pattern id="${idA}" width="128" height="128" patternUnits="userSpaceOnUse"${pTrAttr}>${GRAIN_A}</pattern>`
    + `<pattern id="${idB}" width="178" height="178" patternUnits="userSpaceOnUse"${pTrAttr}>${GRAIN_B}</pattern>`;

  // Only the glass of the set is left out of the grain (no face mask)
  const tvPaths = (fin?.tv ?? []).filter(Boolean);
  let tvMaskAttr = "";
  if (tvPaths.length) {
    const midTv = GR.uid("gm");
    const holes = tvPaths.map((d) => `<path d="${d}" fill="#000"/>`).join("");
    defs += `<mask id="${midTv}"><rect width="${W}" height="${H}" fill="#fff"/>${tr ? `<g transform="${tr}">${holes}</g>` : holes}</mask>`;
    tvMaskAttr = ` mask="url(#${midTv})"`;
  }

  // d) mood tv only: radial screen light at the set, masked out over the set's frame & glass
  let tvGlowRect = "";
  const tl = mood === "tv" ? fin?.tvLight : null;
  if (tl) {
    const from = Array.isArray(tl) ? tl : tl.from;
    const a = Array.isArray(tl) ? 1 : (tl.a ?? 1);
    const r0 = Array.isArray(tl) ? 560 : (tl.r ?? 560);
    if (from && a > 0.001) {
      const p = camPt(cam, from);
      const idL = GR.uid("tl");
      defs += `<radialGradient id="${idL}" gradientUnits="userSpaceOnUse" cx="${r1(p.x)}" cy="${r1(p.y)}" r="${r1(r0 * p.s)}">`
        + `<stop offset="0%" stop-color="#6f9ae8" stop-opacity="${r3(clamp(0.55 * a))}"/>`
        + `<stop offset="45%" stop-color="#4a6fc0" stop-opacity="${r3(clamp(0.22 * a))}"/>`
        + `<stop offset="100%" stop-color="#26407c" stop-opacity="0"/>`
        + `</radialGradient>`;
      const frPaths = (fin?.tvFrame?.length ? fin.tvFrame : tvPaths).filter(Boolean);
      let frMaskAttr = "";
      if (frPaths.length) {
        const midFr = GR.uid("fm");
        const holes = frPaths.map((d) => `<path d="${d}" fill="#000"/>`).join("");
        defs += `<mask id="${midFr}"><rect width="${W}" height="${H}" fill="#fff"/>${tr ? `<g transform="${tr}">${holes}</g>` : holes}</mask>`;
        frMaskAttr = ` mask="url(#${midFr})"`;
      }
      tvGlowRect = `<rect width="${W}" height="${H}" fill="url(#${idL})" style="mix-blend-mode:screen"${frMaskAttr}/>`;
    }
  }

  // Direct children of <svg> so mix-blend-mode blends with the finished picture without isolation
  return `<defs>${defs}</defs>`
    + `<rect width="${W}" height="${H}" fill="#f4e6df" style="mix-blend-mode:multiply"/>`
    + `<g style="mix-blend-mode:overlay"${tvMaskAttr}><rect width="${W}" height="${H}" fill="url(#${idA})"/><rect width="${W}" height="${H}" fill="url(#${idB})"/></g>`
    + `<rect width="${W}" height="${H}" fill="#7a4f8c" opacity="0.15" style="mix-blend-mode:soft-light"/>`
    + tvGlowRect;
}

// ---------------------------------------------------------------- kit & draw
const moodFor = (s) => { const m = SH[s.n].mood; return [m, m, 0]; };
export function kitAt(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t), sh = SH[s.n];
  let framing = null, f0 = null, f1 = null;
  for (const [k, a, b] of sh.framings ?? []) if (t >= a - 1e-9 && t < b) { framing = k; f0 = a; f1 = b; }
  const [ma, mb, mu] = moodFor(s, t, framing);
  return {
    shot: s.n, t0: s.at, t1: s.end, u: clamp((t - s.at) / (s.end - s.at)), framing, f0, f1, view: sh.view,
    T, LINE, talk, word, d: s.end - s.at, s: t - s.at,
    voEnd: (id) => LINE[id]?.voEnd, at: (id) => LINE[id]?.at,
    mark: (k, i = 0) => MARKS[k][i], marks: (k) => MARKS[k].filter((q) => q >= s.at - 1e-6 && q < s.end),
    GR, mood: ma, moodB: mb, moodU: mu,
    finish: { cam: null, tv: [], tvFrame: [], tvLight: null, faces: [] },
  };
}

function body(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t), x = kitAt(time);
  const head = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
  GR.resetIds(); GR.mood(x.mood, x.moodB, x.moodU);
  const f = DRAW[s.n];
  const inner = f
    ? f(t, x) + GR.grade() + edgeShade() + finishOverlay(x.finish, x.mood)
    : `<rect width="${W}" height="${H}" fill="${GR.E.black}"/><text x="540" y="1000" fill="${GR.M.shirt}" font-size="140" text-anchor="middle" font-family="sans-serif">${s.n}</text>`;
  return { pic: `${head}${GR.defs()}${inner}`, shot: s.id, n: s.n };
}

export function parts(time) { const b = body(time), p = phraseAt(time); return { pic: b.pic, cap: p ? captionSvg(p.ln.phrases, p.u, optAt(shotAt(time).n, time)) : "", shot: b.shot, faces: [] }; }
export function probe(time) {
  const p = parts(time), q = phraseAt(time); let caption = null, captionLine = null;
  if (SUBS.on && q && p.cap) { caption = capBox(q.ln.phrases[q.pi], optAt(shotAt(time).n, time).y); captionLine = q.ln.id; }
  const talks = Object.fromEntries(ORDER.map((id) => [id, talk(id, time)]));
  return { shot: p.shot, faces: [], props: [], caption, captionLine, talks };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }

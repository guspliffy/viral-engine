// legcheck (4 Dec 2026, from Tokoloshe: wedge feet, legs pointing up-right, knees bent the wrong way; armcheck and handcheck
// existed but nothing looked at legs or feet). Reads the legs a board DRAWS, as numbers, with no render and no browser.
//   node tools/svg2d/legcheck.mjs <board.mjs> [--lib <lib.mjs> ...] [--every 0.5]     (run from the repo root, like the board)
// How: sets globalThis.__LEGLOG = [], calls draw(t) at every TIMELINE shot's start, middle and end (or every --every seconds) and
// reads what limbs.mjs's logLeg() collected (lib/folklimbs.mjs logs every leg it solves). Sizes are units times k = screen px.
// Findings (one line per shot + kind + leg; thresholds are the constants below):
//   KNEE_BACK   the knee sits behind the hip-ankle line (seen side-on, |fwd| >= 0.5): the knee bends the wrong way
//   FOOT_UP     the toes point up toward the shin (ankle angle under 55 deg), or a planted foot has its toe a third of a foot above the heel
//   FOOT_BACK   seen side-on, the foot points backwards (heel -> toe against the way the figure faces)
//   FOOT_OFF    both feet planted and the pelvis more than 0.35 head heights outside them: the body is not over its feet
//   LEG_RATIO   thigh / shin outside 0.75-1.35 (full-length legs only). The band is the glitch band around the kit's own sets (rest thigh / shin 0.9-1.13). A body whose rest ratio is outside that
//               (a long-thighed or long-shinned body, bodyOf legSplit) logs `rest` and the band moves with it: a projected ratio is the rest ratio times the foreshortening, so a rest 1.2 leg
//               seen with its shin toward the camera is 1.2 x 1.2, not a stretched bone. No `rest` (every other rig) or a rest inside 0.9-1.13: the band is exactly 0.75-1.35.
//               Only judged while both bones are seen (a kit leg logs its true bone lengths `l3`; a bone drawn under 0.8 of its length points at the camera and the ratio would be the view: a
//               kneeling shin along the floor seen from the front is not a short shin). Rigs with no `l3` are judged as before.
//   LEG_LONG / LEG_SHORT   thigh + shin over 4.8 or under 2.0 head heights (full-length legs only; not for creatures)
//   LEG_POP     a knee or ankle moves more than 60 px between two samples 1/12 s apart in one shot
// Exit 0 (it warns); the limb gate (limbgate.mjs) makes every finding a decision before a render.
import { resolve } from "node:path";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const RATIO_MIN = 0.75, RATIO_MAX = 1.35, LONG_HEADS = 4.8, SHORT_HEADS = 2.0, BACK_HEADS = 0.1, ANKLE_MIN = 55, TOE_UP = 0.33, OFF_HEADS = 0.35, POP_PX = 60, POP_DT = 1 / 12, SIDE = 0.5;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const f2 = (v) => (Math.round(v * 100) / 100).toString();
const D = (a, b) => [b[0] - a[0], b[1] - a[1]];
const angle = (u, v) => { const c = (u[0] * v[0] + u[1] * v[1]) / ((Math.hypot(...u) * Math.hypot(...v)) || 1); return Math.acos(Math.max(-1, Math.min(1, c))) * 180 / Math.PI; };

// the band's centre shift for a rest ratio (see LEG_RATIO above): 1 inside the design band REST_BAND, else rest over the nearest edge of it
export const REST_BAND = [0.9, 1.13];
// the pop limit is a jump in px at one scale: a body taller than REF_H (the tallest kit set the limits were tuned on, 7.5 heads) moves its joints proportionally faster at the same timing, so its limit grows with it (logged `H`; never below 1 x)
export const REF_H = 7.5, popScale = (e) => Math.max(1, (e.H ?? 0) / REF_H);
export const SEEN_MIN = 0.8;   // a bone drawn under 0.8 of its true length (`l3`, logged by the kit) is turned toward the camera: its ratio to the other bone is the view, not the body
export const restShift = (rest) => (rest > 0 ? rest / Math.min(REST_BAND[1], Math.max(REST_BAND[0], rest)) : 1);
// one leg entry -> findings [{ kind, text, v }]
export function judge(g) {
  const out = [], { hip: H, knee: K, ankle: A, heel, toe, headH } = g, fw = g.fwd ?? [0, 0], side = Math.hypot(fw[0], fw[1]);
  if (!H || !K || !A) return out;
  const th = dist(H, K), sh = dist(K, A);
  if (!g.edge && (g.fore ?? 1) >= 0.999) {
    const rs = restShift(g.rest), lo = RATIO_MIN * rs, hi = RATIO_MAX * rs, seen = !g.l3 || Math.min(th / g.l3[0], sh / g.l3[1]) >= SEEN_MIN;
    if (seen && sh > 1e-6 && (th / sh < lo || th / sh > hi)) out.push({ kind: "LEG_RATIO", text: `thigh/shin ${f2(th / sh)} (limit ${f2(lo)}-${f2(hi)})`, v: Math.abs(Math.log(th / sh / rs)) });
    if (headH && !g.creature) {
      const h = (th + sh) / headH;
      if (h > LONG_HEADS) out.push({ kind: "LEG_LONG", text: `${f2(h)} head heights (limit ${LONG_HEADS})`, v: h });
      else if (h < SHORT_HEADS) out.push({ kind: "LEG_SHORT", text: `${f2(h)} head heights (limit ${SHORT_HEADS})`, v: -h });
    }
  }
  const hh = headH || (th + sh) / 3.3;
  if (side >= SIDE) {
    const u = [fw[0] / side, fw[1] / side], L = D(H, A), l2 = L[0] * L[0] + L[1] * L[1] || 1, s = ((K[0] - H[0]) * L[0] + (K[1] - H[1]) * L[1]) / l2;
    const P = [H[0] + L[0] * s, H[1] + L[1] * s], off = ((K[0] - P[0]) * u[0] + (K[1] - P[1]) * u[1]) / hh;
    if (off < -BACK_HEADS) out.push({ kind: "KNEE_BACK", text: `knee ${f2(-off)} head heights behind the hip-ankle line (limit ${BACK_HEADS})`, v: -off });
    if (heel && toe) {
      const ft = D(heel, toe), along = (ft[0] * u[0] + ft[1] * u[1]) / (Math.hypot(...ft) || 1);
      if (along < -0.3) out.push({ kind: "FOOT_BACK", text: `the foot points backwards (${f2(along)} along the facing)`, v: -along });
    }
  }
  if (heel && toe) {
    const fl = dist(heel, toe) || 1, ft = D(heel, toe);
    if (side >= SIDE) { const a = angle(D(A, K), ft); if (a < ANKLE_MIN) out.push({ kind: "FOOT_UP", text: `ankle angle ${f2(a)} deg: the toes point up the shin (limit ${ANKLE_MIN})`, v: ANKLE_MIN - a }); }
    if (g.planted && (heel[1] - toe[1]) / fl > TOE_UP) out.push({ kind: "FOOT_UP", text: `planted foot, toe ${f2((heel[1] - toe[1]) / fl)} foot lengths above the heel (limit ${TOE_UP})`, v: (heel[1] - toe[1]) / fl });
  }
  return out;
}

// both feet of one figure planted: the pelvis must be over them
export function pairJudge(legs) {
  const out = [], pl = legs.filter((g) => g.planted && g.pelvis && g.heel && g.toe);
  if (pl.length < 2) return out;
  const xs = pl.flatMap((g) => [g.heel[0], g.toe[0]]), lo = Math.min(...xs), hi = Math.max(...xs), px = pl[0].pelvis[0], hh = pl[0].headH || 1;
  const off = Math.max(lo - px, px - hi, 0) / hh;
  if (off > OFF_HEADS) out.push({ kind: "FOOT_OFF", text: `pelvis ${f2(off)} head heights outside both planted feet (limit ${OFF_HEADS})`, v: off });
  return out;
}

export function popJudge(a, b) {
  const out = [], k = a.k ?? 1;
  for (const name of ["knee", "ankle"]) if (a[name] && b[name]) { const d = dist(a[name], b[name]) * k, lim = POP_PX * popScale(a); if (d > lim) out.push({ kind: "LEG_POP", text: `${name} moves ${f2(d)} px in 1/12 s (limit ${f2(lim)})`, v: d }); }
  return out;
}

const figOf = (g) => g.fig ?? String(g.owner ?? "leg").replace(/\.(L|R)$/, "");
function legsAt(S, t) {
  globalThis.__LEGLOG = [];
  S.draw(t);
  const seen = {}, m = new Map();
  for (const g of globalThis.__LEGLOG) { const o = g.owner ?? "leg", n = seen[o] = (seen[o] ?? -1) + 1; m.set(`${o}#${n}`, g); }
  globalThis.__LEGLOG = null;
  return m;
}

export async function legcheck(boardPath, { every = 0, libs = [] } = {}) {
  const S = await import(pathToFileURL(resolve(boardPath)).href);
  if (typeof S.draw !== "function" || !Array.isArray(S.TIMELINE)) throw new Error("board needs draw(time) and TIMELINE");
  if (S.SUBS && "on" in S.SUBS) S.SUBS.on = false;
  const found = new Map(); let nLegs = 0, nSamples = 0;
  const add = (id, t, kind, owner, text, v) => {
    const key = `${id}|${kind}|${owner}`, f = found.get(key) ?? { id, kind, owner, t0: t, t1: t, n: 0, text, v: -Infinity };
    f.t0 = Math.min(f.t0, t); f.t1 = Math.max(f.t1, t); f.n++; if (Math.abs(v) >= f.v) { f.v = Math.abs(v); f.text = text; } found.set(key, f);
  };
  for (const sh of S.TIMELINE) {
    const t0 = sh.at + 0.02, t1 = sh.end - 0.05, ts = [];
    if (t1 <= t0) ts.push((sh.at + sh.end) / 2);
    else if (every > 0) for (let t = t0; t <= t1 + 1e-9; t += every) ts.push(t); else ts.push(t0, (t0 + t1) / 2, t1);
    for (const t of ts) {
      const A = legsAt(S, t); nSamples++;
      const figs = new Map();
      for (const [key, g] of A) { nLegs++; for (const f of judge(g)) add(sh.id, t, f.kind, key, f.text, f.v); const F = figOf(g); figs.set(F, [...(figs.get(F) ?? []), g]); }
      for (const [F, legs] of figs) for (const f of pairJudge(legs)) add(sh.id, t, f.kind, F, f.text, f.v);
      const tb = t + POP_DT <= sh.end - 0.01 ? t + POP_DT : t - POP_DT;
      if (tb > sh.at + 0.005) { const B = legsAt(S, tb); for (const [key, a] of A) { const b = B.get(key); if (b) for (const f of popJudge(a, b)) add(sh.id, Math.min(t, tb), f.kind, key, f.text, f.v); } }
    }
  }
  const rows = [...found.values()].sort((a, b) => a.t0 - b.t0 || a.kind.localeCompare(b.kind));
  const lines = rows.map((f) => `${f.t0.toFixed(2)}-${f.t1.toFixed(2)} s  WARN ${f.kind}  shot ${f.id}  ${f.owner}  ${f.text}  (${f.n} sample${f.n > 1 ? "s" : ""})`);
  const mute = libs.filter((l) => { try { const src = readFileSync(l, "utf8"); return /\b(leg|knee|shin|thigh|foot|feet)\w*/i.test(src) && !/logLeg|folklimbs/.test(src); } catch { return false; } });
  return { rows, lines, nLegs, nSamples, mute };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), o = { lib: [], every: 0 }, pos = [];
  for (let i = 0; i < a.length; i++) { if (a[i] === "--lib") o.lib.push(a[++i]); else if (a[i] === "--every") o.every = +a[++i]; else pos.push(a[i]); }
  if (!pos[0]) { console.log("usage: legcheck.mjs <board.mjs> [--lib <lib.mjs> ...] [--every 0.5]"); process.exit(2); }
  const r = await legcheck(pos[0], { every: o.every, libs: o.lib });
  for (const l of r.lines) console.log(l);
  console.log(`legcheck: ${r.rows.length} findings in ${new Set(r.rows.map((f) => f.id)).size} shots (${r.nLegs} legs judged in ${r.nSamples} samples)`);
  if (!r.nLegs) console.log("legcheck: NOTE no leg was logged (logLeg / lib/folklimbs.mjs), so nothing was judged");
  for (const l of r.mute) console.log(`legcheck: NOTE ${l} draws legs or feet but never calls logLeg: its legs are NOT judged`);
  process.exit(0);
}

// legcheck (4 Dec 2026, from Tokoloshe: wedge feet, legs pointing up-right, knees bent the wrong way; armcheck and handcheck
// existed but nothing looked at legs or feet). Reads the legs a board DRAWS, as numbers, with no render and no browser.
//   node tools/svg2d/legcheck.mjs <board.mjs> [--lib <lib.mjs> ...] [--every 0.5]     (run from the repo root, like the board)
// How: sets globalThis.__LEGLOG = [], calls draw(t) at every TIMELINE shot's start, middle and end (or every --every seconds) and
// reads what limbs.mjs's logLeg() collected (lib/folklimbs.mjs logs every leg it solves). Sizes are units times k = screen px.
// Findings (one line per shot + kind + leg; thresholds are the constants below):
//   KNEE_BACK   the knee sits behind the hip-ankle line (seen side-on, |fwd| >= 0.85: closer to the camera the projection bends angles): the knee bends the wrong way
//   HOCK_FRONT  the same for a horse's hind leg (kind "hock"): its middle joint bends backwards by nature, in front of the line is the fault
//   FOOT_UP     the toes point up toward the shin (ankle angle under 55 deg), or a planted foot has its toe a third of a foot above the heel
//   FOOT_BACK   seen side-on, the foot points backwards (heel -> toe against the way the figure faces; toeFwd when the toes face
//               another way than the knee bends, e.g. a beast's front leg)
//   FOOT_OFF    both feet planted and the pelvis more than 0.35 head heights outside them: the body is not over its feet
//   LEG_RATIO   thigh / shin outside 0.75-1.35 (full-length legs only; creature legs only with their own band g.ratio [min, max])
//   LEG_LONG / LEG_SHORT   thigh + shin over 4.8 or under 2.0 head heights (full-length legs only; not for creatures; a figure outside in the whole
//                          film is ONE finding, shot "*": ownSize in armcheck.mjs)
//   LEGLESS     a head stands in the frame with room for more than 2.6 head heights below its chin and no leg is logged for that figure: its coat
//               or skirt probably ends in mid-air (The Yellow Weasel, 29 Dec 2026: nine pictures, seen only by Jonny; The Fox Sister had one too.
//               The other findings judge the legs that are logged, a leg that is not there logged nothing). Looked at once per framing (CUTS).
//               2.6 since 29 Dec 2026 (was 3): Rozafa's aunt ended at her belt in five framings, room 2.92, seen only by Gemini
//               Heads whose place on the screen is not known (k other than 1 and no o: [x, y]) are counted as NOT PLACED, creatures are left out
//   ONE_FOOT    the figure logs feet only (logFeet, a rig whose legs stay under a gown) and just one of them: the other was never drawn (The Pied
//               Piper, 30 Dec 2026: Mama on one leg, seen only by Gemini, because that film's own feet logged nothing and every figure was LEGLESS)
//   LEG_POP     a knee or ankle moves more than 60 px between two samples 1/12 s apart in one shot (a rig may allow a run more: popPx, screen px)
// Exit 0 (it warns); the limb gate (limbgate.mjs) makes every finding a decision before a render.
import { resolve } from "node:path";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { ownSize, popPartner } from "./armcheck.mjs";

export const RATIO_MIN = 0.75, RATIO_MAX = 1.35, LONG_HEADS = 4.8, SHORT_HEADS = 2.0, BACK_HEADS = 0.1, ANKLE_MIN = 55, TOE_UP = 0.33, OFF_HEADS = 0.35, POP_PX = 60, POP_DT = 1 / 12, SIDE = 0.85, HEM_ROOM = 2.6, SMALL_HEAD = 30;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const f2 = (v) => (Math.round(v * 100) / 100).toString();
const D = (a, b) => [b[0] - a[0], b[1] - a[1]];
const angle = (u, v) => { const c = (u[0] * v[0] + u[1] * v[1]) / ((Math.hypot(...u) * Math.hypot(...v)) || 1); return Math.acos(Math.max(-1, Math.min(1, c))) * 180 / Math.PI; };

// leg length in head heights, or null when it is not judged for length
export const legHeads = (g) => (g.hip && g.knee && g.ankle && !g.edge && (g.fore ?? 1) >= 0.999 && g.headH && !g.creature ? (dist(g.hip, g.knee) + dist(g.knee, g.ankle)) / g.headH : null);
// one leg entry -> findings [{ kind, text, v }]
export function judge(g) {
  const out = [], { hip: H, knee: K, ankle: A, heel, toe, headH } = g, fw = g.fwd ?? [0, 0], side = Math.hypot(fw[0], fw[1]);
  if (!H || !K || !A) return out;
  const th = dist(H, K), sh = dist(K, A);
  if (!g.edge && (g.fore ?? 1) >= 0.999) {
    // creature legs (creature: true): against the leg's own drawn ratio g.restRatio (log tolerance g.ratioTol, default 0.12; a rigid rig keeps its
    // bone lengths, so only a change from the drawing is a fault), else against their own band g.ratio [min, max], else no ratio check
    const [rMin, rMax] = g.ratio ?? [RATIO_MIN, RATIO_MAX];
    if (sh > 1e-6 && g.creature && g.restRatio) { const d = Math.abs(Math.log(th / sh / g.restRatio)); if (d > (g.ratioTol ?? 0.12)) out.push({ kind: "LEG_RATIO", text: `thigh/shin ${f2(th / sh)} vs drawn ${f2(g.restRatio)}`, v: d }); }
    else if (sh > 1e-6 && (!g.creature || g.ratio) && (th / sh < rMin || th / sh > rMax)) out.push({ kind: "LEG_RATIO", text: `thigh/shin ${f2(th / sh)} (limit ${rMin}-${rMax})`, v: Math.abs(Math.log(th / sh)) });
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
    const back = g.creature ? 0.06 * (th + sh) / hh : BACK_HEADS;   // creature: 6 % of the leg length (a horse fetlock bulges)
    // kind "hock" (La Cegua, 29 Dec 2026): a horse's hind leg, "knee" = the hock, which must bend BACK: the test is turned round
    if (g.kind === "hock") { if (off > back) out.push({ kind: "HOCK_FRONT", text: `hock ${f2(off)} head heights in front of the hip-ankle line (limit ${f2(back)})`, v: off }); }
    else if (off < -back) out.push({ kind: "KNEE_BACK", text: `knee ${f2(-off)} head heights behind the hip-ankle line (limit ${f2(back)})`, v: -off });
    if (heel && toe && !g.swing) {   // swing: the hoof is in the air in a run and folds back
      const tf = g.toeFwd ? [g.toeFwd[0] / (Math.hypot(...g.toeFwd) || 1), g.toeFwd[1] / (Math.hypot(...g.toeFwd) || 1)] : u, ft = D(heel, toe), along = (ft[0] * tf[0] + ft[1] * tf[1]) / (Math.hypot(...ft) || 1);
      if (along < -0.3) out.push({ kind: "FOOT_BACK", text: `the foot points backwards (${f2(along)} along the facing)`, v: -along });
    }
  }
  if (heel && toe) {
    const fl = dist(heel, toe) || 1, ft = D(heel, toe);
    // drawnFold: the leg is a traced folded drawing (kneel), its ankle angle is the art
    // kind "goatLeg" (Jersey Devil, 11 Dec 2026): knee = the stifle, ankle = the hock; the hoof hangs from a cannon bone below the hock, so only the stifle is read (KNEE_BACK), never this ankle angle
    if (side >= SIDE && !g.drawnFold && g.kind !== "goatLeg") { const a = angle(D(A, K), ft); if (a < ANKLE_MIN) out.push({ kind: "FOOT_UP", text: `ankle angle ${f2(a)} deg: the toes point up the shin (limit ${ANKLE_MIN})`, v: ANKLE_MIN - a }); }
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
  for (const name of ["knee", "ankle"]) if (a[name] && b[name]) { const d = dist(a[name], b[name]) * k, lim = Math.max(POP_PX, a.popPx ?? 0); if (d > lim) out.push({ kind: "LEG_POP", text: `${name} moves ${f2(d)} px in 1/12 s (limit ${f2(lim)})`, v: d }); }
  return out;
}

// the figures of one picture that show their whole coat and no leg. heads / legs = what one draw logged. One head height = twice eyes-or-middle
// to chin, so rigs that log headH as eyes-to-chin and rigs that log the whole head measure the same.
export function legless(heads, legs, { w = 1080, h = 1920 } = {}) {
  const out = [], base = (o) => String(o ?? "").split(/[.#]/)[0].toLowerCase(), figs = legs.map((g) => base(g.fig ?? g.owner)); let unplaced = 0;
  for (const e of heads) {
    if (e.creature || !e.head || !e.jaw) continue;
    const k = e.k ?? 1; if (k !== 1 && !e.o) { unplaced++; continue; }
    const at = (p) => (e.o ? [e.o[0] + p[0] * k, e.o[1] + p[1] * k] : p), H = at(e.head), J = at(e.jaw), u = 2 * dist(H, J), me = base(e.owner);
    if (u < SMALL_HEAD || Math.abs(e.rot ?? 0) > 50 || H[0] < 0 || H[0] > w || H[1] < 0 || J[1] > h) continue;   // a far, tiny figure, someone lying down, a head out of the picture
    const room = (h - J[1]) / u;
    if (room < HEM_ROOM) continue;
    const mine = legs.filter((_, i) => figs[i] && me && (figs[i].startsWith(me) || me.startsWith(figs[i]))), said = String(e.owner ?? "head");
    if (mine.length === 1 && mine[0].foot && !mine[0].alone) out.push({ kind: "ONE_FOOT", owner: said, text: `one bare foot logged and ${f2(room)} head heights of picture below the chin: where is the other one? Draw it, or log the one with alone: true when something in front hides it`, v: room });
    if (mine.length) continue;
    out.push({ kind: "LEGLESS", owner: String(e.owner ?? "head"), text: `${f2(room)} head heights of picture below the chin and no leg logged (limit ${HEM_ROOM}): draw legs and shoes (logLeg; feet under a gown: logFeet), put something in front, or frame it closer`, v: room });
  }
  return { out, unplaced };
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
  const found = new Map(), sizes = new Map(); let nLegs = 0, nSamples = 0, nUnplaced = 0;
  const add = (id, t, kind, owner, text, v) => {
    const key = `${id}|${kind}|${owner}`, f = found.get(key) ?? { id, kind, owner, t0: t, t1: t, n: 0, text, v: -Infinity };
    f.t0 = Math.min(f.t0, t); f.t1 = Math.max(f.t1, t); f.n++; if (Math.abs(v) >= f.v) { f.v = Math.abs(v); f.text = text; } found.set(key, f);
  };
  for (const sh of S.TIMELINE) {
    const edges = [sh.at, ...(S.CUTS ?? []).filter((c) => c > sh.at + 0.05 && c < sh.end - 0.05).sort((a, b) => a - b), sh.end];
    for (let i = 1; i < edges.length; i++) {   // one look per framing, a little after its middle
      const t = edges[i - 1] + (edges[i] - edges[i - 1]) * 0.6;
      globalThis.__HEADLOG = []; globalThis.__LEGLOG = []; S.draw(t);
      const r = legless(globalThis.__HEADLOG, globalThis.__LEGLOG, { w: S.W ?? 1080, h: S.H ?? 1920 }); globalThis.__HEADLOG = globalThis.__LEGLOG = null;
      nUnplaced += r.unplaced; for (const f of r.out) add(sh.id, t, f.kind, `${f.owner}#${i - 1}`, f.text, f.v);   // #n = the framing
    }
    const t0 = sh.at + 0.02, t1 = sh.end - 0.05, ts = [];
    if (t1 <= t0) ts.push((sh.at + sh.end) / 2);
    else if (every > 0) for (let t = t0; t <= t1 + 1e-9; t += every) ts.push(t); else ts.push(t0, (t0 + t1) / 2, t1);
    for (const t of ts) {
      const A = legsAt(S, t); nSamples++;
      const figs = new Map();
      for (const [key, g] of A) { nLegs++; const u = legHeads(g), fig = figOf(g); if (u != null) sizes.set(fig, [...(sizes.get(fig) ?? []), { h: u, id: sh.id, key, t }]); for (const f of judge(g)) add(sh.id, t, f.kind, key, f.text, f.v); const F = figOf(g); figs.set(F, [...(figs.get(F) ?? []), g]); }
      for (const [F, legs] of figs) for (const f of pairJudge(legs)) add(sh.id, t, f.kind, F, f.text, f.v);
      const tb = popPartner(t, sh, S.CUTS);
      if (tb !== null) { const B = legsAt(S, tb); for (const [key, a] of A) { const b = B.get(key); if (b) for (const f of popJudge(a, b)) add(sh.id, Math.min(t, tb), f.kind, key, f.text, f.v); } }
    }
  }
  ownSize(found, sizes, { min: SHORT_HEADS, max: LONG_HEADS, kind: (u) => (u < SHORT_HEADS ? "LEG_SHORT" : "LEG_LONG"), what: "legs of", span: [S.TIMELINE[0]?.at ?? 0, S.TIMELINE.at(-1)?.end ?? 0] });
  const rows = [...found.values()].sort((a, b) => a.t0 - b.t0 || a.kind.localeCompare(b.kind));
  const lines = rows.map((f) => `${f.t0.toFixed(2)}-${f.t1.toFixed(2)} s  WARN ${f.kind}  shot ${f.id}  ${f.owner}  ${f.text}  (${f.n} sample${f.n > 1 ? "s" : ""})`);
  const mute = libs.filter((l) => { try { const src = readFileSync(l, "utf8"); return /\b(leg|knee|shin|thigh|foot|feet)\w*/i.test(src) && !/logLeg|folklimbs/.test(src); } catch { return false; } });
  return { rows, lines, nLegs, nSamples, nUnplaced, mute };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), o = { lib: [], every: 0 }, pos = [];
  for (let i = 0; i < a.length; i++) { if (a[i] === "--lib") o.lib.push(a[++i]); else if (a[i] === "--every") o.every = +a[++i]; else pos.push(a[i]); }
  if (!pos[0]) { console.log("usage: legcheck.mjs <board.mjs> [--lib <lib.mjs> ...] [--every 0.5]"); process.exit(2); }
  const r = await legcheck(pos[0], { every: o.every, libs: o.lib });
  for (const l of r.lines) console.log(l);
  console.log(`legcheck: ${r.rows.length} findings in ${new Set(r.rows.map((f) => f.id)).size} shots (${r.nLegs} legs judged in ${r.nSamples} samples)`);
  if (!r.nLegs) console.log("legcheck: NOTE no leg was logged (logLeg / lib/folklimbs.mjs), so nothing was judged");
  if (r.nUnplaced) console.log(`legcheck: NOT PLACED ${r.nUnplaced} heads log no screen position (logHead with o: [x, y] or k 1): LEGLESS did not look at them`);
  for (const l of r.mute) console.log(`legcheck: NOTE ${l} draws legs or feet but never calls logLeg: its legs are NOT judged`);
  process.exit(0);
}

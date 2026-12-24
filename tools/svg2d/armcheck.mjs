// armcheck (2 Dec 2026, from Setagaya): arms and body joins, before Sol. Sol's round 1 on Setagaya had 40 items and 17 were the killer's
// arms (a sleeve ballooning across the chest, the cup arm looping back, the glove apart from the cuff, an elbow above the shoulder);
// no check saw them and Jonny saw them himself. This one reads the arms a board DRAWS, as numbers, with no render and no browser.
//   node tools/svg2d/armcheck.mjs <board.mjs> [--lib <lib.mjs> ...] [--every 0.5]     (run from the repo root, like the board)
// How: sets globalThis.__ARMLOG = [], calls the board's draw(t) at every TIMELINE shot's start, middle and end (or every --every
// seconds), and reads what limbs.mjs's logArm() collected: attachedArm() logs every arm it draws, and a rig with its own arms
// (shoulder -> elbow -> wrist, like crime-setagaya.mjs ARM()) calls logArm() once per arm (fields in limbs.mjs). A lib that draws
// arms and never calls logArm is listed in the summary: that lib is NOT judged. Sizes are the arm's own units times its k = screen px.
// Findings (one line per shot + kind + arm; the sample times are the range; thresholds are the constants below):
//   ARM_RATIO  upper arm / forearm outside 0.75-1.33 (true lengths when the figure logs them as real: [upper, fore], as the movement base does)
//   ARM_LONG / ARM_SHORT  upper + forearm over 3.1 or under 1.9 head heights (only when the head height is known, arm not foreshortened)
//   ELBOW_UP   the elbow above the shoulder while the wrist is below it
//   CROSS      the forearm or sleeve over the torso midline by more than 0.35 head widths, the hand not holding a prop at the chest
//              (not judged for an arm drawn behind the torso: logArm's entry.under)
//   CUFF_GAP   the glove starts more than 4 px from the cuff
//              An arm logged as side: true, or without midX, was skipped without a word until 23 Dec 2026 (all 17 films of 21-22 Dec logged side: true
//              for every arm). Now frontal() looks at both shoulders: wide apart = seen from the front, judged. What stays unjudged is counted in the summary.
//   ARM_POP    an elbow or wrist moves more than 60 px between two samples 1/12 s apart in one shot (in the figure's own frame)
// Prints WARN lines and a summary; exit 0 (it warns, a person decides). "intended: <why>" goes in the pre-Sol list like the other checks.
import { resolve } from "node:path";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const RATIO_MIN = 0.75, RATIO_MAX = 1.33, LONG_HEADS = 3.1, SHORT_HEADS = 1.9, CROSS_HEADW = 0.35, CUFF_PX = 4, POP_PX = 60, POP_DT = 1 / 12;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const f2 = (v) => (Math.round(v * 100) / 100).toString();

// one arm entry -> findings [{ kind, text }]
export function judge(a) {
  const out = [], { shoulder: S, elbow: E, wrist: W, headH, k = 1 } = a;
  if (E && !a.edge) {
    const ua = dist(S, E), fa = dist(E, W);
    // an arm of a 3-D skeleton (movement base) logs its true lengths: a forearm that points at us is short on the screen, not wrong
    const [ur, fr] = a.real ?? [ua, fa];
    if (!a.deep && fr > 1e-6 && (ur / fr < RATIO_MIN || ur / fr > RATIO_MAX)) out.push({ kind: "ARM_RATIO", text: `upper/forearm ${f2(ur / fr)} (limit ${RATIO_MIN}-${RATIO_MAX})`, v: Math.abs(Math.log(ur / fr)) });
    if (headH && (a.fore ?? 1) >= 0.999 && !a.creature) {   // creature: a measured creature arm (folklimbs.mjs), no human length limits
      const h = (ua + fa) / headH;
      if (h > LONG_HEADS) out.push({ kind: "ARM_LONG", text: `${f2(h)} head heights (limit ${LONG_HEADS})`, v: h });
      else if (h < SHORT_HEADS) out.push({ kind: "ARM_SHORT", text: `${f2(h)} head heights (limit ${SHORT_HEADS})`, v: -h });
    }
    const tol = headH ? 0.1 * headH : 4 / k;
    if (E[1] < S[1] - tol && W[1] > S[1]) out.push({ kind: "ELBOW_UP", text: `elbow ${f2((S[1] - E[1]) * k)} px above the shoulder, wrist ${f2((W[1] - S[1]) * k)} px below it`, v: S[1] - E[1] });
  }
  if (E && !a.edge && !a.side && a.midX != null && headH) {
    const s0 = Math.sign(S[0] - a.midX), hw = (a.headW ?? headH * 0.8), reach = ua2(S, E, W);
    const chest = a.holding && W[1] >= S[1] - 0.5 * headH && W[1] <= S[1] + reach;   // a prop held at the chest: crossing is the pose
    if (s0 && !chest && !a.under) {   // an arm drawn behind the torso cannot show a sleeve across the chest
      const half = 0.45 * (a.sleeveW ?? 0);
      const c = Math.max((a.midX - E[0]) * s0 + half, (a.midX - W[0]) * s0, 0), c0 = Math.max((a.midX - E[0]) * s0, (a.midX - W[0]) * s0, 0);
      if (c / hw > CROSS_HEADW) out.push({ kind: "CROSS", text: `${f2(c / hw)} head widths over the midline (${f2(c0 / hw)} the joint, sleeve edge included; limit ${CROSS_HEADW})`, v: c / hw });
    }
  }
  if (a.glove && a.cuff) {
    const from = E || S, dx = W[0] - from[0], dy = W[1] - from[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, d = [a.glove[0] - a.cuff[0], a.glove[1] - a.cuff[1]];
    const along = d[0] * ux + d[1] * uy, perp = Math.abs(d[0] * uy - d[1] * ux), gap = Math.hypot(Math.max(0, along), perp) * k;
    if (gap > CUFF_PX) out.push({ kind: "CUFF_GAP", text: `glove ${f2(gap)} px from the cuff (limit ${CUFF_PX})`, v: gap });
  }
  return out;
}
// both arms of one figure in one sample: shoulders at least 0.9 head widths apart are no profile, whatever the log says -> the arms, with side off and the midline between them
const figOf = (a) => String(a.owner ?? "arm").replace(/[.\-_ ]?(L|R|left|right|near|far)$/i, "");
export function frontal(arms) {
  const by = new Map(); for (const a of arms) by.set(figOf(a), [...(by.get(figOf(a)) ?? []), a]);
  const out = new Map(); for (const g of by.values()) { const [a, b] = g, wide = g.length === 2 && a.shoulder && b.shoulder && a.headH && (a.k ?? 1) === (b.k ?? 1) && Math.abs(a.shoulder[0] - b.shoulder[0]) >= 0.9 * (a.headW ?? a.headH * 0.8); for (const x of g) out.set(x, wide && (x.side || x.midX == null) ? { ...x, side: false, midX: (a.shoulder[0] + b.shoulder[0]) / 2 } : x); }
  return arms.map((a) => out.get(a));
}
const ua2 = (S, E, W) => dist(S, E) + dist(E, W);

// the same arm in two samples 1/12 s apart -> ARM_POP findings
export function popJudge(a, b) {
  const out = [], k = a.k ?? 1;
  for (const [name, i] of [["elbow", "elbow"], ["wrist", "wrist"]]) if (a[i] && b[i]) { const d = dist(a[i], b[i]) * k; if (d > POP_PX) out.push({ kind: "ARM_POP", text: `${name} moves ${f2(d)} px in 1/12 s (limit ${POP_PX})`, v: d }); }
  return out;
}

// the arms one draw(t) logs, keyed owner#n (n-th arm of that owner in the draw)
function armsAt(S, t) {
  globalThis.__ARMLOG = [];
  S.draw(t);
  const seen = {}, m = new Map();
  for (const a of globalThis.__ARMLOG) { const o = a.owner ?? "arm", n = seen[o] = (seen[o] ?? -1) + 1; m.set(`${o}#${n}`, a); }
  globalThis.__ARMLOG = null;
  return m;
}

// The second sample of a pop pair, 1/12 s after t (or before it at a shot's end), or null. A board with cuts INSIDE a shot (framings A / B of one
// TIMELINE entry) exports CUTS = [seconds]: a pair never reaches over one. (24 Dec 2026, The footprints: when the final voices moved a framing cut,
// one cut gave 10 false ARM / HAND / LEG_POP findings of up to 2,015 px.)
export function popPartner(t, sh, cuts = [], dt = POP_DT) {
  const cut = (a, b) => cuts.some((c) => c > a + 1e-6 && c <= b + 1e-6);
  if (t + dt <= sh.end - 0.01 && !cut(t, t + dt)) return t + dt;
  return t - dt > sh.at + 0.005 && !cut(t - dt, t) ? t - dt : null;
}

export async function armcheck(boardPath, { every = 0, libs = [] } = {}) {
  const S = await import(pathToFileURL(resolve(boardPath)).href);
  if (typeof S.draw !== "function" || !Array.isArray(S.TIMELINE)) throw new Error("board needs draw(time) and TIMELINE");
  if (S.SUBS && "on" in S.SUBS) S.SUBS.on = false;
  const found = new Map(), blind = new Map(); let nArms = 0, nSamples = 0;
  const add = (id, t, kind, owner, text, v) => {
    const key = `${id}|${kind}|${owner}`, f = found.get(key) ?? { id, kind, owner, t0: t, t1: t, n: 0, text, v: -Infinity };
    f.t0 = Math.min(f.t0, t); f.t1 = Math.max(f.t1, t); f.n++; if (Math.abs(v) >= f.v) { f.v = Math.abs(v); f.text = text; } found.set(key, f);
  };
  for (const sh of S.TIMELINE) {
    const t0 = sh.at + 0.02, t1 = sh.end - 0.05, ts = [];
    if (t1 <= t0) ts.push((sh.at + sh.end) / 2);
    else if (every > 0) for (let t = t0; t <= t1 + 1e-9; t += every) ts.push(t); else ts.push(t0, (t0 + t1) / 2, t1);
    for (const t of ts) {
      const A = armsAt(S, t); nSamples++;
      const keys = [...A.keys()], F = frontal([...A.values()]);
      for (const [i, a] of F.entries()) { const key = keys[i]; nArms++; if (a.elbow && !a.edge && (a.side || a.midX == null)) { const o = blind.get(figOf(a)) ?? { n: 0, why: a.side ? "side view" : "no midX" }; o.n++; blind.set(figOf(a), o); } for (const f of judge(a)) add(sh.id, t, f.kind, key, f.text, f.v); }
      const tb = popPartner(t, sh, S.CUTS);
      if (tb !== null) { const B = armsAt(S, tb); for (const [key, a] of A) { const b = B.get(key); if (b) for (const f of popJudge(a, b)) add(sh.id, Math.min(t, tb), f.kind, key, f.text, f.v); } }
    }
  }
  const rows = [...found.values()].sort((a, b) => a.t0 - b.t0 || a.kind.localeCompare(b.kind));
  const lines = rows.map((f) => `${f.t0.toFixed(2)}-${f.t1.toFixed(2)} s  WARN ${f.kind}  shot ${f.id}  ${f.owner}  ${f.text}  (${f.n} sample${f.n > 1 ? "s" : ""})`);
  const mute = libs.filter((l) => { try { const src = readFileSync(l, "utf8"); return !/logArm|attachedArm/.test(src); } catch { return false; } });
  return { rows, lines, nArms, nSamples, mute, blind };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), o = { lib: [], every: 0 }, pos = [];
  for (let i = 0; i < a.length; i++) { if (a[i] === "--lib") o.lib.push(a[++i]); else if (a[i] === "--every") o.every = +a[++i]; else pos.push(a[i]); }
  if (!pos[0]) { console.log("usage: armcheck.mjs <board.mjs> [--lib <lib.mjs> ...] [--every 0.5]"); process.exit(2); }
  const r = await armcheck(pos[0], { every: o.every, libs: o.lib });
  for (const l of r.lines) console.log(l);
  const shots = new Set(r.rows.map((f) => f.id)).size;
  console.log(`armcheck: ${r.rows.length} findings in ${shots} shots (${r.nArms} arms judged in ${r.nSamples} samples${o.every ? `, every ${o.every} s` : ", start/middle/end of each shot"})`);
  if (!r.nArms) console.log("armcheck: NOTE no arm was logged: the board draws none through limbs.mjs (attachedArm / logArm), so nothing was judged");
  if (r.blind.size) console.log(`armcheck: NOTE not judged for CROSS: ${[...r.blind].map(([o, q]) => `${o} ${q.n}x (${q.why})`).join(", ")}. Look at these arms enlarged.`);
  for (const l of r.mute) console.log(`armcheck: NOTE ${l} calls neither attachedArm nor logArm: its own arms are NOT judged`);
  process.exit(0);
}

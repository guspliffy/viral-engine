// cutcheck (3 Dec 2026): continuity ACROSS cuts, before Sol. "Pops at cuts" were in 25 % of Sol's round-1 items (17 videos,
// 28 Nov - 1 Dec). motioncheck's CUT_POP sees only a one-frame spike next to a cut (a doubled figure for two frames); it is blind
// to the common kind, because every cut is a big pixel change anyway: the claw above the temple in 15a is down by the quilt in
// 15b (El Coco FIX 6), the hand high on the post is at tile level after the cut (Mano Peluda FIX 20), the door open in the wide is
// shut in the close-up (Perchta FIX 11), the bowl on the sill is back in Mama's hands (Perchta FIX 19), Mia's palm vanishes
// between cuts (Bloody Mary FIX 19), Coco folded over is upright after the cut (El Coco FIX 7).
// This one reads what the board DRAWS on both sides of each cut (the last frame of a shot, the first of the next) through the
// same logs as armcheck / handcheck / headcheck / contactcheck, and compares what does not depend on the camera.
//   node tools/svg2d/cutcheck.mjs <board.mjs>     (run from the repo root, like the board)
// Findings (one line per cut + kind + thing):
//   CUT_HOLDER    a prop changes holder across the cut (on the sill -> in Mama's hands; leni.R -> perchta.L)
//   CUT_STATE     a prop's state changes across the cut (open -> shut, full -> empty, blue -> orange)
//   CUT_GONE / CUT_NEW  a held prop is gone (or appears) while the hand that held (holds) it is in frame on both sides
//   CUT_POSE      a hand's pose changes across the cut (grip -> open)
//   CUT_REACH     a wrist's height against its own shoulder changes more than REACH_HEADS head heights (above the temple ->
//                 down by the quilt); reverse angles do not change it
//   CUT_TILT      a head's tilt (size of it, so a mirrored reverse angle reads the same) changes more than TILT_DEG
// A cut to a new moment is meant to change things: give the incoming TIMELINE shot `cut: "time"` (a time jump), or mark the
// line "intended: <why>" in PRECHECK.md. Prints WARN lines and a summary; exit 0.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { handPx, armPx, headPx } from "./handcheck.mjs";
import { collect } from "./contactcheck.mjs";

export const REACH_HEADS = 1.2, TILT_DEG = 30, EDGE_IN = 0;
const f2 = (v) => (Math.round(v * 100) / 100).toString();
const inFrame = (p, w, h) => !!p && p[0] >= -EDGE_IN && p[0] <= w + EDGE_IN && p[1] >= -EDGE_IN && p[1] <= h + EDGE_IN;
const holderOf = (p) => (p.held.length ? `held by ${p.held.join("+")}` : p.on ? `on ${p.on}` : p.free ? `free (${p.free})` : "unheld");
const sameHolder = (a, b) => a.held.slice().sort().join() === b.held.slice().sort().join() && (a.held.length ? true : a.on === b.on);

// one side of a cut: props, hands (one per owner, or null when an owner draws two), arms, heads
export function side(raw) {
  const L = collect({ props: raw.props ?? [], surfaces: raw.surfaces ?? [], feet: raw.feet ?? [], hands: raw.hands ?? [] });
  const hands = new Map(); for (const e of raw.hands ?? []) { const h = handPx(e); hands.set(h.owner, hands.has(h.owner) ? null : h); }
  return { props: L.props, hands, arms: (raw.arms ?? []).map(armPx), heads: (raw.heads ?? []).map(headPx) };
}
// how high a hand is against its own shoulder, in head heights (+ = above); null when the arm or a head size is unknown
function reachOf(hand, arms, heads) {
  const arm = arms.filter((a) => a.Wr && Math.hypot(a.Wr[0] - hand.W[0], a.Wr[1] - hand.W[1]) <= Math.max(12, 0.2 * hand.len)).sort((p, q) => (p.owner === hand.owner ? -1 : 0) - (q.owner === hand.owner ? -1 : 0))[0];
  if (!arm?.S || arm.edge) return null;   // an arm from the frame edge has no shoulder to measure against
  const hp = arm.headPx ?? hand.headPx ?? (() => { const hd = heads.find((x) => String(x.owner).split(/[.#:]/)[0] === String(hand.owner).split(/[.#:]/)[0]); return hd ? 2 * hd.rh : null; })();
  return hp ? (arm.S[1] - hand.W[1]) / hp : null;
}

// the last frame of a shot (A) against the first of the next (B) -> findings [{ kind, key, text, v }]
export function judgeCut(A, B, w = 1080, h = 1920) {
  const out = [], visP = (p) => inFrame(p.at, w, h) || inFrame(p.base, w, h);
  for (const a of A.props) {
    const b = B.props.find((q) => q.id === a.id);
    if (b && (visP(a) || visP(b))) {
      if (!sameHolder(a, b) && !(a.free && !b.held.length)) out.push({ kind: "CUT_HOLDER", key: a.id, text: `${holderOf(a)} -> ${holderOf(b)}: show the hand-over, or start the new shot where the old one ended`, v: 1 });
      if (a.state != null && b.state != null && a.state !== b.state) out.push({ kind: "CUT_STATE", key: a.id, text: `${a.state} -> ${b.state} across the cut`, v: 1 });
    }
    const handIn = (S, who) => [...S.hands.values()].some((x) => x && who.some((o) => x.owner === o || String(x.owner).split(".")[0] === o) && inFrame(x.T, w, h));
    if (a.held.length && visP(a) && (!b || !visP(b)) && handIn(A, a.held) && handIn(B, a.held)) out.push({ kind: "CUT_GONE", key: a.id, text: `held by ${a.held.join("+")} before the cut, gone after it while that hand is still in frame`, v: 1 });
  }
  for (const b of B.props) {
    const a = A.props.find((q) => q.id === b.id);
    const handIn = (S, who) => [...S.hands.values()].some((x) => x && who.some((o) => x.owner === o || String(x.owner).split(".")[0] === o) && inFrame(x.T, w, h));
    if (b.held.length && visP(b) && (!a || !visP(a)) && handIn(A, b.held) && handIn(B, b.held)) out.push({ kind: "CUT_NEW", key: b.id, text: `appears in ${b.held.join("+")}'s hand after the cut; that hand was empty in frame before it`, v: 1 });
  }
  for (const [o, a] of A.hands) {
    const b = B.hands.get(o);
    if (!a || !b || !(inFrame(a.T, w, h) && inFrame(b.T, w, h))) continue;
    if (a.pose && b.pose && a.pose !== b.pose) out.push({ kind: "CUT_POSE", key: o, text: `hand ${a.pose} -> ${b.pose} across the cut`, v: 1 });
    const ra = reachOf(a, A.arms, A.heads), rb = reachOf(b, B.arms, B.heads);
    if (ra != null && rb != null && Math.abs(ra - rb) > REACH_HEADS) out.push({ kind: "CUT_REACH", key: o, text: `wrist ${f2(ra)} -> ${f2(rb)} head heights against the shoulder (limit ${REACH_HEADS}): the hand jumps across the cut`, v: Math.abs(ra - rb) });
  }
  for (const a of A.heads) {
    const b = B.heads.find((x) => x.owner === a.owner);
    if (!b || !a.C || !b.C || !inFrame(a.C, w, h) || !inFrame(b.C, w, h)) continue;
    const d = Math.abs(Math.abs(a.rot) - Math.abs(b.rot));
    if (d > TILT_DEG) out.push({ kind: "CUT_TILT", key: a.owner, text: `head tilt ${f2(a.rot)} -> ${f2(b.rot)} deg across the cut (limit ${TILT_DEG})`, v: d });
  }
  return out;
}

function sideAt(S, t) {
  const names = ["__PROPLOG", "__SURFLOG", "__FOOTLOG", "__HANDLOG", "__ARMLOG", "__HEADLOG"];
  for (const n of names) globalThis[n] = [];
  S.draw(t);
  const r = side({ props: globalThis.__PROPLOG, surfaces: globalThis.__SURFLOG, feet: globalThis.__FOOTLOG, hands: globalThis.__HANDLOG, arms: globalThis.__ARMLOG, heads: globalThis.__HEADLOG });
  for (const n of names) globalThis[n] = null;
  return r;
}

export async function cutcheck(boardPath) {
  const S = await import(pathToFileURL(resolve(boardPath)).href);
  if (typeof S.draw !== "function" || !Array.isArray(S.TIMELINE)) throw new Error("board needs draw(time) and TIMELINE");
  if (S.SUBS && "on" in S.SUBS) S.SUBS.on = false;
  const w = S.W ?? 1080, h = S.H ?? 1920, rows = []; let nCuts = 0, nJumps = 0, nThings = 0;
  for (let i = 1; i < S.TIMELINE.length; i++) {
    const p = S.TIMELINE[i - 1], q = S.TIMELINE[i];
    if (q.cut === "time") { nJumps++; continue; }
    const A = sideAt(S, Math.max(p.at, p.end - 0.02)), B = sideAt(S, Math.min(q.end, q.at + 0.02)); nCuts++;
    nThings += A.props.length + A.hands.size + A.heads.length;
    for (const f of judgeCut(A, B, w, h)) rows.push({ ...f, t: q.at, from: p.id, to: q.id });
  }
  const lines = rows.map((f) => `${f.t.toFixed(2)} s  WARN ${f.kind}  cut ${f.from} -> ${f.to}  ${f.key}  ${f.text}`);
  return { rows, lines, nCuts, nJumps, nThings };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const pos = process.argv.slice(2).filter((x) => !x.startsWith("--"));
  if (!pos[0]) { console.log("usage: cutcheck.mjs <board.mjs>"); process.exit(2); }
  const r = await cutcheck(pos[0]);
  for (const l of r.lines) console.log(l);
  console.log(`cutcheck: ${r.rows.length} findings at ${new Set(r.rows.map((f) => f.t)).size} of ${r.nCuts} cuts (${r.nJumps} time jumps skipped)`);
  if (!r.nThings) console.log("cutcheck: NOTE nothing was logged on either side of any cut (logHand / logArm / logHead / logProp), so nothing was judged");
  process.exit(0);
}

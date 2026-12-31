// handcheck (3 Dec 2026, Jonny's "agree" to catching Sol's most common items before Sol): hands, before Sol. Over 17 videos
// (28 Nov - 1 Dec) hands were in 36 % of Sol's round-1 items. Most were a hand with no wrist or arm joined to it ("a floating
// glove", "detached mittens", "a squared-off wrist floating beside the column"), fingertips at the frame edge with the arm out of
// shot ("a spare claw caught on the finial"), an oversized hand, a claw sinking into a face, and a hand that jumps and changes
// shape at once ("the cup hand snaps from a grip at chest height to the lap"). No check saw them. This one reads the hands a
// board DRAWS, as numbers, with no render and no browser, like armcheck and headcheck.
//   node tools/svg2d/handcheck.mjs <board.mjs> [--lib <lib.mjs> ...] [--every 0.5]     (run from the repo root, like the board)
// How: sets globalThis.__HANDLOG, __ARMLOG and __HEADLOG to [], calls the board's draw(t) at every TIMELINE shot's start, middle
// and end (or every --every seconds) and reads what limbs.mjs collected: attachedArm() and mittHand() log their hands; a rig with
// its own hands calls logHand() once per hand (fields in limbs.mjs). Points are screen px after o + p * k.
// Findings (one line per shot + kind + hand; thresholds are the constants below):
//   HAND_ALONE   a hand in frame with no logged arm whose wrist meets it (within max(12 px, 0.2 hand lengths)), not marked
//                arm: true or cover: "<why>": it reads as a loose glove. Join it to a sleeve, or say what hides the wrist.
//   HAND_EDGE    a hand in frame with less than EDGE_ARM hand lengths of its arm inside the frame: fingers at the edge with
//                the arm out of shot. Show the forearm, or keep the hand out of frame.
//   HAND_SIZE    hand length outside SIZE_MIN-SIZE_MAX head heights (the owner's head: the hand's headH, its arm's, or the
//                head logged under the owner's first name part), unless big: true. A figure whose hands are outside in the
//                whole film is ONE finding, shot "*" (its drawing style, looked at once; ownSize in armcheck.mjs).
//   WRIST_BEND   the hand turns more than BEND_DEG from its forearm (elbow -> wrist): a broken wrist.
//   HAND_IN_FACE the fingertip or grip point inside a logged head (0.85 of its size), unless touch.id names that head's owner.
//   HAND_POP     the fingertip moves more than POP_PX, or the hand turns more than TURN_DEG, in 1/12 s inside one shot (hands are
//                matched by owner and order, so only when the owner draws as many hands in both samples: give each hand an owner).
//   HAND_SNAP    the pose changes (grip -> open) while the fingertip moves more than SNAP_PX in the same 1/12 s: a swap, not a grab.
//   HAND_NO_WRIST a rig called logHand() without `wrist`: the hand can't be judged. Give it wrist and tip (28 Dec 2026, Pesta: one such
//                close-up crashed this check, and with it the limb gate, for two composers at once).
// Prints WARN lines and a summary; exit 0 (it warns, a person decides). "intended: <why>" goes in the pre-Sol list like the
// other checks. Libs that draw hands and never log them are listed: those hands are NOT judged.
import { resolve } from "node:path";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { figOf, ownSize, popPartner } from "./armcheck.mjs";

export const JOIN_PX = 12, JOIN_HANDS = 0.2, EDGE_ARM = 0.5, SIZE_MIN = 0.45, SIZE_MAX = 1.2, BEND_DEG = 80, FACE_IN = 0.85;
export const POP_PX = 70, TURN_DEG = 70, SNAP_PX = 35, POP_DT = 1 / 12;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const f2 = (v) => (Math.round(v * 100) / 100).toString();
const scr = (e, p) => (p ? [(e.o?.[0] ?? 0) + p[0] * (e.k ?? 1), (e.o?.[1] ?? 0) + p[1] * (e.k ?? 1)] : null);
const angOf = (a, b) => Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180 / Math.PI;
const turn = (a, b) => { let d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
const first = (o) => String(o ?? "").split(/[.#:]/)[0];

// a logged entry -> screen-space hand { owner, W, T, G, len, ... }
export function handPx(h) {
  const W = scr(h, h.wrist), T = scr(h, h.tip ?? h.wrist), G = scr(h, h.grip ?? h.tip ?? h.wrist);
  return { ...h, W, T, G, len: W ? dist(W, T) : 0, headPx: h.headH ? h.headH * (h.k ?? 1) : null };
}
export function armPx(a) {
  return { ...a, S: scr(a, a.shoulder), E: scr(a, a.elbow), Wr: scr(a, a.wrist), headPx: a.headH ? a.headH * (a.k ?? 1) : null };
}
// length of segment a-b inside the frame rectangle (Liang-Barsky clip)
export function insideLen(a, b, w, h) {
  let t0 = 0, t1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1];
  for (const [p, q] of [[-dx, a[0]], [dx, w - a[0]], [-dy, a[1]], [dy, h - a[1]]]) {
    if (p === 0) { if (q < 0) return 0; continue; }
    const r = q / p; if (p < 0) { if (r > t1) return 0; if (r > t0) t0 = r; } else { if (r < t0) return 0; if (r < t1) t1 = r; }
  }
  return Math.max(0, t1 - t0) * Math.hypot(dx, dy);
}
const inFrame = (p, w, h) => p[0] >= 0 && p[0] <= w && p[1] >= 0 && p[1] <= h;
// a head log -> its centre and radii on screen (logHead's head point is the head's origin; with a jaw, the centre is half a
// head height from the jaw towards the origin)
export function headPx(e) {
  const k = e.k ?? 1, O = scr(e, e.head), J = scr(e, e.jaw), rh = (e.headH ?? 0) * k / 2, rw = (e.headW ?? e.headH ?? 0) * k / 2;
  let C = O;
  if (J && O && rh) { const d = dist(J, O); if (d > 0.2 * rh) C = [J[0] + (O[0] - J[0]) / d * rh, J[1] + (O[1] - J[1]) / d * rh]; }
  return { owner: e.owner, C, rh, rw, rot: e.rot ?? 0 };
}
const inHead = (p, hd) => {
  if (!hd.C || !hd.rh) return false;
  const a = -hd.rot * Math.PI / 180, x = p[0] - hd.C[0], y = p[1] - hd.C[1], u = x * Math.cos(a) - y * Math.sin(a), v = x * Math.sin(a) + y * Math.cos(a);
  return (u / (hd.rw * FACE_IN)) ** 2 + (v / (hd.rh * FACE_IN)) ** 2 < 1;
};

// the arm a hand belongs to: same owner first, then any arm whose wrist meets the hand's wrist
export function matchArm(hand, arms) {
  const tol = Math.max(JOIN_PX, JOIN_HANDS * hand.len);
  const near = arms.filter((a) => a.Wr && dist(a.Wr, hand.W) <= tol).sort((p, q) => dist(p.Wr, hand.W) - dist(q.Wr, hand.W));
  return near.find((a) => a.owner === hand.owner) ?? near[0] ?? null;
}

// hand length in heads of its owner, or null when it is not judged for size (big: true, no head to measure against)
export function handHeads(hand, arm, heads = []) {
  const hd = heads.find((x) => first(x.owner) === first(hand.owner)), own = hand.headPx ?? arm?.headPx ?? (hd ? 2 * hd.rh : null);
  return own && !hand.big && hand.len > 0 ? hand.len / own : null;
}
// one hand in one draw -> findings [{ kind, text, v }]
export function judge(hand, arms = [], heads = [], w = 1080, h = 1920) {
  const out = [];
  if (!hand.W) return [{ kind: "HAND_NO_WRIST", text: "logged without a wrist, so it is NOT judged: give logHand() wrist and tip", v: 1 }];
  if (!(inFrame(hand.W, w, h) || inFrame(hand.T, w, h))) return out;   // a hand out of shot is not judged
  const arm = matchArm(hand, arms), joined = arm || hand.arm === true;
  if (!joined && !hand.cover) out.push({ kind: "HAND_ALONE", text: `no arm meets the wrist at (${f2(hand.W[0])}, ${f2(hand.W[1])}): join it to a sleeve or set cover: "<what hides the wrist>"`, v: hand.len });
  if (arm && !hand.cover && hand.len > 0) {
    const vis = (arm.E ? insideLen(arm.S, arm.E, w, h) + insideLen(arm.E, arm.Wr, w, h) : insideLen(arm.S, arm.Wr, w, h)) / hand.len;
    if (vis < EDGE_ARM) out.push({ kind: "HAND_EDGE", text: `${f2(vis)} hand lengths of arm in frame (limit ${EDGE_ARM}): the hand reads as loose at the edge`, v: -vis });
  }
  const r = handHeads(hand, arm, heads);
  if (r != null) {
    if (r < SIZE_MIN || r > SIZE_MAX) out.push({ kind: "HAND_SIZE", text: `hand ${f2(r)} head heights (limit ${SIZE_MIN}-${SIZE_MAX}; big: true when it is the design)`, v: Math.abs(Math.log(r)) });
  }
  if (arm?.E && hand.len > 0) {
    const b = turn(angOf(arm.E, arm.Wr), angOf(hand.W, hand.T));
    if (b > BEND_DEG) out.push({ kind: "WRIST_BEND", text: `hand turned ${f2(b)} deg from the forearm (limit ${BEND_DEG})`, v: b });
  }
  for (const hd of heads) {
    if (hand.touch?.id != null && first(hand.touch.id) === first(hd.owner)) continue;
    if (inHead(hand.T, hd) || inHead(hand.G, hd)) { out.push({ kind: "HAND_IN_FACE", text: `${inHead(hand.T, hd) ? "fingertip" : "grip"} inside ${hd.owner}'s head (touch: { id: "${hd.owner}" } when it is meant)`, v: 1 }); break; }
  }
  return out;
}

// the same hand in two draws 1/12 s apart -> HAND_POP / HAND_SNAP
export function popJudge(a, b) {
  if (!a.W || !b.W) return [];
  const out = [], d = dist(a.T, b.T), tr = a.len > 0 && b.len > 0 ? turn(angOf(a.W, a.T), angOf(b.W, b.T)) : 0;
  if (d > POP_PX) out.push({ kind: "HAND_POP", text: `fingertip moves ${f2(d)} px in 1/12 s (limit ${POP_PX})`, v: d });
  else if (tr > TURN_DEG) out.push({ kind: "HAND_POP", text: `hand turns ${f2(tr)} deg in 1/12 s (limit ${TURN_DEG})`, v: tr });
  if (a.pose && b.pose && a.pose !== b.pose && d > SNAP_PX) out.push({ kind: "HAND_SNAP", text: `pose ${a.pose} -> ${b.pose} while the fingertip moves ${f2(d)} px in 1/12 s (a swap, not a grab)`, v: d });
  return out;
}

// what one draw(t) logs: hands keyed owner#n, arms, heads (all screen px)
function logsAt(S, t) {
  globalThis.__HANDLOG = []; globalThis.__ARMLOG = []; globalThis.__HEADLOG = [];
  S.draw(t);
  const seen = {}, hands = new Map();
  for (const e of globalThis.__HANDLOG) { const o = e.owner ?? "hand", n = seen[o] = (seen[o] ?? -1) + 1; hands.set(`${o}#${n}`, handPx(e)); }
  const arms = globalThis.__ARMLOG.map(armPx), heads = globalThis.__HEADLOG.map(headPx);
  globalThis.__HANDLOG = globalThis.__ARMLOG = globalThis.__HEADLOG = null;
  return { hands, arms, heads, count: seen };
}

export async function handcheck(boardPath, { every = 0, libs = [] } = {}) {
  const S = await import(pathToFileURL(resolve(boardPath)).href);
  if (typeof S.draw !== "function" || !Array.isArray(S.TIMELINE)) throw new Error("board needs draw(time) and TIMELINE");
  if (S.SUBS && "on" in S.SUBS) S.SUBS.on = false;
  const w = S.W ?? 1080, h = S.H ?? 1920, found = new Map(), sizes = new Map(); let nHands = 0, nSamples = 0;
  const add = (id, t, kind, owner, text, v) => {
    const key = `${id}|${kind}|${owner}`, f = found.get(key) ?? { id, kind, owner, t0: t, t1: t, n: 0, text, v: -Infinity };
    f.t0 = Math.min(f.t0, t); f.t1 = Math.max(f.t1, t); f.n++; if (Math.abs(v) >= f.v) { f.v = Math.abs(v); f.text = text; } found.set(key, f);
  };
  for (const sh of S.TIMELINE) {
    const t0 = sh.at + 0.02, t1 = sh.end - 0.05, ts = [];
    if (t1 <= t0) ts.push((sh.at + sh.end) / 2);
    else if (every > 0) for (let t = t0; t <= t1 + 1e-9; t += every) ts.push(t); else ts.push(t0, (t0 + t1) / 2, t1);
    for (const t of ts) {
      const A = logsAt(S, t); nSamples++;
      for (const [key, hd] of A.hands) {
        const r = hd.W && (inFrame(hd.W, w, h) || inFrame(hd.T, w, h)) ? handHeads(hd, matchArm(hd, A.arms), A.heads) : null, fig = figOf({ owner: key.replace(/#\d+$/, "") });
        if (r != null) sizes.set(fig, [...(sizes.get(fig) ?? []), { h: r, id: sh.id, key, t }]);
        nHands++; for (const f of judge(hd, A.arms, A.heads, w, h)) add(sh.id, t, f.kind, key, f.text, f.v);
      }
      const tb = popPartner(t, sh, S.CUTS);
      if (tb !== null) {
        const B = logsAt(S, tb);
        for (const [key, a] of A.hands) { const o = key.replace(/#\d+$/, ""), b = B.count[o] === A.count[o] ? B.hands.get(key) : null; if (b && a.W && b.W && (inFrame(a.T, w, h) || inFrame(b.T, w, h))) for (const f of popJudge(tb > t ? a : b, tb > t ? b : a)) add(sh.id, Math.min(t, tb), f.kind, key, f.text, f.v); }
      }
    }
  }
  ownSize(found, sizes, { min: SIZE_MIN, max: SIZE_MAX, kind: () => "HAND_SIZE", what: "hands of", span: [S.TIMELINE[0]?.at ?? 0, S.TIMELINE.at(-1)?.end ?? 0] });
  const rows = [...found.values()].sort((a, b) => a.t0 - b.t0 || a.kind.localeCompare(b.kind));
  const lines = rows.map((f) => `${f.t0.toFixed(2)}-${f.t1.toFixed(2)} s  WARN ${f.kind}  shot ${f.id}  ${f.owner}  ${f.text}  (${f.n} sample${f.n > 1 ? "s" : ""})`);
  const mute = libs.filter((l) => { try { const src = readFileSync(l, "utf8"); return /\b(hand|claw|fist|mitt|glove|paw)\w*\s*\(/i.test(src) && !/logHand|attachedArm|mittHand/.test(src); } catch { return false; } });
  return { rows, lines, nHands, nSamples, mute };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), o = { lib: [], every: 0 }, pos = [];
  for (let i = 0; i < a.length; i++) { if (a[i] === "--lib") o.lib.push(a[++i]); else if (a[i] === "--every") o.every = +a[++i]; else pos.push(a[i]); }
  if (!pos[0]) { console.log("usage: handcheck.mjs <board.mjs> [--lib <lib.mjs> ...] [--every 0.5]"); process.exit(2); }
  const r = await handcheck(pos[0], { every: o.every, libs: o.lib });
  for (const l of r.lines) console.log(l);
  const shots = new Set(r.rows.map((f) => f.id)).size;
  console.log(`handcheck: ${r.rows.length} findings in ${shots} shots (${r.nHands} hands judged in ${r.nSamples} samples${o.every ? `, every ${o.every} s` : ", start/middle/end of each shot"})`);
  if (!r.nHands) console.log("handcheck: NOTE no hand was logged: the board draws none through limbs.mjs (attachedArm / mittHand / logHand), so nothing was judged");
  for (const l of r.mute) console.log(`handcheck: NOTE ${l} draws hands and calls neither logHand, attachedArm nor mittHand: its own hands are NOT judged`);
  process.exit(0);
}

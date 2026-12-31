// headcheck (2 Dec 2026, from Perchta / Strigoi 30 Nov / Villisca 2 Dec: "heads not attached to bodies" kept reaching Jonny). Like armcheck.mjs, for heads:
// it reads the heads and necks a board DRAWS as numbers, with no render and no browser.
//   node tools/svg2d/headcheck.mjs <board.mjs> [--lib <lib.mjs> ...] [--fps 12]     (run from the repo root, like the board)
// How: sets globalThis.__HEADLOG = [], calls the board's draw(t) at --fps (default 12) through every TIMELINE shot, and reads what limbs.mjs's
// logHead() collected: attachedNeck() logs every neck it draws when it is given o.owner, and a rig with its own heads calls logHead() once per head
// (fields in limbs.mjs). Sizes are the figure's own units times its k = screen px. A --lib file that draws heads (a function with "head" / "Head" in
// its name) and never calls logHead / attachedNeck is listed under NOT JUDGED. Findings (one WARN line per shot + kind + owner, with the time range):
//   NECK_GAP   the neck top is more than 0.12 head heights from the jaw (the head is off its neck). The neck top is meant to end INSIDE the head
//              (attachedNeck stops it 35 % of the way up), so only the part short of the jaw (along the head's up axis) and the sideways part count
//   NECK_LONG / NECK_SHORT  neck base to jaw over 0.8 / under 0.05 head heights (not judged when the neck is hidden on purpose: collar, hair, hood)
//   HEAD_TILT  the head's rotation differs from the neck's direction (base -> top) by more than 40 deg
//   HEAD_POP   the head origin moves more than 45 px between two samples 1/12 s apart in one shot while the neck base moves less than a third of
//              that (the head jumps alone)
//   NECK_POP   the neck base moves more than 60 px between two samples 1/12 s apart in one shot
//   HAIR_OVER_EYE  a plait or loose strand in the front layer lies over an eye (only for rigs that call limbs.mjs's logHair())
//   HEAD_GHOST a head turned away (112 to 146 deg) STANDS there for 4 samples or more: the shared heads fade the face out over that turn, so a
//              head that stops half way shows a see-through face beside its ear (Bloody Mary, 30 Dec 2026: 4 pictures, no check named it).
//              Turn it to 112 deg or less (the face is there) or 146 and more (only hair). Heads that log `fade` 0..1 are judged
//   HEAD_FRONT (whole film, one line per person) the body is turned 20 deg or more, but the face looks straight out of the picture in over 60 % of
//              those samples, in 3 shots or more. `headYaw` in legend-br-people.mjs is ABSOLUTE, not added to the body's turn: a small headYaw
//              meant as "a little further" turns every face to the viewer. La Llorona (30 Dec 2026) lost a farm render to it; on El Silbon every head faced the viewer
// Pop pairs: each head is paired with the same owner's head in the previous sample by nearest neck base (greedy); an owner whose head count differs
// between the two samples is skipped. A move over half the frame width (540 px) is a planned swap or a hard cut: one NOTE POSE_SWAP line per shot, no WARN.
// Cuts inside one shot (framings A / B): the board's export CUTS = [seconds], as in limbgate; no pop is measured over them (28 Dec 2026, The Demon
// Lover: all 9 warnings were framing cuts). Without CUTS nothing changes.
// Prints WARN lines and a summary; exit 0 (it warns, a person decides). "intended: <why>" goes in the pre-Sol list like the other checks.
import { resolve } from "node:path";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const FRAME_W = 1080, SWAP_FRAC = 0.5, NECK_GAP = 0.12, NECK_LONG = 0.8, NECK_SHORT = 0.05, HEAD_TILT = 40, HEAD_POP = 45, NECK_POP = 60, HAIR_EYE = 0.03, GHOST = [0.08, 0.92], GHOST_N = 4, POP_DT = 1 / 12;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const segDist = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy, u = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)) : 0; return dist(p, [a[0] + dx * u, a[1] + dy * u]); };
const f2 = (v) => (Math.round(v * 100) / 100).toString();

// one head entry -> findings [{ kind, text, v }]
export function judge(h) {
  const out = [], k = h.k ?? 1, { head, jaw, neckTop, neckBase } = h, H = h.headH ? h.headH * k : 0;
  if (H && jaw && neckTop) {
    const a = (h.rot ?? 0) * Math.PI / 180, ux = Math.sin(a), uy = -Math.cos(a), dx = neckTop[0] - jaw[0], dy = neckTop[1] - jaw[1];
    const along = dx * ux + dy * uy, perp = Math.abs(dx * uy - dy * ux), gap = Math.hypot(perp, Math.max(0, -along)) * k;
    if (gap > NECK_GAP * H) out.push({ kind: "NECK_GAP", text: `neck top ${f2(gap)} px from the jaw = ${f2(gap / H)} head heights (limit ${NECK_GAP})`, v: gap / H });
  }
  if (h.fade > GHOST[0] && h.fade < GHOST[1]) out.push({ kind: "HEAD_GHOST", text: `a face ${Math.round(100 * h.fade)} % see-through stands beside the ear of a head turned away: turn it to 112 deg or less, or 146 and more`, v: h.fade });
  if (H && jaw && neckBase && !h.hidden) {
    const len = dist(neckBase, jaw) * k;
    if (len > NECK_LONG * H) out.push({ kind: "NECK_LONG", text: `neck ${f2(len)} px = ${f2(len / H)} head heights (limit ${NECK_LONG})`, v: len / H });
    else if (len < NECK_SHORT * H) out.push({ kind: "NECK_SHORT", text: `neck ${f2(len)} px = ${f2(len / H)} head heights (limit ${NECK_SHORT})`, v: -len / H });
  }
  if (neckBase && neckTop && h.rot != null && dist(neckBase, neckTop) * k > 1) {
    const nd = Math.atan2(neckTop[0] - neckBase[0], -(neckTop[1] - neckBase[1])) * 180 / Math.PI;
    const d = Math.abs(((h.rot - nd + 540) % 360) - 180);
    if (d > HEAD_TILT) out.push({ kind: "HEAD_TILT", text: `head ${f2(h.rot)} deg, neck ${f2(nd)} deg: ${f2(d)} deg apart (limit ${HEAD_TILT})`, v: d });
  }
  let near = null;
  for (const s of h.strands ?? []) for (const e of s.eyes) if (e) for (let i = 0; i < s.pts.length; i++) {
    const d = segDist(e, s.pts[Math.max(0, i - 1)], s.pts[i]) * k - s.w * k; if (H && d < HAIR_EYE * H && (near === null || d < near)) near = d;
  }
  if (near !== null) out.push({ kind: "HAIR_OVER_EYE", text: `a plait or strand in front of the face lies ${near < 0 ? "over" : f2(near) + " px from"} the middle of an eye (limit ${HAIR_EYE} head heights): draw it behind the cheek when the head turns`, v: -near });
  return out;
}

// the same head in two samples 1/12 s apart -> HEAD_POP / NECK_POP findings
export function popJudge(a, b) {
  const out = [], k = a.k ?? 1;
  const dh = a.head && b.head ? dist(a.head, b.head) * k : 0, dn = a.neckBase && b.neckBase ? dist(a.neckBase, b.neckBase) * k : 0;
  if (dh > HEAD_POP && dn < dh / 3) out.push({ kind: "HEAD_POP", text: `head jumps ${f2(dh)} px in 1/12 s while the neck base moves ${f2(dn)} px (limit ${HEAD_POP})`, v: dh });
  if (dn > NECK_POP) out.push({ kind: "NECK_POP", text: `neck base moves ${f2(dn)} px in 1/12 s (limit ${NECK_POP})`, v: dn });
  return out;
}

// people whose body is turned while the face looks out of the picture: A = [{ id: shot, who, yaw, head }] -> [{ who, share, shots, n }]
export const TURNED = 20, FRONT = 1 / 3, FRONT_SHARE = 0.6, FRONT_SHOTS = 3;
export function frontJudge(A) {
  const by = new Map();
  for (const e of A) if (Math.abs(e.yaw) >= TURNED && Math.abs(e.yaw) <= 90) {
    const p = by.get(e.who) ?? by.set(e.who, { n: 0, f: 0, shots: new Set() }).get(e.who), front = Math.abs(e.head) < FRONT * Math.abs(e.yaw);
    p.n++; if (front) { p.f++; p.shots.add(e.id); }
  }
  return [...by].map(([who, p]) => ({ who, share: p.f / p.n, shots: p.shots.size, n: p.n })).filter((r) => r.share > FRONT_SHARE && r.shots >= FRONT_SHOTS);
}

// pair the heads of two samples: per owner, greedy by nearest neck base (so two instances of one owner swapping draw order still pair right);
// an owner whose count differs between the samples is skipped (a figure came or went). A = [{ key, h }] lists, one per sample.
export function matchHeads(A, B) {
  const by = (L) => { const m = new Map(); for (const e of L) { const o = e.h.owner ?? "head"; (m.get(o) ?? m.set(o, []).get(o)).push(e); } return m; };
  const pa = by(A), pb = by(B), out = [];
  for (const [o, la] of pa) {
    const lb = pb.get(o); if (!lb || lb.length !== la.length) continue;
    const c = []; for (const x of la) for (const y of lb) c.push([dist(x.h.neckBase ?? x.h.head, y.h.neckBase ?? y.h.head) * (x.h.k ?? 1), x, y]);
    c.sort((p, q) => p[0] - q[0]); const ua = new Set(), ub = new Set();
    for (const [, x, y] of c) if (!ua.has(x) && !ub.has(y)) { ua.add(x); ub.add(y); out.push([x, y]); }
  }
  return out;
}

// does a cut lie between the two samples (after the first, up to and with the second)?
export const overCut = (a, b, cuts) => (cuts ?? []).some((c) => c > a && c <= b + 1e-9);

// the heads one draw(t) logs, keyed owner#n (n-th head of that owner in the draw)
function headsAt(S, t) {
  globalThis.__HEADLOG = []; globalThis.__FACELOG = [];
  S.draw(t);
  const seen = {}, m = new Map();
  for (const h of globalThis.__HEADLOG) { const o = h.owner ?? "head", n = seen[o] = (seen[o] ?? -1) + 1; m.set(`${o}#${n}`, h); }
  m.faces = globalThis.__FACELOG; globalThis.__HEADLOG = globalThis.__FACELOG = null;
  return m;
}

export async function headcheck(boardPath, { fps = 12, libs = [], frameW = FRAME_W } = {}) {
  const S = await import(pathToFileURL(resolve(boardPath)).href);
  if (typeof S.draw !== "function" || !Array.isArray(S.TIMELINE)) throw new Error("board needs draw(time) and TIMELINE");
  if (S.SUBS && "on" in S.SUBS) S.SUBS.on = false;
  const found = new Map(), swaps = new Map(), faces = []; let nHeads = 0, nSamples = 0;
  const add = (id, t, kind, owner, text, v) => {
    const key = `${id}|${kind}|${owner}`, f = found.get(key) ?? { id, kind, owner, t0: t, t1: t, n: 0, text, v: -Infinity };
    f.t0 = Math.min(f.t0, t); f.t1 = Math.max(f.t1, t); f.n++; if (Math.abs(v) >= f.v) { f.v = Math.abs(v); f.text = text; } found.set(key, f);
  };
  const dt = 1 / fps;
  for (const sh of S.TIMELINE) {
    const t0 = sh.at + 0.02, t1 = sh.end - 0.02, ts = [];
    if (t1 <= t0) ts.push((sh.at + sh.end) / 2); else for (let t = t0; t <= t1 + 1e-9; t += dt) ts.push(t);
    let prev = null;
    for (const t of ts) {
      const A = headsAt(S, t); nSamples++; for (const e of A.faces) faces.push({ id: sh.id, ...e });
      for (const [key, h] of A) { nHeads++; for (const f of judge(h)) add(sh.id, t, f.kind, key, f.text, f.v); }
      if (prev && t - prev.t < dt * 1.5 && !overCut(prev.t, t, S.CUTS)) for (const [x, y] of matchHeads([...prev.A].map(([key, h]) => ({ key, h })), [...A].map(([key, h]) => ({ key, h })))) {
        const key = y.key, p = x.h, h = y.h, k = h.k ?? 1, mv = Math.max(h.neckBase && p.neckBase ? dist(p.neckBase, h.neckBase) * k : 0, h.head && p.head ? dist(p.head, h.head) * k : 0);
        if (mv > SWAP_FRAC * frameW) { const n = swaps.get(sh.id) ?? swaps.set(sh.id, { t0: prev.t, t1: t, owners: new Set(), v: 0 }).get(sh.id); n.t0 = Math.min(n.t0, prev.t); n.t1 = Math.max(n.t1, t); n.owners.add(h.owner ?? key); n.v = Math.max(n.v, mv); continue; }
        for (const f of popJudge(p, h)) { add(sh.id, prev.t, f.kind, key, f.text, f.v); add(sh.id, t, f.kind, key, f.text, f.v); }
      }
      prev = { t, A };
    }
  }
  for (const f of frontJudge(faces)) found.set(`*|HEAD_FRONT|${f.who}`, { id: "*", kind: "HEAD_FRONT", owner: f.who, t0: S.TIMELINE[0].at, t1: S.TIMELINE.at(-1).end, n: f.n, v: f.share,
    text: `turned body, but the face looks out of the picture in ${Math.round(f.share * 100)} % of the samples (${f.shots} shots): headYaw is absolute, add the body's yaw` });
  const rows = [...found.values()].filter((f) => f.kind !== "HEAD_GHOST" || f.n >= GHOST_N).sort((a, b) => a.t0 - b.t0 || a.kind.localeCompare(b.kind));
  const lines = rows.map((f) => `${f.t0.toFixed(2)}-${f.t1.toFixed(2)} s  WARN ${f.kind}  shot ${f.id}  ${f.owner}  ${f.text}  (${f.n} sample${f.n > 1 ? "s" : ""})`);
  const notes = [...swaps].map(([id, n]) => `${n.t0.toFixed(2)}-${n.t1.toFixed(2)} s  NOTE POSE_SWAP  shot ${id}  ${[...n.owners].join(", ")}  moves up to ${f2(n.v)} px in 1/12 s (over ${SWAP_FRAC} frame width = ${frameW * SWAP_FRAC}): a planned swap or a hard cut inside the shot, not judged as a pop`);
  const drawsHead = /function\s+\w*[hH]ead\w*|\b\w*[hH]ead\w*\s*=\s*(?:async\s*)?(?:\(|function|\w+\s*=>)/;
  const mute = libs.filter((l) => { try { const src = readFileSync(l, "utf8"); return drawsHead.test(src) && !/logHead|attachedNeck/.test(src); } catch { return false; } });
  return { rows, lines, notes, nHeads, nSamples, mute };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), o = { lib: [], fps: 12 }, pos = [];
  for (let i = 0; i < a.length; i++) { if (a[i] === "--lib") o.lib.push(a[++i]); else if (a[i] === "--fps") o.fps = +a[++i]; else pos.push(a[i]); }
  if (!pos[0]) { console.log("usage: headcheck.mjs <board.mjs> [--lib <lib.mjs> ...] [--fps 12]"); process.exit(2); }
  const r = await headcheck(pos[0], { fps: o.fps, libs: o.lib });
  for (const l of r.lines) console.log(l);
  for (const l of r.notes) console.log(l);
  const shots = new Set(r.rows.map((f) => f.id)).size;
  console.log(`headcheck: ${r.rows.length} findings in ${shots} shots (${r.nHeads} heads judged in ${r.nSamples} samples at ${o.fps} fps)`);
  if (!r.nHeads) console.log("headcheck: NOTE no head was logged: the board draws none through limbs.mjs (attachedNeck with owner / logHead), so nothing was judged");
  for (const l of r.mute) console.log(`headcheck: NOT JUDGED ${l} draws heads and calls neither logHead nor attachedNeck`);
  process.exit(0);
}

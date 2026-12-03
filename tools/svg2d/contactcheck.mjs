// contactcheck (3 Dec 2026, Jonny's "agree" to catching Sol's most common items before Sol): props, hands and feet in contact,
// before Sol. Over 17 videos (28 Nov - 1 Dec) prop contacts were in 33 % of Sol's round-1 items and sliding feet in 13 %: a hand
// next to the cup instead of on it, a bowl that jumps from hands to a waist (Perchta FIX 4), a chimney with sky under it (FIX 12),
// a sock gliding with no hand (Mano Peluda FIX 8), a goose foot at mattress height (Perchta FIX 7), a figure sliding in a held
// mid-step pose (Perchta FIX 6, El Coco FIX 9). framecheck's probe props were never filled (every board returns props: []), so
// this one reads what the board DRAWS, like armcheck / headcheck / handcheck: no render, no browser.
//   node tools/svg2d/contactcheck.mjs <board.mjs> [--lib <lib.mjs> ...] [--every 0.25]     (run from the repo root)
// How: sets globalThis.__PROPLOG, __SURFLOG, __FOOTLOG and __HANDLOG to [], calls draw(t) every --every seconds (0.25) in each
// TIMELINE shot plus once 1/12 s later, and reads lib/contacts.mjs's logProp / logSurface / logFoot and limbs.mjs's logHand.
// Findings (one line per shot + kind + thing; thresholds are the constants below):
//   GRIP_GAP      a held prop's grip point more than max(GRIP_PX, GRIP_HANDS hand lengths) from the holding hand's grip point
//   HELD_NO_HAND  a prop in frame names a hand owner in heldBy, and no hand of that owner is drawn
//   REACH_SHORT   a hand with reach: "<prop>" stays more than REACH_HANDS hand lengths short of it for REACH_S seconds or more
//   PROP_FLOAT / PROP_SINK  a prop's base more than TOL_PX above / below the surface it is on
//   OFF_EDGE      a prop's base past the end of its surface
//   NO_SUPPORT    a prop in frame that is not held, not on a surface and not free: nothing holds it up
//   PROP_SLIDE    a prop on a surface, held by no one, moves along it more than SLIDE_PX in 1/12 s (it glides on its own)
//   PROP_POP      a prop that is not free moves more than POP_PX in 1/12 s
//   FOOT_FLOAT / FOOT_SINK  a planted foot more than TOL_PX above / below its floor
//   FOOT_SLIDE    a foot planted in both samples moves along its floor more than FOOT_SLIDE_PX in 1/12 s
//   FOOT_GLIDE    a figure's feet travel more than GLIDE_PX along the floor in 1/12 s with no foot planted in either sample
//   SURFACE_MISSING  a prop or foot names a surface that this draw did not log
// Surfaces move with the camera, so slides are measured along the surface, not on the screen: a pan is not a slide.
// Prints WARN lines and a summary; exit 0 (it warns, a person decides). "intended: <why>" goes in the pre-Sol list.
import { resolve } from "node:path";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const GRIP_PX = 8, GRIP_HANDS = 0.12, REACH_HANDS = 0.25, REACH_S = 1.0, TOL_PX = 6, EDGE_PX = 4, SLIDE_PX = 4, POP_PX = 80;
export const FOOT_SLIDE_PX = 3, GLIDE_PX = 6, POP_DT = 1 / 12;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const f2 = (v) => (Math.round(v * 100) / 100).toString();
const scr = (e, p) => (p ? [(e.o?.[0] ?? 0) + p[0] * (e.k ?? 1), (e.o?.[1] ?? 0) + p[1] * (e.k ?? 1)] : null);
const inFrame = (p, w, h) => !!p && p[0] >= 0 && p[0] <= w && p[1] >= 0 && p[1] <= h;
const first = (o) => String(o ?? "").split(/[.#:]/)[0];

// a point against a surface line a -> b: { up: px above the line (screen up = +), s: px along it from a, out: px past an end }
export function onSurface(p, sf) {
  const dx = sf.b[0] - sf.a[0], dy = sf.b[1] - sf.a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  let nx = uy, ny = -ux; if (ny > 0) { nx = -nx; ny = -ny; }   // the normal that points up the screen
  const rx = p[0] - sf.a[0], ry = p[1] - sf.a[1], s = rx * ux + ry * uy;
  return { up: rx * nx + ry * ny, s, out: s < 0 ? -s : s > L ? s - L : 0 };
}
const surf = (e) => ({ ...e, a: scr(e, e.a), b: scr(e, e.b) });
const prop = (e) => ({ ...e, at: scr(e, e.at), base: scr(e, e.base ?? e.at), grip: scr(e, e.grip ?? e.at), held: [].concat(e.heldBy ?? []).filter(Boolean) });
const foot = (e) => ({ ...e, at: scr(e, e.at) });
const hand = (e) => { const W = scr(e, e.wrist), T = scr(e, e.tip ?? e.wrist); return { ...e, W, T, G: scr(e, e.grip ?? e.tip ?? e.wrist), len: dist(W, T) }; };
const owns = (h, who) => h.owner === who || (!/[.#:]/.test(who) && first(h.owner) === who);

// one draw's logs -> findings [{ kind, key, text, v }] (REACH_SHORT is returned as kind "REACH" with the gap, judged over time)
export function judge(L, w = 1080, h = 1920) {
  const out = [], S = new Map(L.surfaces.map((s) => [s.id, s]));
  for (const p of L.props) {
    const vis = inFrame(p.at, w, h) || inFrame(p.base, w, h);
    if (!vis) continue;
    if (p.held.length) {
      const hs = L.hands.filter((x) => p.held.some((who) => owns(x, who)));
      if (!hs.length) out.push({ kind: "HELD_NO_HAND", key: p.id, text: `heldBy ${p.held.join(", ")} but no such hand is drawn`, v: 1 });
      else {
        const best = hs.map((x) => ({ x, d: dist(x.G, p.grip) })).sort((a, b) => a.d - b.d)[0], lim = Math.max(GRIP_PX, GRIP_HANDS * best.x.len);
        if (best.d > lim) out.push({ kind: "GRIP_GAP", key: p.id, text: `grip ${f2(best.d)} px from ${best.x.owner}'s hand (limit ${f2(lim)})`, v: best.d });
      }
    }
    if (p.on) {
      const sf = S.get(p.on);
      if (!sf) out.push({ kind: "SURFACE_MISSING", key: p.id, text: `on "${p.on}", which this draw did not log (logSurface)`, v: 1 });
      else if (!p.held.length) {
        const r = onSurface(p.base, sf);
        if (r.up > TOL_PX) out.push({ kind: "PROP_FLOAT", key: p.id, text: `base ${f2(r.up)} px above ${p.on} (limit ${TOL_PX})`, v: r.up });
        else if (r.up < -TOL_PX) out.push({ kind: "PROP_SINK", key: p.id, text: `base ${f2(-r.up)} px into ${p.on} (limit ${TOL_PX})`, v: -r.up });
        if (r.out > EDGE_PX) out.push({ kind: "OFF_EDGE", key: p.id, text: `base ${f2(r.out)} px past the end of ${p.on}`, v: r.out });
      }
    } else if (!p.held.length && !p.free) out.push({ kind: "NO_SUPPORT", key: p.id, text: `not held, not on a surface, not free: nothing holds it up (on: / heldBy: / free: "<why>")`, v: 1 });
  }
  for (const x of L.hands) if (x.reach) {
    const p = L.props.find((q) => q.id === x.reach);
    if (p) out.push({ kind: "REACH", key: `${x.owner}>${p.id}`, gap: dist(x.G, p.grip), lim: REACH_HANDS * x.len });
  }
  for (const f of L.feet) if (f.planted && f.on && inFrame(f.at, w, h)) {
    const sf = S.get(f.on);
    if (!sf) { out.push({ kind: "SURFACE_MISSING", key: f.key, text: `on "${f.on}", which this draw did not log (logSurface)`, v: 1 }); continue; }
    const r = onSurface(f.at, sf);
    if (r.up > TOL_PX) out.push({ kind: "FOOT_FLOAT", key: f.key, text: `planted foot ${f2(r.up)} px above ${f.on} (limit ${TOL_PX})`, v: r.up });
    else if (r.up < -TOL_PX) out.push({ kind: "FOOT_SINK", key: f.key, text: `planted foot ${f2(-r.up)} px into ${f.on} (limit ${TOL_PX})`, v: -r.up });
  }
  return out;
}

// the same draw 1/12 s apart (A earlier, B later) -> PROP_SLIDE, PROP_POP, FOOT_SLIDE, FOOT_GLIDE
export function popJudge(A, B, w = 1080, h = 1920) {
  const out = [], SA = new Map(A.surfaces.map((s) => [s.id, s])), SB = new Map(B.surfaces.map((s) => [s.id, s]));
  const along = (p, on, SX) => (on && SX.get(on) ? onSurface(p, SX.get(on)).s : null);
  for (const a of A.props) {
    const b = B.props.find((q) => q.id === a.id);
    if (!b || !(inFrame(a.at, w, h) || inFrame(b.at, w, h)) || a.free || b.free) continue;
    const d = dist(a.at, b.at);
    if (d > POP_PX) { out.push({ kind: "PROP_POP", key: a.id, text: `moves ${f2(d)} px in 1/12 s (limit ${POP_PX}; free: "<why>" when it flies)`, v: d }); continue; }
    if (!a.held.length && !b.held.length && a.on && a.on === b.on) {
      const sa = along(a.base, a.on, SA), sb = along(b.base, b.on, SB);
      if (sa != null && sb != null && Math.abs(sb - sa) > SLIDE_PX) out.push({ kind: "PROP_SLIDE", key: a.id, text: `slides ${f2(Math.abs(sb - sa))} px along ${a.on} in 1/12 s with no hand on it (limit ${SLIDE_PX})`, v: Math.abs(sb - sa) });
    }
  }
  const owners = new Set(A.feet.map((f) => first(f.owner)));   // a figure's feet: "leni.L" and "leni.R" are both leni's
  for (const o of owners) {
    const fa = A.feet.filter((f) => first(f.owner) === o), fb = B.feet.filter((f) => first(f.owner) === o);
    if (fa.length !== fb.length || !fa.some((f) => inFrame(f.at, w, h))) continue;
    let moved = 0, n = 0;
    fa.forEach((x, i) => {
      const y = fb[i], sa = along(x.at, x.on, SA), sb = along(y.at, y.on, SB);
      if (sa == null || sb == null || x.on !== y.on) return;
      const m = Math.abs(sb - sa); moved += m; n++;
      if (x.planted && y.planted && m > FOOT_SLIDE_PX) out.push({ kind: "FOOT_SLIDE", key: x.key, text: `planted foot slides ${f2(m)} px along ${x.on} in 1/12 s (limit ${FOOT_SLIDE_PX})`, v: m });
    });
    if (n && moved / n > GLIDE_PX && !fa.some((f) => f.planted) && !fb.some((f) => f.planted)) out.push({ kind: "FOOT_GLIDE", key: o, text: `feet travel ${f2(moved / n)} px along the floor in 1/12 s with no foot planted (limit ${GLIDE_PX}): a slide, not a step`, v: moved / n });
  }
  return out;
}

// what one draw(t) logs, in screen px
export function collect(raw) {
  const seen = {}, feet = raw.feet.map(foot).map((f) => { const o = f.owner ?? "foot", n = seen[o] = (seen[o] ?? -1) + 1; return { ...f, owner: o, key: `${o}#${n}` }; });
  return { props: raw.props.map(prop), surfaces: raw.surfaces.map(surf), feet, hands: raw.hands.map(hand) };
}
function logsAt(S, t) {
  globalThis.__PROPLOG = []; globalThis.__SURFLOG = []; globalThis.__FOOTLOG = []; globalThis.__HANDLOG = [];
  S.draw(t);
  const L = collect({ props: globalThis.__PROPLOG, surfaces: globalThis.__SURFLOG, feet: globalThis.__FOOTLOG, hands: globalThis.__HANDLOG });
  globalThis.__PROPLOG = globalThis.__SURFLOG = globalThis.__FOOTLOG = globalThis.__HANDLOG = null;
  return L;
}

export async function contactcheck(boardPath, { every = 0.25, libs = [] } = {}) {
  const S = await import(pathToFileURL(resolve(boardPath)).href);
  if (typeof S.draw !== "function" || !Array.isArray(S.TIMELINE)) throw new Error("board needs draw(time) and TIMELINE");
  if (S.SUBS && "on" in S.SUBS) S.SUBS.on = false;
  const w = S.W ?? 1080, h = S.H ?? 1920, found = new Map(); let nProps = 0, nFeet = 0, nSamples = 0;
  const add = (id, t, kind, key, text, v) => {
    const k = `${id}|${kind}|${key}`, f = found.get(k) ?? { id, kind, key, t0: t, t1: t, n: 0, text, v: -Infinity };
    f.t0 = Math.min(f.t0, t); f.t1 = Math.max(f.t1, t); f.n++; if (Math.abs(v) >= f.v) { f.v = Math.abs(v); f.text = text; } found.set(k, f);
  };
  for (const sh of S.TIMELINE) {
    const t0 = sh.at + 0.02, t1 = sh.end - 0.05, ts = [], reach = new Map();
    if (t1 <= t0) ts.push((sh.at + sh.end) / 2); else for (let t = t0; t <= t1 + 1e-9; t += every) ts.push(t);
    for (const t of ts) {
      const A = logsAt(S, t); nSamples++; nProps += A.props.length; nFeet += A.feet.length;
      const short = new Set();
      for (const f of judge(A, w, h)) {
        if (f.kind !== "REACH") { add(sh.id, t, f.kind, f.key, f.text, f.v); continue; }
        if (f.gap <= f.lim) continue;
        short.add(f.key); const r = reach.get(f.key) ?? { from: t, gap: 0 }; r.gap = Math.max(r.gap, f.gap); reach.set(f.key, r);
        if (t - r.from + every >= REACH_S - 1e-9) {
          const txt = `the hand stays up to ${f2(r.gap)} px short of it for ${f2(t - r.from + every)} s or more (limit ${REACH_S} s): touch it, or cut sooner`;
          if (!r.flag) { r.flag = true; add(sh.id, r.from, "REACH_SHORT", f.key, txt, r.gap); }
          add(sh.id, t, "REACH_SHORT", f.key, txt, r.gap);
        }
      }
      for (const k of [...reach.keys()]) if (!short.has(k)) reach.delete(k);
      const tb = t + POP_DT <= sh.end - 0.01 ? t + POP_DT : t - POP_DT;
      if (tb > sh.at + 0.005) { const B = logsAt(S, tb); for (const f of tb > t ? popJudge(A, B, w, h) : popJudge(B, A, w, h)) add(sh.id, Math.min(t, tb), f.kind, f.key, f.text, f.v); }
    }
  }
  const rows = [...found.values()].sort((a, b) => a.t0 - b.t0 || a.kind.localeCompare(b.kind));
  const lines = rows.map((f) => `${f.t0.toFixed(2)}-${f.t1.toFixed(2)} s  WARN ${f.kind}  shot ${f.id}  ${f.key}  ${f.text}  (${f.n} sample${f.n > 1 ? "s" : ""})`);
  const mute = libs.filter((l) => { try { return !/logProp|logFoot|logSurface|holdProp|plantFeet|restOn/.test(readFileSync(l, "utf8")); } catch { return false; } });
  return { rows, lines, nProps, nFeet, nSamples, mute };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), o = { lib: [], every: 0.25 }, pos = [];
  for (let i = 0; i < a.length; i++) { if (a[i] === "--lib") o.lib.push(a[++i]); else if (a[i] === "--every") o.every = +a[++i]; else pos.push(a[i]); }
  if (!pos[0]) { console.log("usage: contactcheck.mjs <board.mjs> [--lib <lib.mjs> ...] [--every 0.25]"); process.exit(2); }
  const r = await contactcheck(pos[0], { every: o.every, libs: o.lib });
  for (const l of r.lines) console.log(l);
  console.log(`contactcheck: ${r.rows.length} findings in ${new Set(r.rows.map((f) => f.id)).size} shots (${r.nProps} props and ${r.nFeet} feet judged in ${r.nSamples} samples, every ${o.every} s)`);
  if (!r.nProps && !r.nFeet) console.log("contactcheck: NOTE nothing was logged: the board draws no prop or foot through lib/contacts.mjs (logProp / logFoot / logSurface), so nothing was judged");
  for (const l of r.mute) console.log(`contactcheck: NOTE ${l} logs no prop, foot or surface: its contacts are NOT judged`);
  process.exit(0);
}

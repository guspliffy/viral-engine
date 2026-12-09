// needcheck (crime base, Dec 2026; from the 6 Dec audit: Banco Río 12A's phone pickup passed every check because no check ever SAW
// the phone or the hand on it). A shot that depends on a contact DECLARES it, and this check must observe it on every frame:
//   TIMELINE entry: { id, at, end, ..., needs: [
//     { id: "pickup", kind: "grip", hand: "clerk.R", prop: "receiver", from: 0.8, to: 2.2 },   // shot-local seconds
//     { id: "rests", kind: "rest", prop: "phone", on: "desk", from: 0, to: 0.8 },
//     { id: "planted", kind: "foot", foot: "clerk.L", on: "floor", from: 0, to: 2.2 },
//     { id: "behind", kind: "grip", hand: "clerk.L", prop: "cup", from: 0, to: 1, offscreen: "the hand is under the desk" } ] }
// Every frame in [at + from, at + to] (30 fps) gets one state per need:
//   OK          both sides observed (logHand / logProp / logFoot / logSurface: the libs log what they DRAW) and in contact
//   WRONG       both observed, not in contact (grip: hand grip to prop grip > max(8 px, 0.12 hand lengths); rest / foot: > 6 px off)
//   UNMEASURED  a side was not observed: the drawing does not log it, or it was not drawn. This BLOCKS like WRONG: a contact
//               nobody measured is an unresolved shot, never a pass.
//   OFFSCREEN   declared off screen (offscreen: "<why>"), or both sides observed outside the frame
//   node tools/svg2d/needcheck.mjs <board.mjs> [--fps 30]       exit 0 all OK / OFFSCREEN, 1 any WRONG or UNMEASURED, 2 tool error
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { onSurface } from "./contactcheck.mjs";

export const GRIP_PX = 8, GRIP_HANDS = 0.12, TOL_PX = 6;
const scr = (e, p) => (p ? [(e.o?.[0] ?? 0) + p[0] * (e.k ?? 1), (e.o?.[1] ?? 0) + p[1] * (e.k ?? 1)] : null);
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const inF = (p, W, H) => !!p && p[0] >= 0 && p[0] <= W && p[1] >= 0 && p[1] <= H;
const surfS = (e) => ({ ...e, a: scr(e, e.a), b: scr(e, e.b) });

// one need against one frame's logs -> { state, d, why }
export function judgeNeed(nd, L, W = 1080, H = 1920) {
  if (nd.offscreen) return { state: "OFFSCREEN", why: String(nd.offscreen) };
  if (nd.kind === "grip") {
    const h = L.hands.filter((e) => e.owner === nd.hand).pop(), p = L.props.filter((e) => e.id === nd.prop).pop();
    const hg = h && scr(h, h.grip), pg = p && scr(p, p.grip ?? p.at);
    if (!hg || !pg) return { state: "UNMEASURED", why: `${!hg ? `hand ${nd.hand}` : ""}${!hg && !pg ? " + " : ""}${!pg ? `prop ${nd.prop}` : ""} not observed` };
    if (!inF(hg, W, H) && !inF(pg, W, H)) return { state: "OFFSCREEN", why: "both outside the frame" };
    const hl = h.tip && h.wrist ? dist(scr(h, h.wrist), scr(h, h.tip)) : 0, lim = Math.max(GRIP_PX, GRIP_HANDS * hl), d = dist(hg, pg);
    return d <= lim ? { state: "OK", d } : { state: "WRONG", d, why: `grip gap ${d.toFixed(1)} px (limit ${lim.toFixed(1)})` };
  }
  if (nd.kind === "rest" || nd.kind === "foot") {
    const e = nd.kind === "rest" ? L.props.filter((q) => q.id === nd.prop).pop() : L.feet.filter((q) => q.owner === nd.foot).pop();
    const s = L.surfaces.filter((q) => q.id === nd.on).pop(), pt = e && scr(e, nd.kind === "rest" ? e.base ?? e.at : e.at);
    if (!pt || !s) return { state: "UNMEASURED", why: `${!pt ? `${nd.kind === "rest" ? "prop " + nd.prop : "foot " + nd.foot}` : ""}${!pt && !s ? " + " : ""}${!s ? `surface ${nd.on}` : ""} not observed` };
    if (!inF(pt, W, H)) return { state: "OFFSCREEN", why: "outside the frame" };
    const r = onSurface(pt, surfS(s)), d = Math.abs(r.up);
    return d <= TOL_PX && r.out <= 4 ? { state: "OK", d } : { state: "WRONG", d, why: `${r.up > 0 ? "above" : "below"} ${nd.on} by ${d.toFixed(1)} px${r.out > 4 ? `, ${r.out.toFixed(0)} px past its end` : ""}` };
  }
  return { state: "UNMEASURED", why: `unknown kind ${nd.kind}` };
}

export async function check(S, { fps = 30 } = {}) {
  const W = S.W ?? 1080, H = S.H ?? 1920, rows = [];
  for (const s of S.TIMELINE) for (const nd of s.needs ?? []) {
    const a = s.at + (nd.from ?? 0), b = Math.min(s.end - 1e-6, s.at + (nd.to ?? s.end - s.at)), tally = {}, bad = [];
    for (let t = a; t <= b + 1e-9; t += 1 / fps) {
      globalThis.__PROPLOG = []; globalThis.__SURFLOG = []; globalThis.__FOOTLOG = []; globalThis.__HANDLOG = [];
      S.draw(t);
      const r = judgeNeed(nd, { props: globalThis.__PROPLOG, surfaces: globalThis.__SURFLOG, feet: globalThis.__FOOTLOG, hands: globalThis.__HANDLOG }, W, H);
      tally[r.state] = (tally[r.state] ?? 0) + 1;
      if (r.state === "WRONG" || r.state === "UNMEASURED") bad.push(`${t.toFixed(3)} ${r.state} ${r.why}`);
    }
    globalThis.__PROPLOG = globalThis.__SURFLOG = globalThis.__FOOTLOG = globalThis.__HANDLOG = null;
    rows.push({ shot: s.id, need: nd.id ?? `${nd.kind}`, kind: nd.kind, a, b, tally, bad });
  }
  return rows;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const args = process.argv.slice(2), board = args.find((x) => !x.startsWith("--")), fi = args.indexOf("--fps");
  if (!board) { console.log("usage: node tools/svg2d/needcheck.mjs <board.mjs> [--fps 30]"); process.exit(2); }
  let S; try { S = await import(pathToFileURL(resolve(board)).href); } catch (e) { console.log(`needcheck: cannot load ${board}: ${e.message}`); process.exit(2); }
  if (!Array.isArray(S.TIMELINE) || typeof S.draw !== "function") { console.log(`needcheck: ${board} exports no TIMELINE / draw`); process.exit(2); }
  const rows = await check(S, { fps: fi >= 0 ? +args[fi + 1] : 30 });
  if (!rows.length) { console.log("needcheck: no shot declares needs (nothing to verify)"); process.exit(0); }
  let blocking = 0;
  for (const r of rows) {
    const st = Object.entries(r.tally).map(([k, v]) => `${k} ${v}`).join(", "), blk = (r.tally.WRONG ?? 0) + (r.tally.UNMEASURED ?? 0);
    blocking += blk;
    console.log(`${r.a.toFixed(2)}-${r.b.toFixed(2)} s  ${blk ? "FAIL" : "ok  "} NEED  shot ${r.shot}  ${r.need} (${r.kind})  ${st}`);
    for (const l of r.bad.slice(0, 4)) console.log(`      ${l}`);
    if (r.bad.length > 4) console.log(`      ... ${r.bad.length - 4} more frames`);
  }
  console.log(`needcheck: ${rows.length} needs, ${blocking} blocking frames`);
  process.exit(blocking ? 1 : 0);
}

// The Lusca: THE FLAT SCENE COMPOSER (S0b, 21 Dec 2026): shots 20B-21 (RIM), 24-37 (FLAT, FLAT-E, CLEAR, SPLIT with shelf) + the no-people frames 7, 13 (UNDER), 22, 23 (SHAFT).
// One call gives a slice the finished frame body: sea at x.view (breath, lamp, mood of the kit), creature, rope, people, light, grade, vignette, grain, in the right order.
// ============================== USAGE ==============================
//   import { scene } from "../../../../tools/svg2d/lib/legend-lusca-scene-flat.mjs";           // DRAFT: the full header is written when the frames are proven
//   draw: (t, x) => scene(x, t, { boy: {...}, papa: {...}, lusca: (c) => ({ back, mid, over, front }), rope: {...}, extra: { back, mid, front, light }, shake })
import * as LU from "./legend-lusca-look.mjs";
import * as LP from "./legend-lusca-plan.mjs";
import * as SEA from "./legend-lusca-sea.mjs";
import { boat as makeBoat } from "./legend-lusca-boat.mjs";
import { between, rope as ropeSvg, wristLoop } from "./legend-lusca-rope.mjs";
import { drawLayered } from "./folklore/stock/layers.mjs";

const { M, E } = LU, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), n = (v) => +v.toFixed(2);
const FLATS = new Set(["FLAT", "FLAT-E", "CLEAR"]);

// runs fn and returns [result, the heads drawn meanwhile] (stock drawStock logs each head to globalThis.__HEADLOG when a gate set it; we borrow it when it is not set)
function withHeads(fn) {
  const own = !Array.isArray(globalThis.__HEADLOG); if (own) globalThis.__HEADLOG = [];
  const L = globalThis.__HEADLOG, i0 = L.length; let r; try { r = fn(); } finally { /* keep the log for the gates */ }
  const heads = L.slice(i0); if (own) delete globalThis.__HEADLOG; return [r, heads];
}

// the thin lit edge of a figure: the figure sits in <defs> once; the edge = what is left of its alpha after shifting it by (dx, dy): a strip on the side facing the light
function edgeLight(id, dx, dy, col, op, clip = "") {
  const f = LU.uid("rl");
  return `<filter id="${f}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feOffset in="SourceAlpha" dx="${n(-dx)}" dy="${n(-dy)}" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out" result="e"/><feGaussianBlur in="e" stdDeviation="${n(Math.max(0.6, Math.hypot(dx, dy) * 0.3))}" result="b"/><feFlood flood-color="${col}"/><feComposite in2="b" operator="in"/></filter>`
    + `<g ${clip} opacity="${n(op)}"><use href="#${id}" filter="url(#${f})"/></g>`;
}

export function scene(x, t, o = {}) {
  const V = x.view, base = V.base, S = SEA.sea(base, t, { ...V.o, ...(o.sea ?? {}) }), cam = S.cam, flat = FLATS.has(base);
  const sc = V.scale, k = (p) => LP.HH * cam.project([p[0], p[1], p[2] ?? 0]).s;
  const ctx = {
    S, cam, x, t, base,
    k, pt: (p) => { const q = cam.project([p[0], p[1], p[2] ?? 0]); return [q.x, q.y]; },
    feet: (p) => { const q = cam.project([p[0], p[1], LP.sandH(p[0], p[1])]); return [q.x, q.y]; },
    under: (svg, oo = {}) => SEA.under(svg, S, t, oo), cut: (svg, oo = {}) => SEA.cut(S, svg, { t, ...oo }),
    b: null,
  };
  // ---- the boat (RIM 20B-21; SHAFT 22: tiny, empty)
  let B = null;
  if (o.boat) { const bo = o.boat === true ? {} : o.boat; B = makeBoat(cam, bo.pose ?? x.pose, t, { light: x.lantern, ...(bo.opts ?? {}) }); ctx.b = B; }
  // ---- the creature
  const L = { back: "", mid: "", over: "", front: "", ...(o.lusca?.(ctx) ?? {}) };
  // ---- the people
  const ppl = [], heads = [], pic = {};
  for (const who of ["boy", "papa"]) {
    const spec = o[who]; if (!spec) continue;
    const st = (spec.state ?? spec)(ctx); if (!st) continue;
    const person = spec.person ?? spec.state?.person ?? spec.person, wet = spec.wet ?? x.wet;
    const pose = { ...st.pose, wet };
    const [svg, hs] = withHeads(() => drawLayered(person, pose, st.at, { ...(spec.draw ?? {}) }));
    pic[who] = { person, pose, at: st.at, st, svg };
    for (const h of hs) if (!h.owner || h.owner === person.owner) heads.push(h);
    let s = svg;
    if (spec.water !== false && flat) {
      const pp = spec.p ?? LP.PLACES.HOLD, w = (st.at.k ?? 100) * 0.7;
      const id = LU.uid("pp"); s = `<defs><g id="${id}">${svg}</g></defs>` + ctx.cut(`<use href="#${id}"/>`, { p: pp, x0: (st.at.x ?? 540) - (spec.w ?? w), x1: (st.at.x ?? 540) + (spec.w ?? w), ...(spec.cut ?? {}) });
      if (o.rim !== false) {
        const side = spec.light ?? o.light ?? { dir: [-1, -0.4], col: E.moonRim, op: 0.55 }, wlp = S.wlAt(pp), top = 0, kk = st.at.k ?? 100;
        s += edgeLight(id, side.dir[0] * kk * 0.035, side.dir[1] * kk * 0.035, side.col, side.op, `clip-path="url(#${LU.uid("rc")})"`).replace(/clip-path="url\(#[^)]+\)"/, "");
      }
    }
    ppl.push({ who, s });
  }
  for (const h of heads) { const px = h.head?.[0] ?? 0, py = h.head?.[1] ?? 0, r = (h.headH ?? 100) * 0.5; if (sc) x.face(sc[1] + (px - sc[1]) * sc[0], sc[2] + (py - sc[2]) * sc[0], r * sc[0]); else x.face(px, py, r); }
  // ---- the rope
  let rp = { back: "", front: "" };
  if (o.rope !== false && pic.boy && pic.papa && t < 71.4) {
    const ro = o.rope ?? {}, A = { person: pic.boy.person, pose: pic.boy.pose, at: pic.boy.at }, P = { person: pic.papa.person, pose: pic.papa.pose, at: pic.papa.at };
    if (typeof ro === "function") rp = ro(ctx, A, P);
    else rp = between(A, "R", P, "L", t, { avoid: heads.map((h) => ({ x: h.head[0], y: h.head[1], r: (h.headH ?? 100) * 0.5 })), ...ro });
  }
  // ---- the frame, back to front
  let svg = S.back + S.water + (o.extra?.back ?? "") + (B ? B.back + B.inside : "") + L.back + rp.back + L.mid + (o.extra?.mid ?? "")
    + ppl.map((p) => p.s).join("") + rp.front + L.over + (B ? B.front : "") + L.front + S.mid + (o.extra?.front ?? "") + S.front;
  if (o.shake) { const a = o.shake; svg = `<g transform="translate(${n(a * Math.sin(41 * t))} ${n(a * Math.sin(53 * t + 1))})">${svg}</g>`; }
  svg = x.wrap(svg);
  const light = S.light + (B?.glow ?? "") + (o.extra?.light ?? "");
  return svg + `<g style="mix-blend-mode:screen">${light}</g>` + LU.grade() + LU.vignette() + LU.grain(Math.round(t * 30));
}

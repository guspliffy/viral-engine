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
import { limbsOf, segmentOf } from "./legend-joro-thread.mjs";
import { drawLayered } from "./folklore/stock/layers.mjs";

const { M, E } = LU, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), n = (v) => +v.toFixed(2);
const FLATS = new Set(["FLAT", "FLAT-E", "CLEAR"]);

// the stock figure's outlines are sampled to 0.1 px (a kneeling Papa at k 200 weighs 295 KB, 281 of it path data): whole pixels cost nothing the eye can see and take a quarter off
const lighten = (svg) => svg.replace(/ d="([^"]*)"/g, (m, d) => ` d="${d.replace(/-?\d+\.\d+/g, (v) => { const r = Math.round(+v); return r === 0 ? "0" : String(r); })}"`);

// runs fn and returns [result, the heads drawn meanwhile] (stock drawStock logs each head to globalThis.__HEADLOG when a gate set it; we borrow it when it is not set)
function withHeads(fn) {
  const own = !Array.isArray(globalThis.__HEADLOG); if (own) globalThis.__HEADLOG = [];
  const L = globalThis.__HEADLOG, i0 = L.length; let r; try { r = fn(); } finally { /* keep the log for the gates */ }
  const heads = L.slice(i0); if (own) delete globalThis.__HEADLOG; return [r, heads];
}

// the thin lit edge of a figure: the figure sits in <defs> once (id); the edge = what is left of its alpha after shifting it AWAY from the light by (dx, dy) px: a strip on the side facing the light
function edgeLight(id, dx, dy, col, op, yMax) {
  const f = LU.uid("rl"), c = LU.uid("rc");
  return `<filter id="${f}" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB"><feOffset in="SourceAlpha" dx="${n(-dx)}" dy="${n(-dy)}" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out" result="e"/><feGaussianBlur in="e" stdDeviation="${n(Math.max(0.5, Math.hypot(dx, dy) * 0.3))}" result="b"/><feFlood flood-color="${col}"/><feComposite in2="b" operator="in"/></filter>`
    + `<clipPath id="${c}"><rect x="-1500" y="-1500" width="4000" height="${n(yMax + 1500)}"/></clipPath><g clip-path="url(#${c})" opacity="${n(op)}"><use href="#${id}" filter="url(#${f})"/></g>`;
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------
export function scene(x, t, o = {}) {
  const V = x.view, base = V.base, S = SEA.sea(base, t, { shelf: x.shot === 37 ? 1 : 0, ...V.o, ...(o.sea ?? {}) }), cam = S.cam, sc = V.scale, kind = FLATS.has(base) && base !== "CLEAR" ? "cut" : base === "CLEAR" ? "under" : base === "SPLIT" ? "split" : "dry";
  const ctx = {
    S, cam, x, t, base, b: null,
    k: (p) => LP.HH * cam.project([p[0], p[1], p[2] ?? 0]).s,
    pt: (p) => { const q = cam.project([p[0], p[1], p[2] ?? 0]); return [q.x, q.y]; },
    feet: (p) => { const q = cam.project([p[0], p[1], LP.sandH(p[0], p[1])]); return [q.x, q.y]; },
    under: (svg, oo = {}) => SEA.under(svg, S, t, oo), cut: (svg, oo = {}) => SEA.cut(S, svg, { t, ...oo }),
  };
  // ---- the boat (RIM 20B-21; UNDER 7, 13; SHAFT 22: tiny and empty)
  let B = null;
  if (o.boat) { const bo = o.boat === true ? {} : o.boat; B = makeBoat(cam, bo.pose ?? x.pose, t, { light: x.lantern, ...(bo.opts ?? {}) }); ctx.b = B; }
  // ---- the people's states first (the creature may need their limbs: ctx.seg), then the creature, then the drawing
  const pic = {};
  for (const who of ["boy", "papa"]) {
    const spec = o[who]; if (!spec) continue;
    const st = spec.state(ctx); if (!st) continue;
    pic[who] = { spec, st, person: spec.person, pose: { ...st.pose, wet: spec.wet ?? x.wet }, at: st.at };
  }
  ctx.pic = pic;
  ctx.seg = (w, name, oo) => segmentOf(limbsOf(pic[w].person, pic[w].pose, pic[w].at), name, oo);   // a shin / forearm segment { a, b, r } in px: ctx.seg("papa", "shinL", { frac: [1, 0.4] })
  const L = { back: "", mid: "", over: "", front: "", ...(o.lusca?.(ctx) ?? {}) }, ex = (typeof o.extra === "function" ? o.extra(ctx) : o.extra) ?? {};
  const ppl = [], heads = []; let belowSvg = "";
  for (const who of Object.keys(pic)) {
    const { spec, st, person, pose, at } = pic[who], kk = at.k ?? 100;
    const lod = spec.lod ?? (kk > 330 ? Math.round(kk / 110) : 1);   // a figure drawn big (an insert, k > 330) is drawn at k / lod and scaled up: the stock's k-gated ticks and curls fall away, the frame stays light
    const [svg0, hs] = withHeads(() => spec.drawn ? spec.drawn(person, pose, at, st) : lod > 1 ? `<g transform="scale(${lod})">${drawLayered(person, pose, { ...at, x: at.x / lod, y: at.y / lod, k: kk / lod }, spec.draw ?? {})}</g>` : drawLayered(person, pose, at, spec.draw ?? {}));
    for (const h of hs) if (!h.owner || h.owner === person.owner) heads.push(lod > 1 && !spec.drawn ? { ...h, head: h.head.map((v) => v * lod), headH: h.headH * lod, headW: h.headW * lod } : h);
    const mode = spec.mode ?? kind, id = LU.uid("pp"), def = `<defs><g id="${id}">${spec.round === false || lod > 1 ? svg0 : lighten(svg0)}</g></defs>`, use = `<use href="#${id}"/>`;
    let s;
    if (mode === "cut") {
      const pp = spec.p ?? SEA.unproject(S, at.x, at.y, LP.sandH(...LP.PLACES.HOLD)).slice(0, 2), w = spec.w ?? kk * 0.7;
      s = def + ctx.cut(use, { p: pp, x0: at.x - w, x1: at.x + w, h: Math.max(120, at.y - S.wlAt(pp)(at.x) + 40), ...(spec.cut ?? {}) });
      if (o.rim !== false) { const d = spec.light ?? o.light ?? { dir: [S.at.moon && S.at.moon.x < at.x ? -1 : 1, -0.3], col: E.moonRim, op: 0.5 }; s += edgeLight(id, d.dir[0] * kk * 0.03, d.dir[1] * kk * 0.03, d.col, d.op, S.wl(at.x) - 1); }
    } else if (mode === "under") s = def + ctx.under(use, { ...(spec.under ?? {}) });
    else if (mode === "split") { s = def + use; belowSvg += ctx.under(use, { still: true, tint: 0.3 }); }
    else s = def + use;
    ppl.push({ who, s });
  }
  for (const h of heads) { const px = h.head?.[0] ?? 0, py = h.head?.[1] ?? 0, r = (h.headH ?? 100) * 0.5; if (sc) x.face(sc[1] + (px - sc[1]) * sc[0], sc[2] + (py - sc[2]) * sc[0], r * sc[0]); else x.face(px, py, r); }
  // ---- the rope: both people until 71.40 (his RIGHT wrist to Papa's LEFT); after: the 4 cm stub on his right loop (+ Papa's loose end), unless the slice's own function / false
  let rp = { back: "", front: "" };
  const A = pic.boy && { person: pic.boy.person, pose: pic.boy.pose, at: pic.boy.at }, P = pic.papa && { person: pic.papa.person, pose: pic.papa.pose, at: pic.papa.at }, ro = o.rope ?? {};
  if (ro === false) { /* none */ } else if (typeof ro === "function") rp = ro(ctx, A, P) ?? rp;
  else if (A && P && t < 71.4) rp = between(A, "R", P, "L", t, { avoid: heads.map((h) => ({ x: h.head[0], y: h.head[1], r: (h.headH ?? 100) * 0.5 })), ...ro });
  else if (t >= 71.4 && (A || P)) {
    if (A) { const lp = wristLoop(A.person, A.pose, A.at, "R"), k = A.at.k ?? 100, len = 0.157 * k, d = ro.stubDir ?? [-0.5, 0.86]; rp.back += lp.back; rp.front += lp.front + ropeSvg([lp.start, [lp.start[0] + d[0] * len, lp.start[1] + d[1] * len]], "cutEnd", t, { k, seed: 5 }); }
    if (P && ro.end !== false) { const lp = wristLoop(P.person, P.pose, P.at, "L"), k = P.at.k ?? 100, to = ro.end ?? S.at.hole ? [S.at.hole.x, S.at.hole.y] : [lp.start[0], lp.start[1] + 200]; rp.back += lp.back; rp.front += lp.front + ropeSvg([lp.start, to], "slack", t, { k, sag: 40 }); }
  }
  // ---- the frame, back to front
  let svg;
  const people = ppl.map((p) => p.s).join(""), over = rp.front + L.over + (B ? B.front : "") + L.front;
  if (kind === "split") {
    const sp = o.split ?? {}, above = (typeof sp.above === "function" ? sp.above(ctx) : sp.above ?? "") + rp.back + people + over, below = (typeof sp.below === "function" ? sp.below(ctx) : sp.below ?? "") + belowSvg;
    svg = S.back + S.water + (ex.back ?? "") + S.mid + SEA.split(above, below, t, { sea: S }) + (ex.mid ?? "") + (ex.front ?? "") + S.front;
  } else svg = S.back + S.water + (ex.back ?? "") + (B ? B.back + B.inside : "") + L.back + rp.back + L.mid + (ex.mid ?? "") + people + over + S.mid + (ex.front ?? "") + S.front;
  if (o.shake) { const a = o.shake; svg = `<g transform="translate(${n(a * Math.sin(41 * t))} ${n(a * Math.sin(53 * t + 1))})">${svg}</g>`; }
  svg = x.wrap(svg);
  const light = S.light + (B?.glow ?? "") + (ex.light ?? "");
  return svg + `<g style="mix-blend-mode:screen">${light}</g>` + LU.grade() + LU.vignette() + LU.grain(Math.round(t * 30));
}

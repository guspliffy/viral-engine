// THE TIGER GRANDMOTHER ("What are you eating, Grandma?"): head, neck, body, shadow. G1, 26 Dec 2026.
// ============================== USAGE ==============================
//   import * as TL from "../../legend-tg-look.mjs"; import * as GR from "./tg-gran.mjs";      TL.resetIds(); TL.mood(...) first, as always
//   const g = GR.gran({ pose, view, ...state })  -> { back, front, svg (= back + front), at }      her hands and forearms (T1) go on top, starting at at.cuffL / at.cuffR
//     view   a name out of TP.VIEWS: x, y, k (HEAD CENTRE on the screen, k = px hairline -> chin) come from there; x, y, k given by hand win
//     pose   "sit"  1, 24, 36: from the front; o.cut = screen y of the quilt (default TP quilt), nothing of her is drawn below it
//            "back" 4, 5: her crooked back to us. o.turn 0..1 brings the head round over the shoulder; at 1 it stands, full front, at x, y; o.headBy [dx, dy (in k), size] = the head alone comes nearer on its long neck (5B)
//            "down" 21, 22: upside down over the rail. o.u 0 (out of the picture) .. 1 (at x, y). `back` (jacket, shoulders) belongs BEHIND the rail, `front` (head) before it
//            "loom" 38: over the children; shoulders fill the frame, black below     "dark" 33: only shawl, eye points, smile; the rest melts away
//            "lean" 6, 7, 16: small, front, half behind others (light version)        "near" 2, 3, 22, 35: the head and what the frame shows of the shoulders
//   const h = GR.head({ x, y, k, ...state })     -> { back, front, svg, at }  the head alone (back = shawl and hair behind the neck)
//   const s = GR.shadow({ x, y, k, jaw, ears: [L, R] 0..1 }) -> svg   6: her silhouette on the wall; x, y, k from TP.VIEWS.SHADOW.shadow
//   STATE (all optional, all pure numbers; the same for head() and gran())
//     yaw -60..60 (+ = her nose to the viewer's right)   pitch -25..25 (+ = looks down)   roll deg, clockwise (down: 180 by itself)   hang 0..1 (default by roll: hair, shawl ends, cheeks fall down the SCREEN)
//     lid 0 shut with pleasure .. .35 slit .. 1 open: black socket, one amber point    lidR = only the eye on the viewer's right (2)    look [x, y] -1..1 moves the points, in screen directions
//     jaw 0..1 = x.chew.open    pulse 0..1 = x.chew.pulse    (lips shut: the two together roll the chin sideways like a cow's)     cheek 0..1 the ball, ALWAYS on the viewer's right (side -1 = left); pulse makes it jump 18 %, jaw rolls it down and forward, both 0 = it stands still
//     smile 0..1    open 0..1 (jaw twice too long)    lips 0..1 (22: pushed forward)    talk 0..1     stripes .25 .. 1 (TP.STATE)
//     under 0..1 (default by mood) lamp from below .. 0 moon from the upper left       shawl 1 over the head .. 0 on the shoulders     ears default = 1 - shawl   earL, earR -1 (laid back) .. 1
//     lag [x, y] -1..1  how far hair, fringe and shawl ends trail behind a move: lag: GR.lagOf((t) => [x, y], t, k)        fine 0..1 detail (default by k)
//   at (screen px): mouth lipL lipR chin cheek eyeL eyeR crown knot (the thread starts here) shoulderL shoulderR [x, y];  cuffL cuffR [x, y, half width, direction deg of the arm]   L / R = viewer's side
//   A push or drift: one <g> round everything. down: draw svg whole BEHIND rail and slats (at u 1 nothing of her head reaches the rail).
//   READY CALLS per shot: tg-gran-proof.mjs, table CALLS.
import * as TL from "../../legend-tg-look.mjs";
import * as TP from "../../legend-tg-plan.mjs";
import { makeFace, paintFace, precise, clamp, lerp, sm, rnd, soft, hard, brush, blade, fill, clip, curve, outline, rim } from "./tg-gran-face.mjs";
import { hood, hair, ears, knot, flowers } from "./tg-gran-cloth.mjs";
import { body, way, shade } from "./tg-gran-body.mjs";
import { follow } from "../stock/life.mjs";
import { logHead } from "../../limbs.mjs";
const { M, E, mix } = TL;
const place = (o) => { const v = o.view ? TP.VIEWS[o.view].gran : [540, 700, 330]; return { ...o, x: o.x ?? v[0], y: o.y ?? v[1], k: o.k ?? v[2] }; };
export const wayOf = way;   // where the head is while it comes round (shot 4): { x, y (in k), yaw, roll }
export function lagOf(f, t, k = 400) { const now = f(t), w = follow(f, t, { hz: 1.15, damp: .42 }); return [0, 1].map((i) => clamp((w[i] - now[i]) / k * 1.6, -1, 1)); }
function state(o) {
  o = place(o); const roll = ((o.roll ?? 0) % 360 + 360) % 360, c = Math.cos(roll * Math.PI / 180), md = TL.moodNow(), lampy = (md.a === "lamp" ? 1 - md.u : 0) + (md.b === "lamp" ? md.u : 0), shawl = clamp(o.shawl ?? 1), jaw = o.jaw ?? 0, pulse = o.pulse ?? 0;
  const S = { yaw: 0, pitch: 0, look: [0, 0], smile: 0, open: 0, lips: 0, talk: 0, cheek: 1, lid: 0, stripes: .25, lag: [0, 0], crumbs: 0, lite: o.pose === "lean", earL: 0, earR: 0, ...o, roll, jaw, pulse, shawl, under: clamp(o.under ?? lampy), ears: clamp(o.ears ?? sm(.62, .2, shawl)) };
  S.fall = o.hang === undefined ? clamp(c * 2.2, -1, 1) : 1 - 2 * o.hang; S.B = (o.side ?? 1) * (c < 0 ? -1 : 1); S.sway = o.sway ?? (.75 * pulse - .5 * jaw) * S.B; S.fine = o.fine ?? clamp((S.k - 440) / 420); return S;
}
export function head(o) {
  const S = state(o); precise(S.lite ? 999 : S.k); const f = makeFace(S), H = hood(f), over = S.shawl > .55, P = (x, y, z = .3) => { const p = f.P3(x, y, z); return [p[0], p[1]]; }, F = (x, v) => f.F(x, v).slice(0, 2), sd = f.cr < 0 ? -1 : 1;
  { const j = P(0, .44, 0), c = j, q = P(0, .8, -.1); if (o.log !== false) logHead({ owner: "gran", head: [S.x, S.y], rot: S.roll > 180 ? S.roll - 360 : S.roll, headH: S.k, headW: S.k * .76, jaw: j, neckTop: c, neckBase: q, k: 1, view: "front", hidden: S.shawl > .3 }); }
  // her hair comes out from under the hood, then falls over it
  let hs = hair(f).front; if (over) { if (S.fall > 0) { const id = TL.uid("hr"), low = [[-1.6, -.14], [0, -.14], [1.6, -.14], [1.6, 2.4], [-1.6, 2.4]].map((q) => [S.x + (q[0] * f.cr - q[1] * f.sr) * S.k, S.y + (q[0] * f.sr + q[1] * f.cr) * S.k]); hs = `<g id="${id}">${hs}</g>${H.front}${clip(hard(low), `<use href="#${id}"/>`)}`; } else hs = H.front + hs; }
  const back = over ? H.back : H.front, front = ears(f) + (over ? H.behind : "") + paintFace(f) + (over ? H.cast : "") + hs + (over ? f.side ?? "" : "") + knot(f);
  if (H.away) { const at = { crown: P(0, -.68, 0), knot: P(0, .605, .24) }; for (const n of ["mouth", "lipL", "lipR", "chin", "cheek", "eyeL", "eyeR"]) at[n] = F(0, .2); const nosy = Math.abs(S.yaw) < 128 ? paintFace(f) + hair(f).front + knot(f) : ""; return { back: nosy, front: H.back, svg: nosy + H.back, at, f, S }; }
  const at = { mouth: F(f.mx0, .2351), lipL: F(f.mx0 - f.mw * sd, .235), lipR: F(f.mx0 + f.mw * sd, .235), chin: F(0, .5), cheek: P(f.Cb[0], f.Cb[1], f.Cb[2] + f.R), eyeL: F(-.158 * sd, -.073), eyeR: F(.158 * sd, -.073), crown: P(0, -.68, 0), knot: P(0, .605, .24) };
  return { back, front, svg: back + front, at, f, S };
}
export function gran(o) {
  const pose = o.pose ?? "sit", down = pose === "down", q = place(o), DARKER = pose === "dark" ? dim() : null;
  let O = { ...q, roll: (o.roll ?? 0) + (down ? 180 : 0) }, extra = {};
  if (pose === "back") { const w0 = way(clamp(o.turn ?? 1)), hb = o.headBy, w = hb ? { ...w0, x: w0.x + hb[0], y: w0.y + hb[1], s: w0.s * (hb[2] ?? 1) } : w0; O = { ...O, x: q.x + w.x * q.k, y: q.y + w.y * q.k, k: q.k * w.s, yaw: (o.yaw ?? 0) + w.yaw, roll: O.roll + w.roll }; extra.way = w; }
  if (down) { const u = clamp(o.u ?? 1); O.y = q.y - (1 - u) * 2.75 * q.k; }
  const S = state(O), h = head(O), b = body(pose, { ...S, ...extra, x: pose === "back" ? q.x : S.x, y: pose === "back" ? q.y : S.y, k: q.k, turn: o.turn ?? 1, head: h }), at = { ...h.at, ...b.at };
  if (DARKER) DARKER();
  let back = b.back + h.back, front = h.front; if (b.over) { back = b.back; front = b.over(h); }
  const cut = o.cut ?? (o.view && pose === "sit" ? [].concat(TP.VIEWS[o.view].quilt ?? 2200)[0] : null); if (cut) { const id = TL.uid("ct"), c = (z) => (z ? `<g clip-path="url(#${id})">${z}</g>` : ""); back = `<clipPath id="${id}"><rect x="-200" y="-400" width="1500" height="${Math.round(cut + 400)}"/></clipPath>` + c(back); front = c(front); }
  return { back, front, svg: back + front, at };
}
// the dark swallows her: every colour of hers sinks, the shawl less, the teeth hardly. Returns the way back
function dim() { const keep = { ...M }, deep = { shawl: .5, shawlL: .42, shawlS: .62, shawlD: .8, petal: .62, tooth: .22, toothL: .1, toothS: .4 }; for (const k of ["gskin", "gskinL", "gskinS", "gskinD", "stripe", "glip", "gum", "gumL", "tongue", "mouth", "hair", "hairL", "hairS", "jac", "jacL", "jacS", "jacD", "patch", "patchS", "earIn", "earF", ...Object.keys(deep)]) M[k] = mix(M[k], E.hole, deep[k] ?? (k.startsWith("hair") ? .8 : .9)); const r0 = E.rim; E.rim = mix(r0, E.hole, .72); return () => { for (const k in keep) M[k] = keep[k]; E.rim = r0; }; }
export function shadow(o) { return shade(place(o)); }

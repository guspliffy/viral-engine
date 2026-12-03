// Lake Bodom 2.5D plate shots, TENT INTERIOR rows 4 / 10 / 15 / 16 (builder, 3 Dec 2026). Same pattern as bodom-p25-shots.mjs (rows 1 / 11 are the
// models; its helpers H are imported read-only). Spec: storyboards/series/crime/bodom/PLATES-PLAN.md rows 4 / 10 / 15 / 16 + SHOT-SPEC-P1.md.
// Deterministic: seeds from ids, no clock, no Math.random.
//
// ---------------------------------------------------------------- USAGE (the director reads this, not the code)
//   import { SHOTS, shotFrame, shotDur } from "../lib/bodom-p25-tent.mjs";
//   draw(t) { return shotFrame(4, t); }      // -> one 1080x1920 <svg> frame, t in shot seconds 0..SHOTS[id].s ; shotFrame(id, t, { bg: "magenta" }) for the hole check
// Rows (SHOTS[id] = { plate, s (seconds, real lengths), light, d, keys, jolts, people, order, fx }, same fields as bodom-p25-shots.mjs):
//   4   p01 dawn tent, 3.40 s. Canvas wall with two forearm + clenched-fist shadows (armShape: sleeve narrowing to the wrist, cuff line, 3 knuckles, thumb; 500 px each): they cross at 0.2 / 0.6 / 1.1 (3-frame smears),
//       strike INTO the wall at 0.3 (right arm) and 1.2 (left arm): the canvas paths bulge + shake (decay 0.2 s), camera jolts +12 px at 0.3 / 1.2,
//       the lantern (plate paths, rotated about the ridge hook) swings up to 14 deg and dies down 1.65-2.35. Seppo's bag (near, navy) + his bag foot
//       as a code mound in front of the lens (depth 1.6): both jerk at 0.5 and 0.9, still from 1.65. The four lie as in row 1, bags pulled up over
//       the faces (spec: no faces). 1.65-2.35 the arms withdraw down off the wall; 2.35 a cold slit opens (0.35 s) where the 2nd strike bulged,
//       cold light lies across the bags. Push 1.28 -> 1.36 (ease soft).
//   10  p02 night tent, lamp on, 2.45 s. The four asleep as in row 11 (same placements, shared olive blanket, no shoes close-up), a slow push from a little
//       wider than row 11 (z 1.16 -> 1.26). The lantern goes OUT at 1.8 s over 3 frames: lamp glow + moths off, the plate relit dark blue (Q.relight with
//       the flap's moonlit lake kept as the only light), the people's light mixed dusk -> night. Stars + lake glints stay.
//   15  p01 dawn tent, 1.60 s. Nils asleep large (head ~300 px) on the left, K1's shadow (killerOutline "stand") slides right to left behind his head
//       at an even speed; 0.9 a lock of hair stirs, 1.2 eyeballs move under the lids. Camera trucks right (the shadow lags: canvas d < near), tiny push.
//   16  p01 dawn tent, 2.05 s. Anja large (head ~330 px, 3/4, hands hidden in her bag) lower right; K1 slows to a stop by 0.3, still to 0.8, then the
//       right arm rises to the fist above its head by 1.9 ("raise"); Anja: lids open 1.0-1.15, irises roll up 1.3, shock 1.5, then nothing moves.
//       Camera tilts down from the bent shadow to Anja, push.
// Sizes: 4 forearms 500 px, bag foot mound ~600 px wide; 10 faces ~165 px at the end; 15 Nils 300 px; 16 Anja 330 px.
import { H, SHOTS as S0 } from "./bodom-p25-shots.mjs";
import { LIGHT as LS3 } from "./crime-bodom-sets3.mjs";
import { killerOutline } from "./crime-bodom-hk-cast.mjs";
import { teenHead, LIGHT } from "./crime-bodom-hk-people.mjs";
import { shape, ink, mix } from "./oldcel.mjs";

const { Q, clamp, ez, f2, hash, breathOf, bagLow, lit, plateOf, placed, PLATE_INK, INKC, BAG } = H;
const TAU = 2 * Math.PI, sin = Math.sin, cos = Math.cos;
const lerp = (a, b, u) => a + (b - a) * u;
const bump = (t, a, b) => { const u = (t - a) / (b - a); return u <= 0 || u >= 1 ? 0 : sin(Math.PI * u); };

// the four as in row 1 (placements copied from SHOTS[1], D1 order from the lake wall), per shot overrides below
const row1 = (over = {}) => S0[1].people.map((p) => ({ ...p, body: { ...p.body }, ...(over[p.id] || {}), ...(over[p.id]?.body ? { body: { ...p.body, ...over[p.id].body } } : {}) }));
const ORDER1 = S0[1].order;

// ---------------------------------------------------------------- the rows
const KEEP = [], JOLT = (at) => ({ at, amp: 12, hz: 6, decay: 7, dir: 90 });
export const SHOTS = {
  4: {
    plate: "p01", s: 3.40, light: "tentDawn",
    d: { far: 0.85, mid: 0.92, near: 1.0, fg: 1.15 },   // as row 1 (plate d far .6 / fg 1.6 showed backfill ghosts); the bag foot mound carries its own d 1.6
    keys: [[0, 0.42, 0.44, 1.28], [3.4, 0.38, 0.42, 1.36]],
    jolts: [JOLT(0.3), JOLT(1.2)],
    // faces under the bags (spec NOT: no faces): the bag top rides up over the face, only hair shows above it
    people: row1({ maila: { hd: 168, body: { dy: -0.78 * 168 } }, nils: { hd: 172, body: { dy: -0.78 * 172 } }, seppo: { hd: 175, body: { dy: -0.78 * 175 } }, anja: { hd: 166, body: { dy: -0.78 * 166 } } }),
    order: ORDER1,
    fx: { arms: { A: [400, 975], B: [530, 975], scale: 0.95, ang: 24 }, jerks: [0.5, 0.9], strikes: [{ at: 0.3, arm: "B" }, { at: 1.2, arm: "A" }], slitAt: 2.35, foot: { screen: [800, 1990], w: 380, h: 215 } },
  },
  10: {
    plate: "p02", s: 2.45, light: "dusk",
    d: S0[11].d, relayer: S0[11].relayer,
    keys: [[0, 0.52, 0.44, 1.16], [2.45, 0.55, 0.44, 1.26]],
    people: S0[11].people.map((p) => ({ ...p })), blanket: S0[11].blanket, order: S0[11].order,
    fx: { lamp: true, moths: true, stars: true, flapRipples: true, out: 1.8 },
  },
  15: {
    plate: "p01", s: 1.60, light: "tentDawn",
    d: { far: 0.75, mid: 0.85, near: 1.0, fg: 1.2 },   // canvas lags the near layer (parallax), the plan's d far .6 / fg 1.6 ghosts on the truck
    keys: [[0, 0.44, 0.50, 1.42], [1.6, 0.50, 0.50, 1.46]],
    people: row1({ maila: { hd: 184 }, nils: { hd: 184, yaw: -4, tilt: -2, o: { }, body: { rot: 1 } }, seppo: { hd: 184 }, anja: { hd: 184 } }),
    order: ORDER1,
    fx: { shadow: { pose: "stand", x0: 560, v: -236, hipY: 953, scale: 0.65 }, hair: 0.9, eyes: 1.2 },
  },
  16: {
    plate: "p01", s: 2.05, light: "tentDawn",
    d: { far: 0.75, mid: 0.85, near: 1.0, fg: 1.2 },
    keys: [[0, 0.58, 0.40, 1.30, "soft"], [1.21, 0.63, 0.52, 1.42], [2.05, 0.635, 0.525, 1.44]],   // plan keys, times scaled 2.2 -> 2.05
    people: row1({ maila: { hd: 184 }, nils: { hd: 184 }, seppo: { hd: 184 }, anja: { hd: 200, x: 0.81, y: 0.60, yaw: 38, tilt: 12, body: { rot: -5, shadeSide: 1 } } }),
    order: ORDER1,
    fx: { shadow: { pose: "raise", xStop: 300, slow: 40, hipY: 953, scale: 0.75, bend: 8 }, anjaEyes: true, },
  },
};
export const shotDur = (id) => SHOTS[id].s;

// ---------------------------------------------------------------- shared bits
const CANVAS_CLIP = (id, inner) => `<defs><clipPath id="${id}"><path d="M0,0H941V953H0Z"/></clipPath></defs><g clip-path="url(#${id})">${inner}</g>`;
const noBlur = (s) => s.replace(/<filter[^>]*>[\s\S]*?<\/filter>/g, "").replace(/ filter="url\(#[^)]*\)"/g, "");
const SH = LS3.DAWN.shadow;   // cold indigo, never black

// own people draw (rows 4 / 15 / 16 need per-person head overlays / eye acting): same order walk as H.peopleSvg
function peopleOf(S, P, t, extra = {}) {
  const by = Object.fromEntries(S.people.map((p) => [p.id, p]));
  return S.order.map(([id, part]) => {
    const pr = by[id];
    if (part === "head") return extra.head?.[id] ? extra.head[id](pr, t) : H.headSvg(S, pr, P, t, S.light);
    if (part === "hand") return H.handSvg(S, pr, P, t, S.light, S.people);
    return H.bodySvg(S, pr, P, t, S.light, S.people);
  }).join("");
}
// a head with overlays drawn inside the head's own frame (centre at the head centre)
function headWith(S, pr, P, t, overlay) {
  const { hx, hy, hd } = placed(S, pr, P), b = breathOf(pr.id, t), ty = hy + 0.008 * hd * b;
  const svg = teenHead(pr.id, "sleep", { HD: hd, yaw: pr.yaw ?? 0, light: S.light, e: {}, ...(pr.o || {}) });
  return `<g transform="translate(${f2(hx)},${f2(ty)}) rotate(${f2((pr.tilt ?? 0) + 0.6 * b)})">${svg}${overlay(hd)}</g>`;
}

// ---------------------------------------------------------------- row 4
const A4 = (S) => S.fx.arms;
function armState(S, t) {   // the two forearm shadows: crossing swings (0.2 / 0.6 / 1.1, 0.12 s each), strikes, withdrawal from 1.65
  const F = S.fx, a = F.arms, p = ez((t - 0.2) / 0.12) + ez((t - 0.6) / 0.12) + ez((t - 1.1) / 0.12), c = cos(Math.PI * p);
  const out = {}, Lp = 500 * a.scale, u = 780 / 4.95 * a.scale, away = 480 * ez((t - 1.65) / 0.55);
  for (const k of ["A", "B"]) {
    const sg = k === "A" ? 1 : -1, ang = sg * a.ang * c + 1.4 * sin(TAU * 1.3 * t + (k === "A" ? 0 : 2)), d = [sin(ang * Math.PI / 180), -cos(ang * Math.PI / 180)];
    let push = 0; for (const s of F.strikes) if (s.arm === k) push = Math.max(push, bump(t, s.at - 0.1, s.at + 0.2) * 30);
    const r = [a[k][0] + d[0] * push, a[k][1] + d[1] * push + away], fl = 0.89 * Lp;
    out[k] = { x: r[0], y: r[1], ang, tip: [r[0] + d[0] * fl, r[1] + d[1] * fl], moving: Math.abs(p - Math.round(p)) > 0.02 && Math.abs(p - Math.round(p)) < 0.98 };
  }
  out.moving = (t > 0.2 && t < 0.32) || (t > 0.6 && t < 0.72) || (t > 1.1 && t < 1.22);
  return out;
}
const shake4 = (t) => 3.6 * (t >= 0.3 ? Math.exp(-(t - 0.3) * 5) : 0) + 3.6 * (t >= 1.2 ? Math.exp(-(t - 1.2) * 5) : 0) + (t > 0.3 && t < 1.65 ? 0.5 : 0);
// a big man's forearm + clenched fist as one flat shadow: the sleeve narrows toward the wrist, a cuff band, the fist wider than the wrist with three
// knuckle bumps on top and a thumb across the front; inner finger lines. Local frame: origin = the arm root, the fist up (-y), L = arm length.
function armShape(L, flip, col, contact) {
  const f = (x) => flip * x, w0 = 0.21 * L, w1 = 0.125 * L, y1 = -0.74 * L, fw = 0.215 * L, fh = 0.2 * L, y0 = y1 + 0.03 * L, yt = y0 - fh;
  const dk = mix(col, "#10142a", 0.5), ln = (pts, w) => `<path d="M${pts.map((q) => q.map(f2).join(",")).join("L")}" stroke="${dk}" stroke-width="${f2(w)}" stroke-linecap="round" fill="none" opacity="0.8"/>`;
  const poly = (pts, fill) => `<path d="M${pts.map((q) => q.map(f2).join(",")).join("L")}Z" fill="${fill}"/>`;
  let s = poly([[f(-w0 / 2), 0], [f(-w1 / 2), y1], [f(w1 / 2), y1], [f(w0 / 2), 0]], col);
  s += poly([[f(-w1 / 2 - 6), y1 + 0.09 * L], [f(-w1 / 2 - 6), y1 + 0.005 * L], [f(w1 / 2 + 6), y1 + 0.005 * L], [f(w1 / 2 + 6), y1 + 0.09 * L]], col);   // cuff band
  s += poly([[f(-fw * 0.5), y0 + 4], [f(-fw * 0.56), y0 - 0.45 * fh], [f(-fw * 0.5), yt + 0.12 * fh], [f(fw * 0.5), yt + 0.12 * fh], [f(fw * 0.56), y0 - 0.45 * fh], [f(fw * 0.5), y0 + 4]], col);   // fist block
  for (const kx of [-0.3, 0, 0.3]) s += `<circle cx="${f2(f(kx * fw))}" cy="${f2(yt + 0.1 * fh)}" r="${f2(0.17 * fw)}" fill="${col}"/>`;   // three knuckles
  s += poly([[f(fw * 0.5), y0 - 0.05 * fh], [f(fw * 0.7), y0 - 0.3 * fh], [f(fw * 0.66), y0 - 0.62 * fh], [f(fw * 0.44), y0 - 0.74 * fh], [f(fw * 0.3), y0 - 0.5 * fh]], col);   // thumb
  s += ln([[f(-w1 / 2 - 6), y1 + 0.03 * L], [f(w1 / 2 + 6), y1 + 0.03 * L]], 4);   // cuff line
  for (const kx of [-0.17, 0.05, 0.27]) s += ln([[f(kx * fw), yt + 0.28 * fh], [f(kx * fw), y0 - 0.2 * fh]], 3);   // finger lines
  s += ln([[f(fw * 0.5), y0 - 0.12 * fh], [f(fw * 0.62), y0 - 0.4 * fh], [f(fw * 0.4), y0 - 0.66 * fh]], 3);   // thumb edge
  if (contact > 0.05) s += `<path d="M${[[-w0 / 2, 0], [-w1 / 2, y1], [-fw * 0.5, y0], [-fw * 0.56, y0 - 0.45 * fh], [-fw * 0.5, yt + 0.1 * fh], [fw * 0.5, yt + 0.1 * fh], [fw * 0.7, y0 - 0.4 * fh], [fw * 0.5, y0], [w1 / 2, y1], [w0 / 2, 0]].map(([x, y]) => `${f2(f(x))},${f2(y)}`).join("L")}" stroke="${dk}" stroke-width="${f2(5 * contact)}" stroke-linejoin="round" fill="none"/>`;   // the edge sharpens at contact
  return s;
}
function armsSvg(S, t) {
  const a = S.fx.arms, amp = shake4(t), L = 500 * a.scale;
  const one = (tt, op) => {
    const s = armState(S, tt); let g = "";
    for (const k of ["A", "B"]) {
      const hit = Math.max(0, ...S.fx.strikes.filter((q) => q.arm === k).map((q) => bump(tt, q.at - 0.1, q.at + 0.2))), a2 = s[k], sg = k === "A" ? 1 : -1, big = 1 + 0.14 * hit;
      const dentD = hit > 0.05 ? `<ellipse cx="${f2(a2.tip[0] + 10)}" cy="${f2(a2.tip[1] + 14)}" rx="${f2(70 * hit)}" ry="${f2(54 * hit)}" fill="#2a3050" opacity="${f2(0.28 * hit)}"/>` : "";
      g += dentD + `<g transform="translate(${f2(a2.x)},${f2(a2.y)}) rotate(${f2(a2.ang)}) scale(${f2(big)})">${armShape(L, sg, SH.col, hit)}</g>`;
    }
    return `<g opacity="${f2(Math.min(1, op + 0.18 * Math.max(0, ...S.fx.strikes.map((q) => bump(tt, q.at - 0.1, q.at + 0.2)))))}">${g}</g>`;   // darker (sharper) at contact
  };
  let s = one(t, 0.6);
  if (armState(S, t).moving) s = one(t - 1 / 30, 0.36) + one(t - 2 / 30, 0.2) + s;   // 3-frame smear
  const dx = amp * sin(TAU * 6 * t + 11), dy = 0.4 * amp * sin(TAU * 7.8 * t + 5);
  return CANVAS_CLIP("bd4cv", `<g transform="translate(${f2(dx)},${f2(dy)})">${s}</g>`);
}
function swing4(t) {   // lantern angle, deg: kicked by the strikes, dies down 1.65-2.35
  const e = (t >= 0.3 ? 0.8 * Math.exp(-(t - 0.3) * 1.1) : 0) + (t >= 1.2 ? 1.0 * Math.exp(-(t - 1.2) * 1.1) : 0), pre = t < 0.3 ? 0.25 : 0, m = 1 - ez((t - 1.65) / 0.7);
  return 14 * clamp(e + pre + 0.3, 0, 1) * m * sin(TAU * 1.1 * t + 0.6) + 0.4 * sin(TAU * 0.5 * t);
}
const LBOX = [615, 60, 740, 405];
const inBox = (b, B) => b[0] >= B[0] && b[1] >= B[1] && b[2] <= B[2] && b[3] <= B[3];
function plate4(P, S, t) {   // the canvas paths shake + bulge at the fists, the lantern paths swing about the ridge hook
  const st = armState(S, t), amp = shake4(t), th = swing4(t) * Math.PI / 180;
  const shake = amp > 0.05 ? Q.warps.shake({ amp, hz: 6, t }) : null, bul = [];
  for (const s of S.fx.strikes) { const k = 0.5 * bump(t, s.at - 0.1, s.at + 0.22); if (k > 0.004) { const tip = armState(S, s.at + 0.05)[s.arm].tip; bul.push(Q.warps.bulge({ x: tip[0], y: tip[1], r: 230, k })); } }
  void st;
  const canvasFn = (x, y) => { let q = shake ? shake(x, y) : [x, y]; for (const b of bul) q = b(q[0], q[1]); return q; };
  const lantFn = (x, y) => { const q = shake ? shake(x, y) : [x, y], w = ez((q[1] - 62) / 70), a = th * w, dx = q[0] - 662, dy = q[1] - 62; return [662 + dx * cos(a) - dy * sin(a), 62 + dx * sin(a) + dy * cos(a)]; };
  const paths = P.paths.map((p) => (p.layer !== "far" && p.layer !== "mid") || p.bbox[3] > 960 ? p : Q.warp([p], inBox(p.bbox, LBOX) ? lantFn : canvasFn)[0]);
  return { ...P, paths, _c: new Map() };
}
let FOOT4 = null;
function footAnchor(S, P, seed) {   // plate px (at depth 1.6) that lands the mound's bottom centre on S.fx.foot.screen at t = 0
  if (FOOT4) return FOOT4;
  const cam0 = Q.cam25(S.keys, 0, { P, seed, life: "none" }), xf = Q.xform(P, cam0, 1.6), [sx, sy] = S.fx.foot.screen;
  return (FOOT4 = { x: (sx - xf.tx) / xf.s, y: (sy - xf.ty) / xf.s });
}
function footSvg(S, P, t, seed) {   // Seppo's bag foot end (two foot lobes) in front of the lens; jerks at 0.5 / 0.9
  const F = S.fx.foot, an = footAnchor(S, P, seed), j = Math.max(...S.fx.jerks.map((a) => bump(t, a, a + 0.16))), br = breathOf("seppo", t);
  const col = lit(S.light, BAG.seppo), sh = mix(col, "#1a1420", 0.42), hi = mix(col, "#fff4dc", 0.16), W = F.w, Hh = F.h * (1 + 0.012 * br);
  const pts = [[-0.5, 0], [-0.5, -0.38], [-0.44, -0.78], [-0.31, -0.99], [-0.15, -0.93], [0, -0.78], [0.14, -0.94], [0.3, -1.0], [0.43, -0.8], [0.5, -0.38], [0.5, 0]].map(([x, y]) => [x * W, y * Hh]);
  let s = shape(pts, col, { seed: 91, w: PLATE_INK * 1.1, col: INKC, jit: 0 });
  s += shape([[0.5 * W, 0], [0.5 * W, -0.38 * Hh], [0.43 * W, -0.8 * Hh], [0.3 * W, -1.0 * Hh], [0.2 * W, -0.9 * Hh], [0.27 * W, -0.55 * Hh], [0.3 * W, 0]], sh, { line: false });
  s += shape([[-0.44 * W, -0.78 * Hh], [-0.31 * W, -0.99 * Hh], [-0.2 * W, -0.9 * Hh], [-0.3 * W, -0.62 * Hh], [-0.4 * W, -0.45 * Hh]], hi, { line: false });
  for (const [cx, w] of [[-0.25, 0.46], [0.25, 0.46]]) for (let i = 1; i <= 3; i++) { const y = -(0.28 * i) * Hh; s += ink([[(cx - w / 2) * W, y + 0.05 * Hh], [cx * W, y - 0.06 * Hh], [(cx + w / 2) * W, y + 0.05 * Hh]], { w: 0.62 * PLATE_INK, col: sh, seed: 93 + i, taper: 0.2 }); }
  s += ink([[0, -0.78 * Hh], [0, -0.3 * Hh], [-0.01 * W, 0]], { w: 0.8 * PLATE_INK, col: sh, seed: 99, taper: 0.1 });
  return `<g transform="translate(${f2(an.x)},${f2(an.y - j * 0.12 * F.h)}) scale(${f2(1 + 0.03 * j)},${f2(1 + 0.05 * j)})">${s}</g>`;
}
function slitSvg(S, t) {   // 2.35 on "through": a thin cold slit where the 2nd strike bulged, cold light across the bags
  const F = S.fx, u = ez((t - F.slitAt) / 0.35); if (u <= 0) return { wall: "", floor: "" };
  const c = armState(S, 1.25).A.tip, len = 60 + 70 * u, hw = 1.2 + 6 * u, dir = [-0.3, 0.95], n = Math.hypot(...dir), d = [dir[0] / n, dir[1] / n], nr = [-d[1], d[0]];
  const A = [c[0] - d[0] * len, c[1] - d[1] * len], B = [c[0] + d[0] * len, c[1] + d[1] * len], M = c;
  const q = (p, s) => `${f2(p[0] + nr[0] * s)},${f2(p[1] + nr[1] * s)}`, lens = (w, col, op) => `<path d="M${f2(A[0])},${f2(A[1])}Q${q(M, w)} ${f2(B[0])},${f2(B[1])}Q${q(M, -w)} ${f2(A[0])},${f2(A[1])}Z" fill="${col}" opacity="${op}"/>`;
  const wall = CANVAS_CLIP("bd4sl", lens(hw * 3.2, "#bfd8f4", f2(0.35 * u)) + lens(hw * 1.5, "#e8f4ff", f2(0.9 * u)) + lens(hw * 0.6, "#ffffff", f2(u)));
  const floor = `<defs><linearGradient id="bd4g" gradientUnits="userSpaceOnUse" x1="${f2(c[0])}" y1="953" x2="${f2(c[0] + 260)}" y2="1500"><stop offset="0" stop-color="#dcedff" stop-opacity="${f2(0.30 * u)}"/><stop offset="1" stop-color="#dcedff" stop-opacity="${f2(0.06 * u)}"/></linearGradient></defs>`
    + `<path d="M${f2(c[0] - 40)},953L${f2(c[0] + 80)},953L${f2(c[0] + 760)},1500L${f2(c[0] + 300)},1500Z" fill="url(#bd4g)"/>`;
  return { wall, floor };
}

// ---------------------------------------------------------------- rows 15 / 16: K1 on the canvas
function killerSvg(S, t) {
  const F = S.fx.shadow, bend = F.bend ?? 0;
  let x, y = F.hipY;
  if (S.fx.shadow.pose === "stand") { x = F.x0 + F.v * t; y += 4 * Math.abs(sin(TAU * 1.9 * t)); }   // even slide, a walking bob
  else { const u = clamp(t / 0.3, 0, 1); x = F.xStop + F.slow * (1 - u) * (1 - u); }
  const k = noBlur(killerOutline(F.pose, t, { x: 0, y: 0, scale: F.scale, fill: SH.col, edge: 0, skew: 8 + bend }));
  return CANVAS_CLIP("bd" + S.plate + "k", `<g transform="translate(${f2(x)},${f2(y)}) rotate(${f2(bend)})"><g opacity="0.5">${k}</g></g>`);
}

// ---------------------------------------------------------------- row 10: lamp out
const LAKE = [[185, 95], [268, 95], [300, 330], [312, 660], [290, 800], [170, 810], [60, 880], [10, 1040], [0, 1040], [0, 800], [60, 640], [110, 400], [150, 200]];
function inPoly(pt, poly) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > pt[1]) !== (b[1] > pt[1]) && pt[0] < ((b[0] - a[0]) * (pt[1] - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
const HEX = (h) => { h = h.replace("#", ""); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
const toHex = (c) => "#" + c.map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0")).join("");
// the lamp's warm paint -> dark blue night paint (channel gains + a blue floor); the moonlit lake in the flap keeps its colours
function darkOf(fill, p) {
  const b = p.bbox, c = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
  if (inPoly(c, LAKE)) return null;
  const [r, g, bl] = HEX(fill);
  return toHex([r * 0.16 + 6, g * 0.22 + 12, bl * 0.4 + 34]);
}
function lightState(u) {   // the people's light mixed dusk -> night during the 3 frames (a throw-away LIGHT record)
  const a = LIGHT.dusk, b = LIGHT.night, key = "bd10_" + Math.round(u * 100);
  if (!LIGHT[key]) LIGHT[key] = { tint: mix(a.tint, b.tint, u), c: lerp(a.c, b.c, u), s: lerp(a.s, b.s, u) };
  return key;
}

// the painted sun-ring disc on p01's canvas (Sol's plate, left edge, x 0-215 y 613-822 plate px) pulled out of rows 4 / 15 / 16 (director fix): its paths
// are painted in the canvas colour
const RINGC = new Set(["#a7a1a5", "#d5c0a7", "#e9d9c3", "#f8e3be"]), NR = {};
function noRing(P, id) {
  const isRing = (p) => RINGC.has(p.fill) && p.layer !== "near" && p.bbox[0] >= -5 && p.bbox[1] >= 600 && p.bbox[2] <= 262 && p.bbox[3] <= 832;
  // the canvas shape has a hole under the disc (dropping the rings shows black): every ring path is kept and painted in the canvas colour (#858ea4)
  return (NR[id] ??= { ...P, paths: P.paths.map((p) => (isRing(p) ? { ...p, fill: "#858ea4", raw: undefined, band: undefined } : p)), _c: new Map() });
}

// ---------------------------------------------------------------- the frame
const COV = {}, INKL = {};
export function shotFrame(id, t, o = {}) {
  const S = SHOTS[id], P = id === 10 ? plateOf(S, id) : noRing(plateOf(S, id), id), seed = `shot${id}`, life = { P, seed, life: "drift", jolts: S.jolts };
  const cam = Q.cam25(S.keys, t, life);
  if (!COV[id]) { COV[id] = Q.coverage(P, S.keys, life); process.stderr.write(`p25 tent ${id}: coverage min ${JSON.stringify(COV[id].min)}\n`); }
  INKL[id] ??= Q.inkShot(seed, S.keys, { P, seed });
  const slots = [], F = S.fx;
  let PP = P, SS = S;

  if (id === 4) {
    PP = plate4(P, S, t);
    slots.push({ at: 0, space: "screen", svg: '<rect width="1080" height="1920" fill="#858ea4"/>' });   // canvas colour under the warped canvas paths (strike bulges open slivers between the traced tiles)
    const jerk = Math.max(...F.jerks.map((a) => bump(t, a, a + 0.16)));
    SS = { ...S, people: S.people.map((p) => (p.id === "seppo" ? { ...p, body: { ...p.body, dy: p.body.dy - 0.07 * p.hd * jerk } } : p)) };
    slots.push({ at: 1.0, svg: peopleOf(SS, P, t) });
    slots.push({ at: "far", svg: armsSvg(S, t) });
    const sl = slitSvg(S, t);
    if (sl.wall) slots.push({ at: "mid", svg: sl.wall });
    if (sl.floor) slots.push({ at: 1.0, svg: sl.floor });
    slots.push({ at: 1.6, svg: footSvg(S, P, t, seed) });
  } else if (id === 10) {
    const u = clamp((t - F.out) / 0.1, 0, 1), light = u > 0 ? lightState(u) : S.light;
    if (u > 0) PP = Q.relight(P, null, darkOf, u);
    SS = { ...S, light };
    slots.push({ at: 1.0, svg: H.peopleSvg(SS, P, t, 1) });
    if (u < 1) slots.push({ at: "mid", svg: `<g opacity="${f2(1 - u)}">${H.lampFx(P, t)}${H.mothsFx(P, t)}</g>` });
    slots.push({ at: "far", svg: H.starsFx(P, t) + H.flapRipples(P, t) });
  } else if (id === 15) {
    const hair = (hd) => { const w = bump(t, F.hair - 0.1, F.hair + 0.7), a = 20 * w * sin(TAU * 3 * (t - F.hair)), hh = hd / 2.08, col = lit(S.light, "#c9a55e");
      return w > 0 ? ink([[0.1 * hh, -0.92 * hh], [0.1 * hh + 0.2 * hh * sin(a / 57), -1.12 * hh], [0.08 * hh + 0.42 * hh * sin(a / 57 + 0.5), -1.2 * hh]], { w: 4.2, col: "#7a5a28", seed: 150, taper: 0.5 }) + ink([[0.1 * hh, -0.92 * hh], [0.1 * hh + 0.2 * hh * sin(a / 57), -1.12 * hh], [0.08 * hh + 0.42 * hh * sin(a / 57 + 0.5), -1.2 * hh]], { w: 2.4, col, seed: 151, taper: 0.5 }) : ""; };
    const eyes = (hd) => { const e = bump(t, F.eyes, F.eyes + 0.45); if (e <= 0) return ""; const hh = hd / 2.08, hw = 0.74 * hh, R = 0.24 * hw, mv = 0.42 * R * sin(TAU * 4.5 * (t - F.eyes)) * e;
      return [-1, 1].map((sg) => `<ellipse cx="${f2(sg * 0.36 * hw + mv)}" cy="${f2(0.02 * hh - 0.1 * R)}" rx="${f2(0.6 * R)}" ry="${f2(0.34 * R)}" fill="#8a4a3a" opacity="${f2(0.55 * e)}"/>`).join(""); };
    slots.push({ at: "far", svg: killerSvg(S, t) });
    slots.push({ at: 1.0, svg: peopleOf(S, P, t, { head: { nils: (pr) => headWith(S, pr, P, t, (hd) => hair(hd) + eyes(hd)) } }) });
  } else if (id === 16) {
    const e = (t0) => { const an = S.people.find((p) => p.id === "anja"); void an; return t0; };
    void e;
    const eFn = (tt) => {
      if (tt < 1.0) return { blink: 1 };
      const open = ez((tt - 1.0) / 0.15), roll = ez((tt - 1.3) / 0.12), shock = ez((tt - 1.5) / 0.15);
      return { lid: lerp(lerp(0.96, 0.24, open), 0.05, shock), look: [0, -roll], brow: -0.8 * shock, shock: 0.55 * shock, pupil: lerp(1, 0.8, shock), mouth: "sleep" };
    };
    const SS16 = { ...S, people: S.people.map((p) => (p.id === "anja" ? { ...p, e: eFn } : p)) };
    slots.push({ at: "far", svg: killerSvg(S, t) });
    slots.push({ at: 1.0, svg: peopleOf(SS16, P, t, { head: { anja: (pr) => plainEyes(H.headSvg(SS16, pr, P, t, SS16.light)) } }) });
  }
  void KEEP;
  return Q.svgFrame(Q.drawPlate(PP, cam, slots, { bg: o.bg }));
}

// plain HK open eyes (director fix): the white of each open eye (+ its outline ring) becomes a dark oval 0.66 the size, the pupil circle + catch-light stay
function plainEyes(svg) {
  return svg.replace(/<path d="([^"]*)" fill="#[0-9a-f]{6}"\/><path d="[^"]*" fill-rule="evenodd" fill="#170b08"\/>(<circle )/g, (m, d, c) => {
    const n = d.match(/-?[0-9.]+,-?[0-9.]+/g).map((q) => q.split(",").map(Number)), cx = n.reduce((a, q) => a + q[0], 0) / n.length, cy = n.reduce((a, q) => a + q[1], 0) / n.length;
    return `<path d="M${n.map(([x, y]) => `${f2(cx + 0.66 * (x - cx))},${f2(cy + 0.66 * (y - cy))}`).join("L")}Z" fill="#170b08"/>${c}`;
  });
}

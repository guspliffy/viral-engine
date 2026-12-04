// Iron Mike Malloy, crime look (oldcel): the kit skin for Mike (4 Dec 2026). Design: storyboards/series/crime/malloy/DESIGN-PEOPLE.md s3 + design/sol/malloy-1-sheet.png.
//
// USAGE
//   import { mikeCh, mikeSkin, MIKE_FACES } from "./crime-malloy-mike.mjs";
//   const ch = mikeCh("A");                                  // { name, prop, skin, look: "oldcel" } for drawFigure(ch, pose, at)
//   drawFigure(ch, { ...stand(t, {}, ch.prop), expr: "sleep" }, { x, y, k: 164, yaw: 45 })
//   costume   "A" bar coat (default) | "B" charity coat + scarf (set mikeBig) | "C" crushed taped hat + plaster right arm + crutch | "D" bed (C without hat and crutch)
//   mikeCh(costume, { open: 0..1 (coat parted to the belt, S32-S35), frost: 0..1 (S34-S35), hat: false (no hat), crutch: false, plaster: false, tuck: true })
//   Set: "mike" (3.45 hh tall, hip 1.2, shoulder 2.28; "mikeBig" for B). One k for everyone; at k 164 Mike is 566 px (615 with hat). Units hh = one bare head height.
//   Feet: a boot 0.52 hh wide. Hands: the kit mitten (kit/mitten.mjs): poses relax | open | grip | hold | thumbup (+ point, pinch); `hands.X.pose`.
//   Glass in the hand: hands.X = { pose: "grip", glass: { w: 0.26 hh in px..., h, fill } }  (see mitten.mjs; or heldProp and draw it yourself).
//   Crutch (C): figure-space, the board puts the wrist on the peg: pad (0.62, 2.12, 0.0), tip (0.97, 0, 0.0) (0.5 hh outside the left foot at stand), peg at 1.45 hh = 0.42 of the way up
//   (`CRUTCH.peg()` gives the point; hands.L.pose "hold" with at = that point).
//   S34: mikeLyingSol(ctx) -> svg (1080 x 1920 design px) for parkSol(t, { mike: mikeLyingSol }); ctx = { head: [245,1090], boots: [840,1760], hat: [160,1745], t }. On his back head upper-left, boots lower-right, coat open, frost 1, mittens at the sides, hat fallen at ctx.hat; slow breath (3 s). The breath puff stays the caller's (PARKLIPS).
//   Plaster arm (C, D): HIS right forearm, hand R fixed at `o: [0, -0.5, 0.4]` from the shoulder (the board sets hands.R.at = shoulder + that).
//
// FACE STATES   pose.expr = "calm" (default) | "sleep" | "sniff" | "wake" | "gulp" | "beam" | "sing" | "shiver" | "chew" | "proud" | "tired"
//   or an object { s: <state>, a: 0..1 (phase of the state: sniff 0..1 one sniff, shiver 0..1 (< 0.55 squeezed, then beam), chew 0..1 one chew cycle, gulp 0..1 one bob, sleep bubble size),
//   bubble: 0..1 (sleep: the snore bubble at the nose), bar: true (sleep on the bar: bottom of the cheek flat), dx, dy (px, the hat rattle) }.
//   pose.talk 0..1 opens the mouth in three shapes (closed, mid, wide); talk is ignored for the closed-mouth states (sleep, gulp, sing, chew). Never pain, fear, anger, a frown.
//   The kit moves the head (pose.head: yaw, tilt, nod); sleep / slump / nods are pose values, never skin offsets.
//
// NOT MIRRORED: button, patches, frayed cuff, plaster keep their body side at any yaw (they hang on HIS left / right, mapped through the yaw).
import { shape, ink, fine, ell, ticks, dashRow, smooth, n, PAL } from "./oldcel.mjs";
import { kitEye } from "./kit/face.mjs";
import { mitten } from "./kit/mitten.mjs";
import { drawFigure, stand, propOf } from "./kit.mjs";

export const MIKE = {
  ink: "#2A1B16", skin: "#E78772", skinS: "#BD6057", nose: "#CA503F", noseS: "#B04435", tuft: "#F0DDC1", brow: "#D5C8B8", cream: "#F4E3C9", pupil: "#38261F",
  coat: "#754C31", coatS: "#543423", trou: "#594742", trouS: "#3D302F", boot: "#684432", bootS: "#473027", hat: "#744A33", hatS: "#4E3124", band: "#3D2821",
  shirt: "#90806C", brass: "#D4A45C", patch1: "#90806C", patch2: "#916248", lining: "#F0DDC1", wood: "#B8894A", toggle: "#A47547",
  coatB: "#6F5E50", coatBS: "#54463C", scarf: "#BA843A", scarfS: "#8D6228", plaster: "#EEE6DB", plasterS: "#C9BFB4", mouth: "#42101A",
};
export const MIKE_FACES = ["calm", "sleep", "sniff", "wake", "gulp", "beam", "sing", "shiver", "chew", "proud", "tired"];
const D2R = Math.PI / 180, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, u) => a + (b - a) * u;
const mixc = (a, b, u) => { const A = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), B = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16)); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, "0")).join(""); };
const hashStr = (s) => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 997; };
// r4 (4 Dec): a pear with real jowls: the half width at the mouth line (v -0.235) is 0.50 hh against 0.435 at the cheekbones (v +0.06): jaw / cheek 1.15; the whole head is drawn HEAD_S x the kit head so head + hat is 0.355 of the figure (Sol 1: 0.357)
const HALF_W = 0.535;   // M1 (r5): skull 1.07 hh wide, a round ellipse (cranium and jowls), no straight edge
export const HEAD_S = 1.11;
const poly = (pts) => "M" + pts.map((p) => `${n(p[0])},${n(p[1])}`).join("L") + "Z";
const lerpP = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const clipped = (id, pts, inner) => `<clipPath id="${id}"><path d="${poly(smooth(pts, true, 10))}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
const normYaw = (y) => { y = ((y % 360) + 360) % 360; return y > 180 ? y - 360 : y; };

// the crutch in figure space (hh): pad under HIS left armpit, tip 0.5 hh outside the left foot; the peg (the hand) at 1.45 hh
export const CRUTCH = { pad: [0.62, 2.12, 0], tip: [0.97, 0, 0], len: 2.4, peg(h = 1.45) { const u = h / this.pad[1]; return [this.tip[0] + (this.pad[0] - this.tip[0]) * u, h, 0]; } };

// ================================================================ the head
function head(c, st) {
  const k = c.k * HEAD_S, ψ = normYaw(c.yaw) * D2R, S = Math.sin(ψ), C = Math.cos(ψ), W = c.k / 164, ow = Math.max(2, 6 * W), iw = Math.max(2, 3 * W), INK = MIKE.ink;
  const E = typeof c.expr === "object" && c.expr ? c.expr : { s: c.expr ?? "calm" }, face = MIKE_FACES.includes(E.s) ? E.s : "calm", a = E.a ?? 0, seed0 = 300 + hashStr(c.owner);
  const nodY = Math.sin((c.nod ?? 0) * D2R) * 0.22 * k, X = c.x, Y = c.y + nodY * 0.4, id = "mk" + String(c.owner).replace(/[^A-Za-z0-9]/g, "_");
  const sh = (pts, fill, w = ow, o = {}) => shape(pts, fill, { seed: seed0 + (o.seed ?? 0), w, col: INK, ...o });
  const ln = (pts, w = iw, o = {}) => ink(pts, { w, col: INK, seed: seed0 + 50, ...o });
  // r3: the head is a PEAR (fw = face width at the jowls = 0.94 hh): cranium 0.80 fw at the brow (v +0.28), widening to 1.0 fw at the jowls (v -0.2), a rounded chin at v -0.5.
  // a face point = longitude th (0 = straight ahead, + = HIS left), latitude v (hh above the head centre); Rv(v) = the half width at that height
  const Rv = (v) => { v = clamp(v, -0.5, 0.5); const t = Math.abs(v / 0.5); return HALF_W * Math.sqrt(Math.max(0, 1 - t * t)) * (v < 0 ? 1 + 0.03 * Math.sin(t * Math.PI) : 1); };
  const sp = (th, v, r = 0) => { const t = th * D2R + ψ; return [X + (Rv(v) + r) * Math.sin(t) * k, Y - v * k, Math.cos(t)]; };
  const fu = (u, v, r = 0) => sp(Math.asin(clamp(u / Math.max(0.05, Rv(v)), -1, 1)) / D2R, v, r);   // a face point by lateral offset u (hh)
  const vis = (p) => p[2] > 0.08, xy = (p) => [p[0], p[1]];
  // an item at lateral u: [near-side half-width factor, visible]
  const wf = (p) => Math.pow(Math.max(0.001, p[2]), 0.25);
  const sil = { rx: Math.sqrt((0.5 * C) ** 2 + (0.47 * S) ** 2) * k, ry: 0.5 * k };
  const wid = Math.sqrt(C * C + 0.874 * S * S), skR = [], skL = [];
  for (let i = 0; i <= 36; i++) { const v = 0.5 * Math.cos(Math.PI * i / 36), h = Rv(v) * wid * k; skR.push([X + h, Y - v * k]); skL.unshift([X - h, Y - v * k]); }
  const skullPts = [...skR, ...skL.slice(1, -1)];
  const lift = face === "proud" ? 0.04 : 0, up = (v) => v + lift;
  let s = "";
  // ---- ears (round, at eye height): far ears behind the skull, a facing ear over it
  const ears = [];
  for (const sd of [1, -1]) {
    const t = sd * 90 * D2R + ψ, f = Math.cos(t), ex = X + (Rv(-0.22) + 0.02) * Math.sin(t) * k, ey = Y + 0.22 * k, rx = (0.035 + 0.06 * Math.abs(f)) * k, ry = 0.085 * k;   // r3: centred at mouth height, 0.18 fw tall
    if (f < -0.25 && Math.abs(Math.sin(t)) < 0.55) continue;   // wholly behind the skull
    ears.push({ over: f > 0.45, svg: sh(ell(ex, ey, rx, ry, 12), MIKE.skin, ow * 0.8, { seed: 5 + sd }) + (f > 0.45 ? ln([[ex - rx * 0.3, ey - ry * 0.4], [ex + rx * 0.25, ey], [ex - rx * 0.3, ey + ry * 0.45]], iw * 0.8) : "") });
  }
  s += ears.filter((e) => !e.over).map((e) => e.svg).join("");
  // ---- skull: fill, one hard shade patch away from the lamp (the screen right), outline
  const shadeP = [];
  for (let i = 0; i <= 10; i++) { const t = (-0.95 + 2.1 * i / 10); shadeP.push([X + Math.cos(t) * sil.rx, Y + Math.sin(t) * sil.ry]); }
  for (let i = 10; i >= 0; i--) { const t = (-0.95 + 2.1 * i / 10); shadeP.push([X + Math.cos(t) * sil.rx * 0.8 - sil.rx * 0.12, Y + Math.sin(t) * sil.ry * 0.97]); }
  s += shape(skullPts, MIKE.skin, { seed: seed0, line: false }) + clipped(id + "s", skullPts, shape(shadeP, MIKE.skinS, { line: false }));
  const skullLine = ink(smooth(skullPts, true), { closed: true, raw: true, w: ow, col: INK, seed: seed0 });
  // cheek blush: two round patches, always (the Sol sheet's pink cheeks)
  for (const sd of [1, -1]) { const p = fu(sd * 0.3, up(-0.13)); if (vis(p)) s += clipped(id + "b" + sd, skullPts, shape(ell(p[0], p[1], 0.1 * k * wf(p), 0.085 * k, 10), mixc(MIKE.skin, "#E85A55", 0.45), { line: false })); }
  // ---- M1 chin: ONE off-white mass (#F0DDC1) over the lower face, its top edge a soft curve from the cheeks (v -0.05) to under the nose (v -0.14), with 11 stubble cuts on it; frost adds white ticks
  {
    const edge = []; for (const [th, v] of [[-68, -0.2], [-52, -0.14], [-30, -0.17], [0, -0.18], [30, -0.17], [52, -0.14], [68, -0.2]]) { const p = sp(th, up(v)); if (p[2] > 0.0) edge.push(xy(p)); }
    edge.sort((a, b) => a[0] - b[0]);
    if (!edge.length) edge.push([X - 0.3 * k, Y + 0.2 * k], [X + 0.3 * k, Y + 0.2 * k]);   // back view: no face, the mass is hidden
    const mass = [[edge[0][0] - 8, edge[0][1]], ...edge, [edge[edge.length - 1][0] + 8, edge[edge.length - 1][1]], [edge[edge.length - 1][0] + 8, Y + 0.7 * k], [edge[0][0] - 8, Y + 0.7 * k]];
    const CUTS = [[-52, -0.15], [-38, -0.31], [-24, -0.4], [-9, -0.37], [9, -0.4], [24, -0.35], [38, -0.28], [52, -0.17], [-62, -0.28], [62, -0.3], [0, -0.45]];   // 11 cuts (th, v)
    let d = "", f = "";
    CUTS.forEach(([th, v], i) => { const p = sp(th, up(v)); if (p[2] < 0.25) return; const an = (i % 2 ? 0.45 : -0.4), L = 0.04 * k; d += `M${n(p[0])},${n(p[1])}l${n(Math.sin(an) * L)},${n(Math.cos(an) * L)}`; if ((E.frost || st.frost) && i % 3 === 0) f += `M${n(p[0] - 3)},${n(p[1] - 6)}l6,-5`; });
    s += clipped(id + "c", skullPts, shape(mass, MIKE.tuft, { line: false }) + `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${n(Math.max(2, 2.6 * W))}" stroke-linecap="round" opacity="0.92"/>` + (f ? `<path d="${f}" stroke="#FFFFFF" stroke-width="${n(2.4 * W)}" stroke-linecap="round" fill="none"/>` : ""));
  }
  s += skullLine;
  // ---- temple tufts under the brim: ONE scalloped cloud per temple (round bumps, never a block); the hat covers its top
  for (const sd of [1, -1]) {
    const pts = [], c0 = sp(sd * 74, up(0.15), 0.02);
    if (c0[2] > 0.12) {
      for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * Math.PI, r = 1 + 0.15 * Math.cos(a * 3 + 0.6); pts.push(xy(sp(sd * (74 + 8 * r * Math.cos(a)), up(0.15 + 0.055 * r * Math.sin(a)), 0.02))); }
      s += sh(pts, MIKE.brow, iw, { seed: 11 + sd });
    }
  }
  // ---- eyes
  const lidOf = { calm: 0.42, tired: 0.62, proud: 0.55, sniff: 0.42, chew: 0.42, wake: 0.04 }[face] ?? 0.42, blink = c.blink ?? 0;
  const eyeW = (face === "wake" ? 0.31 : 0.26) * k, eyeH = (face === "wake" ? 0.31 : 0.24) * k;
  const shutEyes = ["sleep", "gulp", "sing", "beam", "shiver"].includes(face) || blink > 0.7;
  const shiverSq = face === "shiver" && a < 0.55;
  const shutDir = (face === "beam" || face === "sing" || (face === "shiver" && !shiverSq)) ? "up" : "down";
  const brows = [], sideV = clamp((Math.abs(S) - 0.6) / 0.3), lateEyes = [];   // profile: one eye, higher and further back, drawn over the nose bridge
  for (const sd of [1, -1]) {
    const ev = -0.01 + 0.05 * sideV, p = sideV > 0.5 ? sp(sd * 40, up(ev)) : fu(sd * 0.29, up(ev));
    const bp = fu(sd * 0.27, up(0.235 + 0.04 * sideV + (face === "wake" ? 0.06 : 0) + (face === "tired" ? -0.02 : 0)));
    if (vis(p)) {
      const w = wf(p), sEye0 = s; s = "";
      if (shutEyes || face === "wake") s += kitEye(p[0], p[1], eyeW * w, eyeH, { lid: lidOf, look: face === "wake" ? [0.45, -0.45] : [sd * 0.1, 0.3], pupil: face === "wake" ? 0.15 : 0.3, skin: MIKE.skin, col: INK, line: iw, seed: 20 + sd, round: face === "wake", shut: shutEyes ? shutDir : false });
      else {   // M1: off-white eye 0.26 x 0.24 hh, the skin lid covers the top 0.10 hh (lid share 0.42), one small low pupil (r 0.07 hh), thin lash line, NO bag, no dark rim
        const ex = p[0], ey = p[1], rx = eyeW * w / 2, ry = eyeH / 2, ring = ell(ex, ey, rx, ry, 16), yl = ey - ry + 2 * ry * lidOf;
        s += shape(ring, MIKE.cream, { seed: seed0 + 20 + sd, w: iw, col: INK });
        s += clipped(id + "e" + sd, ring, `<circle cx="${n(ex + (sd * 0.1) * rx * 0.4)}" cy="${n(ey + ry * 0.3)}" r="${n(0.07 * k)}" fill="${MIKE.pupil}"/>` + shape([[ex - rx * 1.2, ey - ry * 1.3], [ex + rx * 1.2, ey - ry * 1.3], [ex + rx * 1.2, yl - 0.02 * ry], [ex, yl + 0.1 * ry], [ex - rx * 1.2, yl - 0.02 * ry]], MIKE.skin, { line: false }));
        s += ink([[ex - rx * 0.95, yl - 0.03 * ry], [ex, yl + 0.1 * ry], [ex + rx * 0.95, yl - 0.03 * ry]], { w: iw * 1.1, seed: seed0 + 25 + sd, col: INK, taper: 0.3 });
      }
      if (E.frost || st.frost) s += `<path d="M${n(p[0] - 6)},${n(p[1] + 8)}l4,-4M${n(p[0] + 4)},${n(p[1] + 9)}l4,-4" stroke="#FFFFFF" stroke-width="${n(2.2 * W)}" stroke-linecap="round"/>`;
      if (sideV > 0.5) { lateEyes.push(s); s = sEye0; } else s = sEye0 + s;
    }
    if (vis(bp)) brows.push({ p: bp, sd });
  }
  // ---- the nose: ball 0.40 x 0.33 hh, over the far cheek in 3/4, the sniff swells it
  const nS = face === "sniff" ? 1 + 0.12 * Math.sin(Math.PI * clamp(a)) : 1;
  const nc = [X + 0.52 * Math.sin(ψ) * k, Y - up(-0.07) * k];
  const nW = Math.sqrt((0.2 * C) ** 2 + (0.2 * S) ** 2) * k * nS, nH = 0.165 * k * nS;
  const noseVis = C > -0.55;
  const mouthV = up(-0.235);
  // mouth first (the nose may cover its top in the side view)
  {
    const m = (u, v, r = 0.01) => fu(u, up(v - 0.035), r), tk = clamp(c.talk ?? 0), closedState = ["sleep", "gulp", "sing", "chew", "shiver"].includes(face);
    const mouthOpen = face === "beam" || (face === "shiver" && !shiverSq) ? 1 : face === "sing" ? 0.9 : face === "sleep" ? 0.5 : face === "wake" ? 0.45 : (!closedState && tk > 0.2 ? (tk > 0.6 ? 0.8 : 0.4) : 0);
    const half = (face === "tired" ? 0.085 : face === "beam" ? 0.17 : 0.13) * (face === "sing" ? 0.7 : 1);
    const chew = face === "chew" ? Math.abs(Math.sin(a * Math.PI)) * 4 * W : 0, gulp = face === "gulp" ? Math.abs(Math.sin(a * Math.PI)) * 3 * W : 0;
    const pm = m(0, -0.23);
    if (vis(pm)) {
      const w = wf(pm);
      if (mouthOpen === 0) {
        const L = m(-half, -0.2), M = m(0, -0.26 - (face === "tired" ? 0 : 0.01)), R = m(half, -0.2);
        s += ln([[L[0], L[1] + chew], [M[0], M[1] + chew * 1.5 + gulp], [R[0], R[1] + chew]], iw * 1.1, { taper: 0.3 });
      } else if (face === "sing") {
        s += sh(ell(pm[0], pm[1] + 2, 0.075 * k * w, 0.085 * k, 12), MIKE.mouth, iw);
      } else if (face === "sleep") {
        s += sh(ell(pm[0], pm[1] + 0.03 * k, (E.bar ? 0.1 : 0.07) * k * w, (E.bar ? 0.07 : 0.06) * k, 12), MIKE.mouth, iw) + sh(ell(pm[0], pm[1] + 0.07 * k, 0.04 * k * w, 0.02 * k, 8), "#D36A62", 0, { line: false });
      } else {
        const hw = half * k * w * (face === "beam" || (face === "shiver" && !shiverSq) ? 1.05 : 0.8), hh2 = (face === "beam" || (face === "shiver" && !shiverSq) ? 0.14 : 0.04 + 0.075 * mouthOpen) * k;
        const D = [[pm[0] - hw, pm[1] - 0.02 * k], [pm[0] - hw * 0.6, pm[1] + hh2 * 0.8], [pm[0], pm[1] + hh2 * 1.05], [pm[0] + hw * 0.6, pm[1] + hh2 * 0.8], [pm[0] + hw, pm[1] - 0.02 * k], [pm[0], pm[1] - 0.03 * k]];
        s += sh(D, MIKE.mouth, iw);
        if (mouthOpen > 0.9) s += clipped(id + "m", D, sh([[pm[0] - hw, pm[1] - 0.04 * k], [pm[0] + hw, pm[1] - 0.04 * k], [pm[0] + hw * 0.9, pm[1] + 0.035 * k], [pm[0] - hw * 0.9, pm[1] + 0.035 * k]], MIKE.cream, iw * 0.7)) + clipped(id + "t", D, shape(ell(pm[0], pm[1] + hh2 * 0.8, hw * 0.55, hh2 * 0.4, 8), "#D4605A", { line: false }));
        else s += clipped(id + "t", D, shape(ell(pm[0], pm[1] + hh2 * 0.75, hw * 0.5, hh2 * 0.4, 8), "#D4605A", { line: false }));
      }
      if (face === "beam" || face === "calm" || face === "proud") for (const sd of [1, -1]) { const q = m(sd * (half + 0.03), -0.17); if (vis(q)) s += ln([[q[0] - sd * 3, q[1] - 5], [q[0] + sd * 2, q[1]], [q[0] - sd * 3, q[1] + 5]], iw * 0.8); }
    }
  }
  if (noseVis) {
    const NR = [nc[0], nc[1]], E0 = ell(NR[0], NR[1], nW, nH, 14);
    s += sh(E0, MIKE.nose, ow * 0.8, { seed: 31 });
    // one hard shade patch UNDER the ball (a crescent along the lower edge), one small warm highlight up-left
    const low = [], hi = [];
    for (let i = 0; i <= 8; i++) { const a = (Math.PI * (0.12 + 0.76 * i / 8)); low.push([NR[0] + Math.cos(a) * nW * 1.08, NR[1] + Math.sin(a) * nH * 1.08]); hi.push([NR[0] + Math.cos(a) * nW * 0.86 + nW * 0.12, NR[1] + Math.sin(a) * nH * 0.52 + nH * 0.2]); }
    s += clipped(id + "n", E0, shape([...low, ...hi.reverse()], MIKE.noseS, { line: false }));
    s += ink(smooth(E0, true), { closed: true, raw: true, w: ow * 0.8, col: INK, seed: seed0 + 31 });
    s += shape(ell(NR[0] - nW * 0.38, NR[1] - nH * 0.42, nW * 0.2, nH * 0.13, 8), "#F4A092", { line: false });
  }
  s += lateEyes.join("");
  // snore bubble: a round bubble at the nose (sleep.bubble 0..1)
  if (face === "sleep" && (E.bubble ?? 0) > 0.02 && noseVis) { const b = E.bubble, bx = nc[0] + (nW + 0.05 * k) * (Math.sign(S) || 1) * 0.9 + 0.02 * k * Math.sign(S || 1), r = (0.04 + 0.14 * b) * k; s += sh(ell(bx + r * 0.6 * Math.sign(S || 1), nc[1] + nH * 0.2, r, r, 14), "#F8E6DA", iw, { seed: 40 }) + shape(ell(bx + r * 0.2 * Math.sign(S || 1), nc[1] + nH * 0.2 - r * 0.4, r * 0.18, r * 0.12, 6), "#FFFFFF", { line: false }); }
  // brows over the nose side, bushy, tips rounded
  for (const { p, sd } of brows) {
    // two small cream arcs 49 x 17 px at the front (k 164): thin rounded tips, the outer end droops (kind, sleepy), no hair strokes
    const w = wf(p), bw = 0.15 * k * w, o = Math.sign(p[0] - X) || sd, top = [], bot = [], droop = (face === "tired" ? 0.05 : face === "wake" ? -0.03 : 0.02) * k;
    for (let i = 0; i <= 8; i++) {
      const u = -1 + 2 * i / 8, c = p[1] + 0.035 * k * u * u - 0.01 * k + (u * o > 0 ? (0.02 * k + droop) * u * o : 0) + (face === "wake" ? -0.02 * k : 0), t = (0.094 * k) * Math.pow(Math.max(0, 1 - u ** 4), 0.5) + 3;
      top.push([p[0] + u * bw, c - t * 0.55]); bot.push([p[0] + u * bw, c + t * 0.45]);
    }
    s += sh([...top, ...bot.reverse()], MIKE.tuft, iw, { seed: 60 + sd });
    if (E.frost || st.frost) s += `<path d="M${n(p[0] - bw * 0.5)},${n(p[1] - 0.06 * k)}l5,-4M${n(p[0] + bw * 0.1)},${n(p[1] - 0.07 * k)}l5,-4" stroke="#FFFFFF" stroke-width="${n(2.4 * W)}" stroke-linecap="round"/>`;
  }
  s += ears.filter((e) => e.over).map((e) => e.svg).join("");
  // ---- back view / no hat: the bald pink crown and a white fringe round the back of the skull
  if (C < -0.25 || !st.hat) {
    const fr = [], fb = [];
    for (let i = 0; i <= 18; i++) { const th = 95 + 170 * i / 18; fr.push(sp(th, -0.05 + 0.03 * Math.sin(i * 2.3), 0.015)); }
    for (let i = 18; i >= 0; i--) { const th = 95 + 170 * i / 18; fb.push(sp(th, -0.3 - 0.07 * (i % 2), 0.015)); }
    const pts = [...fr, ...fb].filter((p) => p[2] > 0.0).map(xy);
    if (pts.length > 6) s += sh(pts, MIKE.tuft, iw, { seed: 70 });
    if (!st.hat) for (const sd of [1, -1]) { const q = fu(sd * 0.5, 0.05); if (q[2] > 0.1) s += sh(ell(q[0], q[1], 0.05 * k * wf(q), 0.12 * k, 8), MIKE.tuft, iw, { seed: 71 }); }
  }
  // ---- r3 collar: a standing collar band over the chin (overlaps it 0.06 fw = 0.057 hh) and down over the neck, so no neck shows in front / 3/4 (not with the scarf B, not for E.noCollar)
  if (!st.big && !E.noCollar) {
    const cw = Math.sqrt(C * C + 0.8 * S * S), cp = (x, v) => [X + x * cw * k, Y - v * k], coatC = MIKE.coat;
    // grey shirt under the chin (no bare neck), then two coat collar flaps whose inner ends overlap the chin 0.06 fw
    s += shape([cp(-0.15, -0.48), cp(0.15, -0.48), cp(0.19, -0.6), cp(-0.19, -0.6)], MIKE.shirt, { line: false });
    for (const sd of [-1, 1]) {
      const fl = [[0.36, -0.44], [0.28, -0.465], [0.18, -0.475], [0.09, -0.47], [0.09, -0.54], [0.13, -0.595], [0.33, -0.59], [0.35, -0.5]].map(([x, v]) => cp(sd * x, v));
      s += shape(fl, coatC, { seed: seed0 + 90 + sd, w: ow * 0.9, col: INK }) + clipped(id + "col" + sd, fl, shape([cp(sd * 0.2, -0.4), cp(sd * 0.5, -0.4), cp(sd * 0.5, -0.65), cp(sd * 0.1, -0.65)], sd > 0 ? MIKE.coatS : coatC, { line: false }));
      s += ln([cp(sd * 0.3, -0.48), cp(sd * 0.2, -0.53), cp(sd * 0.14, -0.58)], iw * 0.8);
    }
  }
  // ---- the hat (M2, r5): a dented dome 0.46 hh above the brim line, ONE centre dent, round shoulders; brim 1.25 head widths (half 0.67 hh), sagging 0.05 hh at both ends; band 0.094 hh #3D2821.
  // State C (crush): the crown squashed to 55 %, two tape strips 0.08 hh wide (#EEE6DB) that leave over 60 % of the crown brown. E.back 0..1 tips the hat back on the head (rides up, the brim opens).
  if (st.hat) {
    const back = clamp(E.back ?? 0), hx = X + (E.dx ?? 0), hy = Y + (E.dy ?? 0) + nodY * 0.6 - back * 0.13 * k, vb = 0.32 + lift, bt = 0.06 * (1 - 2.2 * back), CH = 0.46 * (st.crush ? 0.55 : 1);
    const feat = (al) => -0.05 * Math.sin(al) ** 2;   // brim edge: sags 0.05 hh at both ends (the sides), level at the front and back
    const ring = (al, R, ry, f = 1) => [hx + R * Math.sin(al + ψ) * k, hy - (vb + f * feat(al)) * k + ry * Math.cos(al + ψ) * k];
    const brim = [];
    for (let i = 0; i < 32; i++) { const al = i / 32 * 2 * Math.PI; brim.push(ring(al, 0.67, bt)); }
    s += sh(brim, MIKE.hat, ow, { seed: 80 });
    s += clipped(id + "h1", brim, shape([[hx + 0.15 * k, hy - (vb + 0.2) * k], [hx + 0.8 * k, hy - (vb + 0.2) * k], [hx + 0.8 * k, hy - (vb - 0.25) * k], [hx + 0.1 * k, hy - (vb - 0.25) * k]], MIKE.hatS, { line: false }));
    s += ink(smooth(brim, true), { closed: true, raw: true, w: ow, col: INK, seed: seed0 + 80 });
    // crown outline in view coords: left side up (rounded shoulders), the top with ONE centre dent, right side down, the front base curve along the brim
    const topY = hy - (vb + CH) * k, by0 = hy - vb * k, dent = (st.crush ? 0.05 : 0.075) * k, pdx = Math.sin(ψ) * 0.17 * k;
    const SIDE = [[0, 0.46], [0.2, 0.465], [0.45, 0.45], [0.65, 0.42], [0.8, 0.385], [0.9, 0.33], [0.97, 0.22]];   // [share of the crown height, half width hh]
    const lft = SIDE.map(([t, w]) => [hx - w * k, by0 - t * CH * k]), rgt = SIDE.map(([t, w]) => [hx + w * k, by0 - t * CH * k]).reverse();
    const top = (sd) => [[sd * 0.14, 0.004], [sd * 0.08, 0.016], [sd * 0.04, 0.035]].map(([x, d]) => [hx + x * k + pdx * 0.4, topY + d * k + (st.crush && sd > 0 ? 0.02 * k : 0)]);
    const frontC = []; for (let b = 75; b >= -75; b -= 15) frontC.push(ring(b * D2R - ψ, 0.46, bt * 0.8, 0));
    const crownPts = [...lft, ...top(-1), [hx + pdx, topY + dent], ...top(1).reverse(), ...rgt, ...frontC];
    s += sh(crownPts, MIKE.hat, ow, { seed: 81 });
    s += clipped(id + "h2", crownPts, shape([[hx + 0.3 * k, topY - 8], [hx + 0.7 * k, topY - 8], [hx + 0.7 * k, by0 + 0.2 * k], [hx + 0.32 * k, by0 + 0.2 * k]], MIKE.hatS, { line: false })
      + ink([[hx + pdx, topY + dent], [hx + pdx - 0.01 * k, topY + dent + 0.14 * k * (st.crush ? 0.55 : 1)]], { w: iw * 1.2, col: INK, seed: seed0 + 82 }));
    // band 0.094 hh, dark, following the brim's front curve
    const bandB = [], bandT = []; for (let b = -100; b <= 100; b += 10) { bandB.push(ring(b * D2R - ψ, 0.47, bt * 0.8, 0)); bandT.push(ring(b * D2R - ψ, 0.47, bt * 0.8, 0)); }
    const bandPoly = [...bandT.map((q) => [q[0], q[1] - 0.094 * k]), ...bandB.slice().reverse().map((q) => [q[0], q[1] + 0.03 * k])];
    s += clipped(id + "h3", crownPts, shape(bandPoly, MIKE.band, { line: false }) + ink(bandT.map((q) => [q[0], q[1] - 0.094 * k]), { w: iw * 0.8, col: INK, seed: seed0 + 83 }));
    s += ink(smooth(crownPts, true), { closed: true, raw: true, w: ow, col: INK, seed: seed0 + 81 });
    if (st.tape) {
      const strip = (ang) => { const cx = hx + 0.02 * k, cy = topY + 0.5 * CH * k, ca = Math.cos(ang), sa = Math.sin(ang), w = 0.04 * k, l = 0.4 * k; return [[-l, -w], [l, -w], [l, w], [-l, w]].map(([x, y]) => [cx + x * ca - y * sa, cy + x * sa + y * ca]); };
      s += clipped(id + "h4", crownPts, sh(strip(0.7), MIKE.plaster, iw, { seed: 84 }) + sh(strip(-0.7), MIKE.plaster, iw, { seed: 85 }));
    }
  }
  return `<g transform="rotate(${n(c.tilt ?? 0)} ${n(c.x)} ${n(c.y)})">${s}</g>`;
}

// ================================================================ the scarf (B): wound twice at the neck, drawn behind the head
function scarf(c) {
  // r4 (4 Dec): wound twice: a lower roll 1.5 hh wide and an upper roll under the chin, both with knit dashes, one fringed tail 0.42 hh on HIS left front (screen right in front view)
  const k = c.k, W = k / 164, INK = MIKE.ink, ow = Math.max(2, 6 * W), iw = Math.max(2, 3 * W), ψ = normYaw(c.yaw) * D2R, C = Math.cos(ψ), Sn = Math.sin(ψ), seed = 400 + hashStr(c.owner);
  const wc = Math.max(0.55, Math.abs(C)), x = c.x, y = c.y + 0.62 * k, sh = (pts, fill, w = ow, o = {}) => shape(pts, fill, { seed, w, col: INK, ...o });
  let s = "";
  const ring = (dy, rx, ry, sd) => sh(ell(x + 0.02 * k, y + dy * k, rx * k * wc, ry * k, 18), MIKE.scarf, ow * 0.9, { seed: seed + sd });
  const knit = (dy, rx, sd) => dashRow([[x - rx * k * wc, y + (dy + 0.03) * k], [x, y + (dy + 0.1) * k], [x + rx * k * wc, y + (dy + 0.03) * k]], { col: MIKE.scarfS, seed: seed + sd, tw: iw, len: 0.06 * k, gap: 0.07 * k });
  s += ring(0.12, 0.78, 0.25, 1) + knit(0.1, 0.62, 3) + ring(-0.03, 0.62, 0.2, 2) + knit(-0.06, 0.48, 4);
  // the shade side of the lower roll
  s += clipped("scs" + String(c.owner).replace(/[^A-Za-z0-9]/g, "_"), ell(x + 0.02 * k, y + 0.12 * k, 0.78 * k * wc, 0.25 * k, 18), shape([[x + 0.42 * k * wc, y - 0.2 * k], [x + 0.9 * k, y - 0.2 * k], [x + 0.9 * k, y + 0.5 * k], [x + 0.3 * k * wc, y + 0.5 * k]], MIKE.scarfS, { line: false }));
  if (C > -0.2) {   // the one fringed tail, 0.42 hh, hanging from the lower roll on HIS left front
    const tx = x + (0.3 * C + 0.28 * Sn) * k, t0 = y + 0.2 * k, tl = 0.42 * k, tw = 0.2 * k;
    s += sh([[tx - tw / 2, t0 - 0.03 * k], [tx + tw / 2, t0 - 0.03 * k], [tx + tw / 2 + 2, t0 + tl], [tx - tw / 2 - 2, t0 + tl]], MIKE.scarf, ow * 0.9, { seed: seed + 5 });
    s += dashRow([[tx - tw * 0.25, t0 + 0.04 * k], [tx - tw * 0.25, t0 + tl - 0.04 * k]], { col: MIKE.scarfS, seed: seed + 6, tw: iw, len: 0.05 * k, gap: 0.06 * k }) + dashRow([[tx + tw * 0.2, t0 + 0.06 * k], [tx + tw * 0.2, t0 + tl - 0.05 * k]], { col: MIKE.scarfS, seed: seed + 7, tw: iw, len: 0.05 * k, gap: 0.06 * k });
    let f = ""; for (let i = 0; i < 6; i++) f += `M${n(tx - tw / 2 + (i + 0.5) * tw / 6)},${n(t0 + tl)}l${i % 2 ? 1 : -1},${n(0.07 * k)}`;
    s += `<path d="${f}" stroke="${MIKE.scarf}" stroke-width="${n(3.4 * W + 1)}" stroke-linecap="round"/>`;
  }
  return s;
}

// ================================================================ the coat details (over hook) and the costume parts
function over(c, st) {
  const { J, k, P } = c, W = k / 164, INK = MIKE.ink, ow = Math.max(2, 6 * W), iw = Math.max(2, 3 * W), Y = normYaw(c.yaw) * D2R, cy = Math.cos(Y), sy = Math.sin(Y), owner = String(c.owner).replace(/[^A-Za-z0-9]/g, "_");
  const seed = 500 + hashStr(c.owner), sh = (pts, fill, w = ow, o = {}) => shape(pts, fill, { seed: seed + (o.seed ?? 0), w, col: INK, ...o }), ln = (pts, w = iw, o = {}) => ink(pts, { w, col: INK, seed: seed + 9, ...o });
  const coatCol = st.big ? MIKE.coatB : MIKE.coat, coatS = st.big ? MIKE.coatBS : MIKE.coatS;
  const wH = P.hip + P.waistUp, shH = P.shoulder, hipH = P.hip;
  const up_ = (a, b) => { const m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / m, (b[1] - a[1]) / m]; };
  const segU = up_(J.waist, J.chest), segL = up_(J.pelvis, J.waist), rt = (u) => [-u[1], u[0]];
  // a point on the coat front: lx (hh, + = HIS left), h (height above the floor at rest, hh), dz (depth in front of the spine, hh)
  const fr = (lx, h, dz = 0.3) => {
    let S_, R;
    if (h >= wH) { S_ = lerpP(J.waist, J.chest, (h - wH) / (shH - wH)); R = rt(segU); } else { S_ = lerpP(J.pelvis, J.waist, (h - hipH) / (wH - hipH)); R = rt(segL); }
    const o = (lx * cy + dz * sy) * k; return [S_[0] + R[0] * o, S_[1] + R[1] * o, dz * cy - lx * sy];
  };
  const front = cy > -0.25 || Math.abs(sy) > 0.6, xy = (p) => [p[0], p[1]];
  const out = [];
  // (1) the shade patch: the screen-right third of the torso and of the coat skirt, one hard patch (clipped to the outlines)
  let under = "";
  const shadeOn = (pts, id) => { const xs = pts.map((p) => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), ys = pts.map((p) => p[1]), y0 = Math.min(...ys) - 9, y1 = Math.max(...ys) + 9, cut = mix(x0, x1, 0.68); return clipped(id, pts, shape([[cut + 0.08 * k, y0], [x1 + 9, y0], [x1 + 9, y1], [cut - 0.04 * k, y1]], coatS, { line: false })); };
  // THE COAT (Sol's: one long straight coat, natural shoulders, hem 0.75 hh over the floor). The kit's torso hump, shoulder balloons and flared skirt are covered by ONE shell:
  // flat collar-height shoulders that run into the sleeve caps, straight sides, a level hem; its width follows the yaw (side view = the coat's depth, not a cone).
  const shellY = Math.max(J.waist[2], J.kneeL[2], J.kneeR[2]) + 0.001, hemH = st.big ? 0.3 : 0.75;
  const ysq = Math.abs(sy), asy = 1 + 0.15 * Math.abs(Math.sin(2 * Y)), nearL = sy > 0;
  const wid = (a, bel = 0) => { const e = Math.sqrt((a * cy) ** 2 + ((P.torsoDepth / 2 + 0.03) * sy) ** 2) * k, w2 = nearL ? [e * asy, e] : [e, e * asy]; if (bel) w2[sy > 0 ? 1 : 0] += bel * Math.abs(sy) * k; return w2; };   // [screen-left, screen-right] px; bel = belly in front (hh), side views only
  const rowAt = (ctr, R, a, dy = 0, bel = 0) => { const [l, r] = wid(a, bel), c0 = [ctr[0] + segU[0] * dy * k, ctr[1] + segU[1] * dy * k]; return [[c0[0] - R[0] * l, c0[1] - R[1] * l], [c0[0] + R[0] * r, c0[1] + R[1] * r]]; };
  const R2 = rt(segU), R1 = rt(segL), big = st.big ? 0.08 : 0, sw = P.sw;
  // r3 (4 Dec): shoulder width 1.25 fw (half 0.5875 hh), hem 1.55 fw (half 0.7285 hh) at knee height, a belly 0.056 hh past the chest-to-hem line in side view (waist bel 0.10 against a line of 0.045); fw = 0.94 hh
  const CW = st.big ? { r3: 0.72, r4: 0.93, w: 1.0, p: 1.06, h: 1.17, bw: 0.08, bp: 0.06 } : { r3: 0.59, r4: 0.665, w: 0.69, p: 0.73, h: 0.78, bw: 0.10, bp: 0.085 };
  const rows = [rowAt(J.chest, R2, 0.28, 0.27), rowAt(J.chest, R2, st.big ? 0.52 : 0.47, 0.15), rowAt(J.chest, R2, CW?.r3 ?? sw + 0.08, 0.05), rowAt(J.chest, R2, CW?.r4 ?? sw + 0.1 + big, 0.0, 0.03), rowAt(J.waist, R1, CW?.w ?? sw + 0.13 + big, 0, CW?.bw ?? 0.13), rowAt(J.pelvis, R1, CW?.p ?? sw + 0.16 + big, 0, CW?.bp ?? 0.11)];   // sloped shoulders (collar 0.27, 0.43, the joint), trapezoid to the hem, a belly at the front in profile
  // hem centre: straight under the pelvis (world vertical), or down the spine when the figure is rolled (bed)
  const rootY = c.pose?.root?.[1] ?? P.hip, rolled = !!(c.at?.rot), dd = (rootY - hemH) * k;
  // seated: the hem follows the thighs (blend to the knee line as the thighs come up)
  const thDown = Math.max(...["L", "R"].map((S_) => (J["knee" + S_][1] - J["hip" + S_][1]) / (Math.hypot(J["knee" + S_][0] - J["hip" + S_][0], J["knee" + S_][1] - J["hip" + S_][1]) || 1))), tSit = clamp((0.9 - thDown) / 0.5);
  const hc0 = rolled ? [J.pelvis[0] - segL[0] * dd, J.pelvis[1] - segL[1] * dd] : [J.pelvis[0], J.pelvis[1] + dd], kneeMid = [(J.kneeL[0] + J.kneeR[0]) / 2, (J.kneeL[1] + J.kneeR[1]) / 2 + 0.02 * k];
  const hc = lerpP(hc0, kneeMid, tSit);
  const [hl_, hr_] = rowAt(hc, rolled ? R1 : [1, 0], CW?.h ?? sw + 0.18 + big, 0, 0.06).map((q) => q), shellPts = [];
  const L = rows.map((r) => r[0]), Rr = rows.map((r) => r[1]);
  shellPts.push(...L, [L[5][0] + (hl_[0] - L[5][0]) * 0.5, L[5][1] + (hl_[1] - L[5][1]) * 0.5], hl_, ...(st.big ? Array.from({ length: 15 }, (_, i) => lerpP(hl_, hr_, (i + 1) / 16)).map((q, i) => [q[0], q[1] + (i % 2 ? 0.035 : 0.005) * k * (1 + (i % 3) * 0.3)]) : [[hl_[0] + 0.02 * k, hl_[1] + 0.012 * k], [(hl_[0] + hr_[0]) / 2, (hl_[1] + hr_[1]) / 2 + 0.014 * k], [hr_[0] - 0.02 * k, hr_[1] + 0.012 * k]]), hr_, [Rr[5][0] + (hr_[0] - Rr[5][0]) * 0.5, Rr[5][1] + (hr_[1] - Rr[5][1]) * 0.5], ...Rr.slice().reverse());
  const shell = shellPts.map(xy);
  void ysq;
  under += shape(shell, coatCol, { line: false, seed: seed + 1 }) + shadeOn(shell, "ct" + owner) + ink(smooth(shell, true), { closed: true, raw: true, w: ow, col: INK, seed: seed + 1 });
  c.shell = shell;
  // coat seam: the front edge from the chest to the hem (open: the two halves part to the belt)
  const open = clamp(st.open ?? 0);
  if (front) {
    const hem = st.big ? 0.3 : 0.75;
    // (2) open coat: flat pink chest between the parted halves
    if (open > 0.02) {
      const hw = 0.19 * open + 0.02, pts = [fr(-hw, shH - 0.05, 0.34), fr(hw, shH - 0.05, 0.34), fr(hw + 0.05, wH - 0.2, 0.34), fr(0, wH - 0.35, 0.34), fr(-hw - 0.05, wH - 0.2, 0.34)].map(xy);
      under += sh(pts, MIKE.skin, ow * 0.8, { seed: 3 }) + clipped("op" + owner, pts, shape([[pts[1][0] - 0.05 * k, pts[0][1]], [pts[1][0] + 9, pts[0][1]], [pts[1][0] + 9, pts[3][1] + 9], [pts[1][0] - 0.05 * k, pts[3][1] + 9]], MIKE.skinS, { line: false }));
    } else {
      // shirt in the V (grey), then the wide notched lapels over it
      // r3: the lapels reach 0.35 fw (0.33 hh) below the collar top (hC), the shirt V ends with them
      const hC = shH + 0.27, hL = hC - 0.08, V = [fr(-0.14, hC, 0.32), fr(0.14, hC, 0.32), fr(0.02, hL - 0.33, 0.34)].map(xy);   // hL = the bottom of the drawn collar
      under += sh(V, MIKE.shirt, iw, { seed: 4 });
      const lap = (sd) => [fr(sd * 0.11, hC, 0.32), fr(sd * 0.3, hC - 0.02, 0.28), fr(sd * 0.39, hL - 0.03, 0.28), fr(sd * 0.33, hL - 0.08, 0.3), fr(sd * 0.4, hL - 0.17, 0.28), fr(sd * 0.15, hL - 0.33, 0.34), fr(sd * 0.03, hL - 0.28, 0.34)].map(xy);
      under += sh(lap(1), coatCol, iw * 1.1, { seed: 5 }) + sh(lap(-1), coatCol, iw * 1.1, { seed: 6 });
    }
    // seam line down the front edge (centre), from the waist to the hem
    if (open <= 0.02) under += ln([xy(fr(0.02, wH + 0.12, 0.34)), xy(fr(0.02, hipH, 0.36)), xy(fr(0.02, hem + 0.1, 0.34))], iw * 0.9);
    else { for (const sd of [1, -1]) under += ln([xy(fr(sd * (0.19 * open + 0.07), wH - 0.2, 0.34)), xy(fr(sd * (0.19 * open + 0.08), hipH, 0.36)), xy(fr(sd * (0.19 * open + 0.08), hem + 0.1, 0.34))], iw * 0.9); }
    // (3) patches: HIS right lower front 0.37 x 0.34 hh, HIS left hem 0.24 x 0.26 hh; 5 stitches each. NOT mirrored: lx keeps its body side at any yaw
    const patch = (lx, h, w, hh2, fill, sd) => {
      const q = (a, b) => xy(fr(lx + a * w / 2, h + b * hh2 / 2, 0.36)), pts = [q(-1, -1), q(1, -1), q(1, 1), q(-1, 1)];
      const p0 = fr(lx, h, 0.36); if (p0[2] < 0.05) return "";
      let r = sh(pts, fill, iw, { seed: sd, jit: 1 }), d = "";
      for (let i = 0; i < 5; i++) { const u = -0.7 + 1.4 * i / 4, a = q(u, 0.78), b = q(u, 0.96); d += `M${n(a[0])},${n(a[1])}L${n(b[0])},${n(b[1])}`; }
      return r + `<path d="${d}" stroke="${INK}" stroke-width="${n(Math.max(1.6, 2 * W))}" stroke-linecap="round" fill="none"/>`;
    };
    if (st.big) {
      under += patch(-0.3, 1.0, 0.34, 0.3, "#7C6B5B", 7) + patch(0.32, 0.72, 0.26, 0.24, "#85705A", 8);
      // r4: three slack folds and the ragged hem's nicks (a hand-me-down coat, too big)
      for (const [lx, h0, h1, d] of [[-0.62, 1.55, 0.7, -0.08], [0.58, 1.45, 0.75, 0.07], [0.18, 0.55, 0.38, 0.05]]) under += ln([xy(fr(lx, h0, 0.3)), xy(fr(lx + d, (h0 + h1) / 2, 0.3)), xy(fr(lx + d * 0.4, h1, 0.3))], iw * 0.8, { taper: 0.5 });
    }
    else if (open <= 0.02 || true) { under += patch(-0.02, 0.98, 0.37, 0.34, MIKE.patch1, 7) + patch(0.4, 0.84, 0.24, 0.26, MIKE.patch2, 8); }
    // (4) toggle at the chest centre, brass button on HIS left chest; the charity coat has 3 dark buttons instead
    if (open <= 0.02) {
      if (st.big) { for (const h of [1.95, 1.62, 1.3]) { const p = fr(0.04, h, 0.38); if (p[2] > 0.1) under += sh(ell(p[0], p[1], 0.05 * k, 0.05 * k, 8), "#3D2E26", iw, { seed: 12 }); } }
      else {
        const tg = fr(0.0, 1.76, 0.38), bt = fr(0.25, 1.8, 0.36);
        if (tg[2] > 0.1) under += sh([[tg[0] - 0.1 * k * cy, tg[1] - 0.03 * k], [tg[0] + 0.1 * k * cy, tg[1] - 0.035 * k], [tg[0] + 0.11 * k * cy, tg[1] + 0.03 * k], [tg[0] - 0.1 * k * cy, tg[1] + 0.035 * k]], MIKE.toggle, iw, { seed: 13 });
        if (bt[2] > 0.1) {
          const r = 0.075 * k, w = Math.max(0.35, Math.abs(cy)) * r;
          under += sh(ell(bt[0], bt[1], w, r, 14), MIKE.brass, iw * 1.1, { seed: 14 });
          // ladder-and-flame pictogram: two rails, three rungs, a flame on top
          if (Math.abs(cy) > 0.5) under += `<path d="M${n(bt[0] - w * 0.3)},${n(bt[1] + r * 0.5)}V${n(bt[1] - r * 0.2)}M${n(bt[0] + w * 0.3)},${n(bt[1] + r * 0.5)}V${n(bt[1] - r * 0.2)}M${n(bt[0] - w * 0.3)},${n(bt[1] + r * 0.3)}H${n(bt[0] + w * 0.3)}M${n(bt[0] - w * 0.3)},${n(bt[1] + r * 0.05)}H${n(bt[0] + w * 0.3)}M${n(bt[0])},${n(bt[1] - r * 0.25)}q${n(-r * 0.2)},${n(-r * 0.2)} 0,${n(-r * 0.5)}q${n(r * 0.2)},${n(r * 0.3)} 0,${n(r * 0.5)}" stroke="${INK}" stroke-width="${n(Math.max(1.4, 1.8 * W))}" stroke-linecap="round" fill="none"/>`;
        }
      }
    }
  }
  // legs (M3): each at least 0.4 hh wide and parallel. The kit's tubes are 0.39 / 0.35 / 0.24 hh and lean in, so the visible part is drawn here: a straight drop from the hip to the ankle when the leg stands, along the joints when it moves
  {
    const legW = [0.44, 0.42, 0.4].map((v) => v * k);
    for (const S_ of ["L", "R"]) {
      const hp = J["hip" + S_], kn = J["knee" + S_], an = J["ankle" + S_], upright = Math.abs(hp[1] - an[1]) > 0.8 * k && Math.abs(kn[0] - an[0]) < 0.25 * k, ax = an[0];
      const pts = upright ? [[ax, hp[1] + 0.2 * k], [ax, (hp[1] + an[1]) / 2], [ax, an[1]]] : [[hp[0], hp[1]], [kn[0], kn[1]], [an[0], an[1]]];
      const sd2 = [], sd1 = [];
      pts.forEach((q, i) => { const a0 = pts[Math.max(0, i - 1)], b0 = pts[Math.min(2, i + 1)], d = up_(a0, b0), nm = [-d[1], d[0]]; sd1.push([q[0] + nm[0] * legW[i] / 2, q[1] + nm[1] * legW[i] / 2]); sd2.push([q[0] - nm[0] * legW[i] / 2, q[1] - nm[1] * legW[i] / 2]); });
      const body = [...sd1, ...sd2.slice().reverse()];
      out.push({ depth: shellY - 0.0004, svg: shape(body, MIKE.trou, { line: false, seed: seed + 40 }) + ln(sd1, ow * 0.8, { seed: 41 }) + ln(sd2, ow * 0.8, { seed: 42 }) });
    }
  }
  out.push({ depth: shellY, svg: under });
  // (5) M3: the sleeve ROUNDS into the mitten (a coat-brown cuff cap, no square); only HIS left cuff (S_ L) is frayed: 4 nicks, lining #F0DDC1. The right cuff is plain coat brown; coat B: plain rounded cuffs on both.
  const armDep = (S_) => (J["shoulder" + S_][2] + J["elbow" + S_][2] + J["wrist" + S_][2]) / 3 + 0.35;
  for (const S_ of st.plaster ? ["L"] : ["L", "R"]) {
    const el = J["elbow" + S_], wr = J["wrist" + S_], u = up_(el, wr), nrm = [-u[1], u[0]], aw = P.armW * k * (st.big ? 0.62 : 0.8) / 2 * 1.02, e = [wr[0] - u[0] * 0.03 * k, wr[1] - u[1] * 0.03 * k], dep = 0.075 * k;
    const at2 = (a, b) => [e[0] + nrm[0] * a + u[0] * b, e[1] + nrm[1] * a + u[1] * b];
    const arc = Array.from({ length: 9 }, (_, i) => { const a = Math.PI * i / 8; return at2(-aw * Math.cos(a), dep * Math.sin(a)); });
    if (S_ === "L" && !st.big) {
      const fray = arc.map((q, i) => { const d = (i % 2 ? 0.05 : 0.016) * k; return [q[0] + u[0] * d, q[1] + u[1] * d]; }).map((q, i) => (i === 0 || i === 8) ? at2(i === 0 ? -aw : aw, 0.012 * k) : q);
      out.push({ depth: armDep(S_) + 0.0005, svg: sh([...fray, ...arc.slice().reverse()], MIKE.lining, iw, { seed: 15 }) });
    }
    out.push({ depth: armDep(S_) + 0.001, svg: sh([at2(-aw, -0.1 * k), ...arc, at2(aw, -0.1 * k)], coatCol, ow * 0.8, { seed: 16 }) });
  }
  // (6) C / D: plaster on HIS right forearm in a sling, thumb peeking
  if (st.plaster) {
    const el = J.elbowR, wr = J.wristR, u = up_(el, wr), nrm = [-u[1], u[0]], w = P.armW * k * 0.62, a0 = lerpP(el, wr, 0.05), a1 = lerpP(wr, el, 0.2);
    const dp = armDep("R") + 0.002, drop = 0.08 * k;
    let sv = sh([[el[0] - nrm[0] * w, el[1] - nrm[1] * w + 0.02 * k], [wr[0] - u[0] * 0.06 * k - nrm[0] * w, wr[1] + drop], [wr[0] - u[0] * 0.06 * k + nrm[0] * w, wr[1] + drop], [el[0] + nrm[0] * w, el[1] + nrm[1] * w + 0.02 * k]], "#E3D8C8", iw, { seed: 20 });
    const cast = [[a0[0] - nrm[0] * w, a0[1] - nrm[1] * w], [a1[0] - nrm[0] * w * 0.92, a1[1] - nrm[1] * w * 0.92], [a1[0] + nrm[0] * w * 0.92, a1[1] + nrm[1] * w * 0.92], [a0[0] + nrm[0] * w, a0[1] + nrm[1] * w]];
    sv += sh(cast, MIKE.plaster, ow * 0.8, { seed: 21 });
    sv += clipped("pl" + owner, cast, shape([[a0[0] + nrm[0] * w * 0.25, a0[1] + nrm[1] * w * 0.25], [a1[0] + nrm[0] * w * 0.25, a1[1] + nrm[1] * w * 0.25], [a1[0] + nrm[0] * w * 1.3, a1[1] + nrm[1] * w * 1.3], [a0[0] + nrm[0] * w * 1.3, a0[1] + nrm[1] * w * 1.3]], MIKE.plasterS, { line: false }));
    // the sling strap: from the shoulder opposite the cast over the neck to the elbow
    const nk = J.neck, strap = [[nk[0] - nrm[0] * 0.0 + 0.1 * k, nk[1] - 0.02 * k], [J.shoulderL[0] + 0.0 * k, J.shoulderL[1] - 0.02 * k], [lerpP(J.shoulderR, el, 0.5)[0], lerpP(J.shoulderR, el, 0.5)[1] - 0.15 * k], [el[0] - 0.05 * k, el[1] + 0.03 * k]];
    out.push({ depth: dp, svg: sv });
  }
  // (7) the crutch (C): pad under HIS left armpit, tip 0.5 hh outside the left foot; wood #B8894A, one pad + one peg; behind the left arm so the fist closes over it
  if (st.crutch) {
    const pd = c.proj(CRUTCH.pad), tp = c.proj(CRUTCH.tip), u = up_(tp, pd), nrm = [-u[1], u[0]], wd = 0.06 * k, pg = c.proj(CRUTCH.peg());
    let cr = sh([[tp[0] - nrm[0] * wd * 0.8, tp[1] - nrm[1] * wd * 0.8], [pd[0] - nrm[0] * wd, pd[1] - nrm[1] * wd], [pd[0] + nrm[0] * wd, pd[1] + nrm[1] * wd], [tp[0] + nrm[0] * wd * 0.8, tp[1] + nrm[1] * wd * 0.8]], MIKE.wood, iw * 1.2, { seed: 25 });
    cr += sh([[pd[0] - nrm[0] * 0.17 * k - u[0] * 0.03 * k, pd[1] - nrm[1] * 0.17 * k - u[1] * 0.03 * k], [pd[0] + nrm[0] * 0.17 * k - u[0] * 0.03 * k, pd[1] + nrm[1] * 0.17 * k - u[1] * 0.03 * k], [pd[0] + nrm[0] * 0.17 * k + u[0] * 0.05 * k, pd[1] + nrm[1] * 0.17 * k + u[1] * 0.05 * k], [pd[0] - nrm[0] * 0.17 * k + u[0] * 0.05 * k, pd[1] - nrm[1] * 0.17 * k + u[1] * 0.05 * k]], "#9A6E39", iw, { seed: 26 });
    cr += ln([[pg[0] - 0.09 * k, pg[1]], [pg[0] + 0.09 * k, pg[1]]], iw * 1.6, { taper: 0.1 });
    out.push({ depth: armDep("L") - 0.01, svg: cr });
  }
  return out;
}

// ================================================================ the skin
export function mikeSkin(o = {}) {
  const costume = o.costume ?? "A", big = costume === "B", C = costume === "C" || costume === "D";
  const st = { big, hat: o.hat ?? costume !== "D", crush: costume === "C" || costume === "D" ? costume === "C" : false, tape: costume === "C", plaster: o.plaster ?? C, crutch: o.crutch ?? costume === "C", open: o.open ?? 0, frost: o.frost ?? 0 };
  return {
    skinCol: MIKE.skin, line: MIKE.ink, lineW: 6 / 164,
    top: { col: big ? MIKE.coatB : MIKE.coat, sleeve: 1, taper: big ? [1, 0.8, 0.62] : [1.1, 1.0, 0.8], cap: big ? 0.3 : 0.3 },   // r2: the sleeve tapers to the cuff, a small shoulder cap (no puffed ball)
    bottom: { kind: "trousers", col: MIKE.trou },   // the coat is drawn whole by the over hook (the kit's skirt flares)
    shoe: { col: MIKE.boot, kind: "boot" },
    over: (c) => over(c, st),
    head: (c) => (big ? scarf(c) : "") + head(c, st),
    hand: (c) => mitten({ ...c, scale: c.scale * 1.55, thumbSep: true, flip: (/\.R$/.test(String(c.owner))) !== (Math.cos((c.ang ?? 0) * D2R) < -0.3), skin: MIKE.skin, skinS: MIKE.skinS, line: MIKE.ink, w: Math.max(2, 5 * c.k / 164), glass: c.hand?.glass, bar: c.hand?.bar, k: c.k, holds: c.hand?.holds, reach: c.hand?.reach, touch: c.hand?.touch }),
  };
}
export function mikeCh(costume = "A", o = {}) { return { name: "mike", prop: costume === "B" ? "mikeBig" : "mike", skin: mikeSkin({ ...o, costume }), look: "oldcel" }; }

// ================================================================ S34: Mike on his back in the snow (Sol malloy-3-snow.png), a hook for parkSol(t, { mike })
// r5 (4 Dec): FLAT layered figure at Sol's design px (1080 x 1920), no rotated standing rig. Every number below was read off malloy-3-snow.png (x, y in design px):
//   head (kit head, sleep face, tilted -50, drawn HEAD_S x kit) centre (245,1090) with dark hair behind it up to (60,965); coat outline x 30..850, y 1205..1750; collar / lapels (205,1270)-(540,1290),
//   toggle (455,1462), patches (435,1595) and (770,1545); left (viewer) arm out to the left: elbow (30,1425), cuff (215,1600), mitten (290,1600); right arm on the belly side: cuff (700,1420), mitten (700,1465);
//   two legs splayed to boots (635,1790) and (885,1735), soles toward the viewer. Footprint x 30..985, y 960..1910: clear of the bucket (720..945 x 1160..1365) and the ice star (830..1020 x 1395..1530).
export const LYING = { tilt: -50, breathPeriod: 3, rise: 1.6, headS: 0.74 };   // tilt = the head's rotation on screen (deg, - = counter-clockwise); rise = chest rise in px; headS = head scale against the old rig scale (tuned to Sol's 300 x 285 head)
export function mikeLyingSol(ctx) {
  const t = ctx.t ?? 0, K = 300, ch = mikeCh("A", { open: 0.55, frost: 1, hat: false }), P = propOf(ch.prop), I = MIKE.ink, SN = "#EEF3FB", SNS = "#8EA4C8", SNI = "#3B4A70";
  const b = 0.5 - 0.5 * Math.cos(2 * Math.PI * t / LYING.breathPeriod), up = -LYING.rise * b;
  // the head: the kit head on its own, tilted, at ctx.head
  let cap = [0, 0], headSvg = ""; const base = ch.skin.head; const chc = { ...ch, skin: { ...ch.skin, head: (c) => { cap = [c.x, c.y]; headSvg = base(c); return ""; } } };
  const at = { x: 540, y: 1000, k: K, yaw: 0, owner: "s34" };
  drawFigure(chc, { ...stand(0.4, { contra: 0 }, ch.prop), expr: { s: "sleep", bubble: 0, noCollar: true }, breath: 0, head: { yaw: 0, tilt: LYING.tilt, nod: 0 } }, at);
  const hs = (Math.hypot(ctx.boots[0] - ctx.head[0], ctx.boots[1] - ctx.head[1]) / (at.y - cap[1])) * LYING.headS;
  const G = (x, y, r, s) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(r)})">${s}</g>;`.slice(0, -1);   // local frame: origin (x,y), rotated r deg
  const Sh = (pts, f, o = {}) => shape(pts, f, { w: 6, col: I, ...o });
  const lump = (x, y, w, h, r, seed) => G(x, y, r,
    Sh([[-w / 2, 4], [-w * 0.42, -h * 0.65], [-w * 0.2, -h], [w * 0.06, -h * 0.78], [w * 0.3, -h * 0.95], [w * 0.5, -h * 0.35], [w * 0.47, 6], [w * 0.27, h * 0.22], [0, 3], [-w * 0.26, h * 0.24]], SN, { seed, w: 3.5, col: SNI })
    + shape([[-w * 0.4, 0], [-w * 0.1, h * 0.12], [w * 0.2, h * 0.1], [w * 0.44, 2], [w * 0.27, h * 0.22], [0, 3], [-w * 0.26, h * 0.24]], SNS, { line: false }));
  // ---- legs (behind the coat): trousers to the boots, soles toward the viewer
  const leg = (pts, seed) => Sh(pts, MIKE.trou, { seed });
  let s = leg([[470, 1700], [560, 1690], [640, 1740], [700, 1790], [600, 1810], [500, 1760]], 7201)
    + leg([[690, 1680], [790, 1640], [850, 1670], [880, 1740], [790, 1790], [720, 1760]], 7202)
    + shape([[560, 1700], [640, 1740], [690, 1780], [660, 1740], [610, 1700]], MIKE.trouS, { line: false });
  const boot = (cx, cy, rx, ry, r, seed) => G(cx, cy, r, Sh(ell(0, 0, rx, ry, 14), MIKE.boot, { seed }) + shape(ell(rx * 0.1, ry * 0.12, rx * 0.72, ry * 0.76, 12), MIKE.bootS, { seed: seed + 1, w: 3.5, col: I }) + Sh([[-rx * 0.5, ry * 0.62], [0, ry * 0.8], [rx * 0.5, ry * 0.62]], "none", { seed: seed + 2, w: 3 }).replace(/<path d="[^"]*" fill="none"\/>/, ""));
  s += boot(635, 1795, 88, 108, -8, 7210) + boot(885, 1735, 92, 112, 14, 7220);
  // ---- chest group (rises with the breath)
  let c = "";
  // coat body
  c += Sh([[205, 1262], [120, 1292], [62, 1358], [32, 1425], [70, 1492], [150, 1562], [225, 1650], [330, 1706], [432, 1752], [520, 1706], [620, 1696], [760, 1654], [852, 1652], [812, 1562], [752, 1472], [692, 1402], [612, 1352], [542, 1286], [470, 1236], [392, 1204], [300, 1262]], MIKE.coat, { seed: 7230 });
  c += shape([[330, 1706], [432, 1752], [520, 1706], [620, 1696], [760, 1654], [852, 1652], [830, 1620], [700, 1630], [560, 1650], [440, 1690]], MIKE.coatS, { line: false, seed: 7231 });   // hem shade
  c += shape([[470, 1450], [560, 1520], [640, 1600], [700, 1640], [600, 1690], [480, 1600]], MIKE.coatS, { line: false, seed: 7232 });   // fold between the arm and the skirt
  // shirt + chest V under the lapels
  c += Sh([[298, 1268], [372, 1250], [420, 1316], [432, 1400], [372, 1388], [330, 1330]], MIKE.cream, { seed: 7240, w: 4 });
  c += Sh([[342, 1296], [386, 1298], [400, 1352], [374, 1380], [346, 1338]], MIKE.skin, { seed: 7241, w: 3.5 });
  c += ink([[300, 1345], [318, 1330], [338, 1345], [322, 1360], [304, 1352]], { w: 3, col: I, seed: 7242 });   // shirt collar tab
  // lapels
  c += Sh([[212, 1272], [204, 1372], [270, 1405], [345, 1425], [446, 1462], [430, 1420], [392, 1350], [338, 1292], [296, 1262]], mix2(MIKE.coat, MIKE.coatS, 0.3), { seed: 7250 });
  c += Sh([[404, 1226], [470, 1246], [545, 1292], [526, 1336], [478, 1404], [450, 1462], [440, 1392], [430, 1316], [412, 1262]], mix2(MIKE.coat, MIKE.coatS, 0.3), { seed: 7251 });
  c += ink([[212, 1300], [214, 1385], [275, 1412], [436, 1462]], { w: 5, col: I, seed: 7252 });
  // left sleeve (viewer's left): shoulder to the cuff at the mitten
  c += Sh([[122, 1296], [64, 1360], [32, 1425], [72, 1492], [152, 1564], [215, 1606], [318, 1560], [336, 1520], [276, 1462], [214, 1392], [196, 1330]], mix2(MIKE.coat, MIKE.coatS, 0.12), { seed: 7260 });
  c += ink([[204, 1380], [262, 1470], [332, 1530]], { w: 5, col: I, seed: 7261 });   // the arm's inner edge
  // right sleeve: from the shoulder over the side to the cuff
  c += Sh([[540, 1288], [600, 1352], [690, 1396], [748, 1440], [746, 1508], [690, 1520], [650, 1470], [596, 1418], [540, 1372]], mix2(MIKE.coat, MIKE.coatS, 0.12), { seed: 7270 });
  // toggle
  c += G(455, 1462, -12, Sh([[-34, -12], [34, -16], [40, 6], [-30, 14]], MIKE.brass, { seed: 7280, w: 4 }) + Sh(ell(-34, 0, 13, 13, 8), MIKE.brass, { seed: 7281, w: 4 }) + ink([[-8, -11], [-8, 10]], { w: 3, col: I, seed: 7282 }));
  // patches
  c += G(435, 1597, -10, Sh([[-56, -68], [58, -72], [62, 70], [-52, 74]], MIKE.patch1, { seed: 7290, w: 4 }) + [-40, -10, 20, 50].map((yy, i) => ink([[-66, yy], [-44, yy]], { w: 3, col: I, seed: 7291 + i })).join("") + [-30, 4, 36].map((xx, i) => ink([[xx, 62], [xx, 86]], { w: 3, col: I, seed: 7296 + i })).join(""));
  c += G(772, 1548, 24, Sh([[-56, -38], [54, -40], [56, 40], [-54, 42]], MIKE.patch2, { seed: 7300, w: 4 }) + [-24, 0, 24].map((xx, i) => ink([[xx, 34], [xx, 56]], { w: 3, col: I, seed: 7301 + i })).join("") + [-20, 8].map((yy, i) => ink([[-66, yy], [-44, yy]], { w: 3, col: I, seed: 7305 + i })).join(""));
  // mittens with a fur cuff
  const mitt = (x, y, r, seed, flip) => G(x, y, r, `<g transform="scale(${flip} 1)">` + Sh(ell(-54, -38, 18, 32, 8), "#E5776E", { seed: seed + 1, w: 4 }) + Sh(ell(2, -52, 58, 68, 12), "#E5776E", { seed, w: 5 }) + shape(ell(22, -48, 30, 52, 10), "#C9605E", { line: false })
    + Sh(ell(-4, 4, 60, 22, 10), MIKE.cream, { seed: seed + 2, w: 4 }) + ink([[-30, 12], [-12, 20]], { w: 3, col: I, seed: seed + 3 }) + `</g>`);
  c += mitt(265, 1556, 150, 7320, 1);   // left (viewer's left) mitten, cuff up-left, fingers down-right
  c += mitt(655, 1425, 140, 7340, -1);   // right mitten on the belly side
  // snow caps hugging the coat edges
  [[150, 1308, 120, 44, -22], [262, 1272, 88, 36, -24], [108, 1410, 150, 50, -12], [242, 1490, 160, 48, -20], [452, 1232, 100, 34, 12], [630, 1362, 100, 34, -10], [418, 1548, 96, 30, -8], [135, 1655, 80, 26, -20]]
    .forEach(([x, y, w, h, r], i) => { c += lump(x, y, w, h, r, 7400 + i * 3); });
  s += `<g transform="translate(0 ${n(up)})">${c}</g>`;
  // boot caps
  s += lump(628, 1722, 150, 52, -6, 7500) + lump(884, 1656, 128, 52, 18, 7503);
  // ---- head: hair mass behind, then the kit head
  const hx = ctx.head[0], hy = ctx.head[1];
  const hair = G(hx - 36, hy - 30, -45, Sh(ell(0, 0, 138, 150, 14), "#5C3E33", { seed: 7600 }));
  s += `<g transform="translate(0 ${n(up * 0.6)})">${hair}<g transform="translate(${n(hx)} ${n(hy)}) scale(${n(hs)}) translate(${n(-cap[0])} ${n(-cap[1])})">${headSvg}</g>` + lump(210, 1262, 96, 38, -20, 7610) + `</g>`;
  // ---- the fallen hat at ctx.hat: soft fedora on its brim, a dent in the crown, a snow cap
  const [px, py] = ctx.hat, H = (x, y) => [px + x, py + y - 48], hp = (a) => a.map(([x, y]) => H(x, y));
  const hat = G(px + 10, py - 18, 10, Sh(ell(0, 22, 168, 40, 18), MIKE.hat, { seed: 7700 }) + shape(ell(0, 34, 150, 22, 16), MIKE.hatS, { line: false, seed: 7701 })
    + Sh([[-92, 20], [-94, -22], [-72, -56], [-20, -72], [30, -64], [72, -50], [100, -18], [104, 20], [0, 40]], MIKE.hat, { seed: 7702 })
    + shape([[-93, -2], [0, 14], [102, -2], [104, 20], [0, 40], [-92, 20]], MIKE.band, { line: false, seed: 7703 })
    + ink([[-93, -2], [0, 14], [102, -2]], { w: 4, col: I, seed: 7704 }) + ink([[-62, -42], [-24, -56], [14, -48]], { w: 4, col: I, seed: 7705 }))
    + lump(px - 18, py - 96, 130, 44, -8, 7710) + lump(px + 70, py + 42, 110, 22, -8, 7714);
  return s + hat;
}
const mix2 = (a, b, u) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - u) + parseInt(b.slice(i, i + 2), 16) * u).toString(16).padStart(2, "0")).join("");

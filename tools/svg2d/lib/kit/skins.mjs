// Character kit: skins for the motion sheets only. A skin = { skinCol, top: { col, sleeve }, bottom: { kind, col, hem, legCol }, shoe: { col, kind }, line,
// back(ctx), over(ctx), head(ctx), hand(ctx) } (hooks optional). A board's own cast brings its own skins; these two are only test dummies.
// head ctx = { x, y (head centre px), k = the DRAWN head height px (headK x u), u = the body unit px, headK, yaw (what the camera sees), tilt (screen rotation deg), nod, expr, blink, talk, owner, look }
// hook ctx (back, over) = { J (joints px), k (body unit px), HD (drawn head px), yaw, owner, look, P (the set), depth }. skin.glove = "#hex" or { L, R }: the kit mitten in glove colour
// (pose.hands.X.glove overrides per hand). bottom.kind "coat": two coat tails on the hips + knees over trouser legs (legCol), hem, opening (body.mjs).


const D2R = Math.PI / 180;
const ell = (x, y, rx, ry, rot, m = 14) => Array.from({ length: m }, (_, i) => { const a = i / m * Math.PI * 2, px = Math.cos(a) * rx, py = Math.sin(a) * ry, r = rot * D2R; return [x + px * Math.cos(r) - py * Math.sin(r), y + px * Math.sin(r) + py * Math.cos(r)]; });
const rotp = (dx, dy, rot) => { const r = rot * D2R; return [dx * Math.cos(r) - dy * Math.sin(r), dx * Math.sin(r) + dy * Math.cos(r)]; };

// a plain oval head with a nose wedge that shows which way it faces and a hair cap that shows the back; no face
function ovalHead(c, skin, hair) {
  const { x, y, k, yaw, tilt, look } = c, sy = Math.sin(yaw * D2R), cy = Math.cos(yaw * D2R);
  let s = look.shape(ell(x, y, k * (0.38 + 0.06 * Math.abs(sy)), k * 0.5, tilt), skin, { seed: 11 });
  if (cy < -0.25) s += look.shape(ell(x, y - 0.05 * k, k * 0.4, k * 0.48, tilt), hair, { seed: 12 });
  else s += look.shape(ell(x, y - 0.3 * k, k * 0.36, k * 0.24, tilt, 10).map((p) => p), hair, { seed: 13 });
  if (cy > -0.1) {
    const o = rotp(sy * 0.3 * k, 0.07 * k, tilt), a = [x + o[0], y + o[1]], d = Math.sign(sy) || 1, w = Math.abs(sy) > 0.35 ? 0.12 : 0.05;
    const p1 = rotp(0, -0.05 * k, tilt), p2 = rotp(d * w * k * 2.2, 0.07 * k, tilt), p3 = rotp(0, 0.11 * k, tilt);
    s += look.line([[a[0] + p1[0], a[1] + p1[1]], [a[0] + p2[0], a[1] + p2[1]], [a[0] + p3[0], a[1] + p3[1]]], look.lw, look.ink);
  }
  return s;
}

// neutral grey test skin
export const MANNEQUIN = {
  skinCol: "#bdb8c9", top: { col: "#8f89a8", sleeve: 1 }, bottom: { kind: "trousers", col: "#6f6a8c" }, shoe: { col: "#4a4560", kind: "shoe" },
  head: (c) => ovalHead(c, "#bdb8c9", "#5c5774"),
};

// one dressed demo (a coat, trousers, dark hair), with a belt through the `over` hook
export const DEMO = {
  skinCol: "#f2b49a", top: { col: "#c0432f", sleeve: 1 }, bottom: { kind: "trousers", col: "#3a4a7a" }, shoe: { col: "#2a1d1a", kind: "shoe" },
  over: (c) => {
    const w = c.J.waist, p = c.J.pelvis, m = [(w[0] + p[0]) / 2, (w[1] + p[1]) / 2], wid = c.k * 0.5;
    return c.look.line([[m[0] - wid, m[1]], [m[0] + wid, m[1]]], c.look.lw * 2.4, "#2a1d1a");
  },
  head: (c) => ovalHead(c, "#f2b49a", "#3a2418"),
};
// the same dummy in a skirt, to try the skirt / robe path
export const DEMO_SKIRT = { ...DEMO, top: { col: "#5a8f6a", sleeve: 0.55 }, bottom: { kind: "skirt", col: "#7a4a8a", hem: 1.2, legCol: "#f2b49a" }, shoe: { col: "#2a1d1a", kind: "shoe" } };
export const SKINS = { MANNEQUIN, DEMO, DEMO_SKIRT };

// ---- sleepingBag(o) -> an `over` hook (Bodom 3 Dec 2026, KIT NEEDS 7; the bed-peek pattern): a quilted bag built from the PROJECTED joints, so it follows the
// body at any yaw / at.rot and rises with a knee (legPoles lift). Use it as skin.over (or call it inside your own over). o = {
//   col (#5f6b4a), shade (col mixed 0.32 to black: the side away from the light), shadeSide (1 = the figure's right on screen in a front view, -1 left, 0 none),
//   w (2.5 hh wide), d (1.1 hh thick: what a side view sees), top (0.25 hh below the shoulder line: the collar shows above), foot (0.35 hh past the toes),
//   band (#d9cdb4 the turned-back flannel top, 0.3 hh; null = none), stitch (0.55 hh between the quilt channels across the bag) }
// Depth: just over the torso, the legs and both arms (the arms are inside the bag) unless the pose flags a hand `top: true` (a forearm lying on the bag); the head is always drawn last, over the band. Origin / size: the bag hangs on the joints, no origin of its own.
const mix = (a, b, u) => { const A = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), B = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16)); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, "0")).join(""); };
export function sleepingBag(o = {}) {
  const col = o.col ?? "#5f6b4a", sh = o.shade ?? mix(col, "#000000", 0.32), W = o.w ?? 2.5, Dp = o.d ?? 1.1, band = o.band === undefined ? "#d9cdb4" : o.band, step = o.stitch ?? 0.55;
  return (c) => {
    const { J, k, look } = c, Y = c.yaw * D2R, half = Math.hypot(Math.cos(Y) * W / 2, Math.sin(Y) * Dp / 2) * k;
    const md = (a, b, u = 0.5) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], S = md(J.shoulderL, J.shoulderR), Pl = J.pelvis, Kn = md(J.kneeL, J.kneeR), An = md(J.ankleL, J.ankleR);
    const ax = [An[0] - S[0], An[1] - S[1]], L = Math.hypot(ax[0], ax[1]) || 1, u = [ax[0] / L, ax[1] / L], nn = [-u[1], u[0]], go = (p, a, b = 0) => [p[0] + u[0] * a + nn[0] * b, p[1] + u[1] * a + nn[1] * b];
    // the feet stay inside: the foot station is as wide as the farthest heel / toe from the axis (+0.15 hh), so a side view's upturned feet make the small peak at the foot end
    const footOut = Math.max(...["toeL", "toeR", "heelL", "heelR"].map((q) => Math.abs((J[q][0] - An[0]) * nn[0] + (J[q][1] - An[1]) * nn[1]))) + 0.15 * k;
    const T0 = go(S, (o.top ?? 0.25) * k), E = go(An, (0.3 * c.P.foot + (o.foot ?? 0.35)) * k);
    // stations along the body: [point, half-width px] (shoulder, chest, hip rise, knees, feet, the rounded foot end)
    const st = [[T0, half], [md(T0, Pl), half * 1.02], [Pl, half * 1.06], [Kn, half * 0.9], [An, Math.max(half * 0.8, footOut)], [E, Math.max(half * 0.5, footOut * 0.7)]];
    const sideA = st.map(([p, w]) => go(p, 0, w)), sideB = st.map(([p, w]) => go(p, 0, -w)), endC = go(E, 0.12 * k);
    let s = look.shape([...sideA, endC, ...sideB.reverse()], col, { seed: 61 });
    const ss = o.shadeSide ?? 1;
    if (ss) { const sd = st.map(([p, w]) => go(p, 0, ss * w * 0.96)), ax0 = st.map(([p]) => go(p, 0, ss * half * 0.25)); s += look.shape([...ax0, ...sd.reverse()], sh, { seed: 62, line: false }); }
    // quilt channels across, every `step` hh from below the band to the foot end, bowed toward the feet; each sits on the station polyline (so it stays inside the outline over a raised knee)
    const segs = st.slice(1).map(([p, w], i) => ({ a: st[i], b: [p, w], l: Math.hypot(p[0] - st[i][0][0], p[1] - st[i][0][1]) / k })), len = segs.reduce((m, q) => m + q.l, 0);
    for (let a = (band ? 0.3 : 0) + step; a < len - 0.25; a += step) {
      let r = a, q = segs[0]; for (const g of segs) { q = g; if (r <= g.l) break; r -= g.l; }
      const f = Math.min(1, r / (q.l || 1)), p = md(q.a[0], q.b[0], f), w = (q.a[1] + (q.b[1] - q.a[1]) * f) * 0.9;
      s += look.line([go(p, 0, -w), go(p, 0.06 * k, 0), go(p, 0, w)], look.lw * 0.7, sh);
    }
    if (band) {
      const b0 = go(T0, -0.04 * k, 0), b1 = go(T0, 0.3 * k, 0), hw = half * 1.0;
      s += look.shape([go(b0, 0, -hw), go(b0, 0, hw), go(b1, 0, hw), go(b1, 0, -hw)], band, { seed: 63 });
      for (let x = -hw + 0.12 * k; x < hw - 0.06 * k; x += 0.16 * k) s += look.line([go(b1, -0.08 * k, x), go(b1, 0, x)], look.lw * 0.6, sh);   // blanket stitch on the band's edge
    }
    const arm = (S) => (J["shoulder" + S][2] + J["elbow" + S][2] + J["wrist" + S][2]) / 3 + 0.35;   // body.mjs's arm depth: the arms are INSIDE the bag unless a hand is flagged top
    return { depth: Math.max(J.waist[2], J.pelvis[2], J.kneeL[2], J.kneeR[2], J.ankleL[2], J.ankleR[2], arm("L"), arm("R")) + 0.01, svg: s };
  };
}

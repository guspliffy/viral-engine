// Character kit: skins for the motion sheets only. A skin = { skinCol, top: { col, sleeve }, bottom: { kind, col, hem, legCol }, shoe: { col, kind }, line,
// back(ctx), over(ctx), head(ctx), hand(ctx) } (hooks optional). A board's own cast brings its own skins; these two are only test dummies.
// head ctx = { x, y (head centre px), k, yaw (what the camera sees), tilt (screen rotation deg), nod, expr, blink, talk, owner, look }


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

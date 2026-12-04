// The Tokoloshe board, PART 3b: shots 31-36 (80.90-96.20 at 1x). Typed from SHOT-SPEC.md (31-36); numbers are the spec's, nothing chosen here except the caption split.
// The spec's `crop` boxes are done by the board camera (z = 1080 / box width, centre = box centre); views are drawn UNCROPPED so figures in page px stay aligned. Contract: header of tk.mjs.
export const shots = [];
const push = (s) => shots.push(s);
const cap = (x, y, width, ph) => ({ x, y, width, ...(ph ? { ph } : {}) });
const box = (a, b = a, w = 0) => { const q = a.map((v, i) => v + (b[i] - v) * w); return { z: 1080 / (q[2] - q[0]), cx: (q[0] + q[2]) / 2, cy: (q[1] + q[3]) / 2 }; };
const K0 = { E: (v) => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); } };
const FULL = [0, 0, 1080, 1920];
const GO = { x: 800, y: 1580, u: 4.4 };   // shot 31 seat point at the head end (pillow x 721-870)

// NEST view with gogo's hem + feet only (girl left out: SHOT-SPEC MISSING 2 fallback); gogo "sweep" k 1 at the nest scale, clipped to the gap (same clip as K.nest)
function nestView(x, threat, pull, drop = 0, _p = pull, who = true) {
  const { K } = x, T = x.t, { TP } = K;
  return K.tmView("NEST", { state: "MORNING", threat, pull: _p, broom: true, stoneScale: 1 }, () => {
    if (!who) return "";
    const h = TP.gogo({ light: "MORNING", waist: 1, t: T }), hp = TP.pose("gogo", "sweep", T, { k: 1, flip: true });
    return K.clip("cln2", [700, 0, 1080, 1000], TP.drawFigure(h, hp, { x: 1092, y: 960, u: 22, flip: true, owner: "gogo-nest" }));
  });
}
const pull33 = (u) => u < 0.3 ? 0 : u < 1.0 ? 0.55 * K0.E((u - 0.3) / 0.7) : u < 1.2 ? 0.55 : 0.55 + 0.45 * K0.E((u - 1.2) / 0.8);   // two tugs: 0 -> .55 by 1.0, hold 0.2 s, -> 1 by 2.0

// NEST-X stone shots (35, 36): the view + a falling satellite drop with a ripple at the puddle (puddle centre ~(433,1893); the view draws only the stone's own runoff)
function stoneView(x, threat, drop, extra, glow = "") {
  const { K } = x, T = x.t, { TM, LK } = K;
  TM.resetIds(); const r = TM.layers("NEST-X", { state: "NEST", threat, drop, t: T });
  return K.page(r.back + extra + r.light + glow + K.fin());
}
const satDrop = (u, t0, M) => {   // a drop falls from a reed tip (480,1780) to the puddle (433,1893) in 0.15 s before t0, then a ripple grows 0.5 s
  const f = (u - (t0 - 0.15)) / 0.15; let s = "";
  if (f >= 0 && f < 1) { const y = 1780 + 113 * f * f, x = 480 - 47 * f * f; s += `<path d="M${x},${y - 16} Q${x + 8},${y + 2} ${x},${y + 7} Q${x - 8},${y + 2} ${x},${y - 16}Z" fill="${M.stoneMRunoff}"/><circle cx="${x - 2}" cy="${y}" r="2.5" fill="${M.stoneMGlint}"/>`; }
  const w = (u - t0) / 0.5; if (w >= 0 && w < 1) s += `<ellipse cx="433" cy="1893" rx="${10 + 70 * w}" ry="${3 + 17 * w}" fill="none" stroke="${M.moonCut}" stroke-width="4" opacity="${0.8 * (1 - w)}"/>`;
  return s;
};
const pulse = (u, M, cx, cy) => { const p = 0.9 + 0.1 * Math.sin(2 * Math.PI * 0.7 * u); return `<ellipse cx="${cx}" cy="${cy}" rx="38" ry="10" fill="${M.stoneMGlint}" opacity="${(0.6 * (p - 0.8) / 0.2).toFixed(2)}" style="mix-blend-mode:screen"/>`; };   // glint 0.8 -> 1 at 0.7 Hz (extra on the view's own)

// ====================================================================== SHOT 31 (gogo's gasp, 1.6 s, no line)
push({ id: "31", at: 80.90, end: 82.50, cap: null,
  cam: (u, x) => { const c = box([400, 600, 1000, 1667]); return { ...c, z: c.z * (1 + 0.06 * x.K.lin(u / 1.6)) }; },
  fn: (u, x) => {
    const { K } = x, T = x.t, { E } = K, { TG, TP } = K;
    const r = K.lay(TG, "GOGO", { state: "RELIEF", threat: -0.6, bricksOut: 2 });
    const k = E((u - 0.35) / 0.85), grey = 1 - E(u / 0.8);   // k 0 gasp u 0-0.35, 0 -> 1 u 0.35-1.2; grey 1 -> 0 u 0-0.8
    const sh = u >= 0.5 && u < 1.6 ? 3 * Math.sin(u * 3 * 2 * Math.PI) : 0;   // both shake 3 Hz, 3 px
    const pair = TP.pair("hug", { x: GO.x, y: GO.y, u: 4.4, light: "RELIEF", lampSide: 1, bedY: 96, slip: 1, k, grey, t: T });
    return K.page(K.compose(r, `<g transform="translate(${(sh - 90 * k).toFixed(2)} 0)">${pair}</g>`, ""));   // X-P3: the pair eases 90 px left as the hug closes (k 0-1) so the bed post stays off her face
  } });

// ====================================================================== SHOT 32
push({ id: "32", at: 82.50, end: 85.10, cap: cap(540, 430, 940, "In the morning,|gogo swept|under the bed."),
  cam: (u, x) => box(FULL, [80, 200, 1000, 1836], x.K.lin(u / 2.6)),
  fn: (u, x) => {
    const { K } = x, T = x.t, { E, lin } = K, { TM, TP } = K, D2R = Math.PI / 180;
    const r = K.lay(TM, "MORNING", { state: "MORNING", threat: -0.3 + 0.2 * lin(u / 2.6) });
    // sweep k: two strokes (0 reach -> 1 drag, then back), then the pull that snags at u 1.75 (k .55), then a second pull .55 -> .6
    const stroke = (v) => v < 0.6 ? E(v / 0.6) : 1 - E((v - 0.6) / 0.2);
    const k = u < 0.8 ? stroke(u) : u < 1.3 ? E((u - 0.8) / 0.5) : u < 1.5 ? 1 - E((u - 1.3) / 0.2) : u < 1.75 ? 0.55 * E((u - 1.5) / 0.25) : u < 1.9 ? 0.55 : 0.55 + 0.05 * E((u - 1.9) / 0.7);
    const jerk = u >= 1.75 && u < 1.85 ? 6 * Math.sin(Math.PI * (u - 1.75) / 0.1) : 0, trem = u >= 1.9 && u < 2.6 ? 2 * Math.sin((u - 1.9) * 40) : 0, bend = 8 * E((u - 1.9) / 0.7);
    const go = TP.gogo({ light: "MORNING", waist: 1, slip: 0, t: T }), p = TP.pose("gogo", "sweep", T, { k, flip: true });
    p.pitch = (p.pitch ?? 0) + bend; if (u >= 1.9) p.expr = { ...(p.expr ?? {}), look: 0.9, lookY: 1 };
    const at = { x: 880 - jerk, y: 1760, u: 6.5, flip: true, owner: "gogo" };
    // broom: grip on the hand, bristle tip at the target under the bed (the tip x follows the stroke: 600 + 100 k = ~650 at the snag), grip slid along the handle to fit
    const gr = TP.joints(go, p, at).Jp.gripR, tip = [600 + 100 * k + trem, 1640], d = [tip[0] - gr[0], tip[1] - gr[1]], dist = Math.hypot(d[0], d[1]), th = Math.atan2(-d[0], d[1]) / D2R, g = 105 - dist / 6.5;
    const broom = `<g transform="translate(${gr[0].toFixed(1)},${gr[1].toFixed(1)}) rotate(${th.toFixed(2)})">${TP.prop("broom", 0, -g * 6.5, 6.5, {})}</g>`;
    { const f = TP.faceAt(go, p, at).cheek; K.face(f[0], f[1], 70); }
    return K.page(K.compose(r, broom, TP.drawFigure(go, p, at)));
  } });

// ====================================================================== SHOT 33
push({ id: "33", at: 85.10, end: 87.90, cap: cap(540, 430, 940, "Her broom pulled|out a nest|of river reeds."),
  cam: (u, x) => box(FULL, [100, 356, 980, 1920], x.K.E((u - 0.3) / 2.5)),
  fn: (u, x) => nestView(x, 0, 0, 0, pull33(u)) });

// ====================================================================== SHOT 34
push({ id: "34a", at: 87.90, end: 89.60, cap: cap(540, 430, 940, "It had been living|under her bed,|all along."),
  cam: (u, x) => ({ z: 1 + 0.06 * x.K.lin(u / 1.7), cx: 540, cy: 960 }),
  fn: (u, x) => {
    const { K } = x, T = x.t, { E, lin } = K, { TP } = K;
    return K.tmView("FACE-M", { state: "MORNING", threat: 0.1 * lin(u / 1.7) }, () => {
      const hch = TP.girl({ light: "MORNING", lampSide: -1, t: T }), hp = TP.pose("girl", "understands", T, { k: E((u - 0.2) / 1.2), at: { yaw: -30 } });
      hp.expr = { ...hp.expr, look: -0.7, lookY: 0.8 };   // eyes down-left toward the nest, u 0-1.7
      const c0 = TP.faceAt(hch, hp, { x: 0, y: 0, u: 24, owner: "girl" }).cheek, at = { x: 470 - c0[0], y: 900 - c0[1], u: 24, owner: "girl" };   // x / y solved so the face lands at (470, 900)
      K.face(470, 900, 150);
      return TP.drawFigure(hch, hp, at);
    });
  } });
push({ id: "34b", at: 89.60, end: 91.30, cap: cap(540, 430, 940),
  cam: (u, x) => box(FULL, [222, 731, 862, 1869], x.K.E(u / 1.7)),
  fn: (u, x) => nestView(x, 0.1, 1, 0, 1, false) });

// ====================================================================== SHOT 35
push({ id: "35", at: 91.30, end: 94.10, cap: cap(540, 430, 940, "And in the nest|lay the stone|she threw."),
  cam: (u, x) => box(FULL, [140, 250, 940, 1672], x.K.E(u / 2.8)),
  fn: (u, x) => { const M = x.K.LK.M; x.K.LK.mood(0.4); return stoneView(x, 0.4, 0, satDrop(u, 0.6, M) + satDrop(u, 1.9, M), pulse(u, M, 540 - 0.8 * 48, 1150 - 4.3 * 48)); } });

// ====================================================================== SHOT 36 (+ black tail 95.40-96.20)
push({ id: "36", at: 94.10, end: 95.40, cap: cap(540, 430, 940, "Still wet."),
  cam: (u, x) => box([140, 498, 940, 1920], [190, 676, 890, 1920], x.K.lin(u / 1.3)),   // X-P3: moved DOWN to the page bottom (1920) so runoff, puddle (y 1899) and the falling drop are in frame; same widths as the spec
  fn: (u, x) => {
    // drop 0 -> .2 u 0-0.45, .2 -> .85 u 0.45-1.05, .85 -> 1 u 1.05-1.25 (E each); cut at u 1.30 (the next framing is black)
    const d = u < 0.45 ? 0.2 * x.K.E(u / 0.45) : u < 1.05 ? 0.2 + 0.65 * x.K.E((u - 0.45) / 0.6) : 0.85 + 0.15 * x.K.E((u - 1.05) / 0.2);
    x.K.LK.mood(0.5); return stoneView(x, 0.5, d, "", "");
  } });
push({ id: "36k", at: 95.40, end: 96.20, cap: null,
  fn: (u, x) => x.K.page(`<rect width="1080" height="1920" fill="#000"/>`) });

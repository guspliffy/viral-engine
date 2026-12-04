// The Tokoloshe board, PART 3a: shots 25-30 (65.30-80.90 at 1x). Typed from SHOT-SPEC.md PART 3; numbers are the spec's, nothing chosen here. Contract: header of tk.mjs.
// The spec's `crop` boxes are done by the board camera (z = 1080 / box width, centre = box centre), so figures drawn in uncropped px stay aligned with the view.
import { logProp } from "../../../../tools/svg2d/lib/contacts.mjs";
export const shots = [];
const push = (s) => shots.push(s);
const cap = (x, y, width, ph) => ({ x, y, width, ...(ph ? { ph } : {}) });
const box = (a, b = a, w = 0) => { const q = a.map((v, i) => v + (b[i] - v) * w); return { z: 1080 / (q[2] - q[0]), cx: (q[0] + q[2]) / 2, cy: (q[1] + q[3]) / 2 }; };
const D2R = Math.PI / 180, DEG = 180 / Math.PI;
const mid = (a, b, w) => [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w];
const jolt = (c, px, a, b, hz = 3) => { const w = (c.u - a) / (b - a); return c.u >= a && c.u < b ? px * Math.sin(Math.PI * w) * Math.cos(w * hz * 2) : 0; };
const GO = { x: 820, y: 1580, u: 4.4 };   // gogo's seat point at the head end (pillow x 721-870)

// gogo lying back against the head rail, limp k (TP gogo "limp"), grey 0..1; returns { svg, gch, gp, at } (far + core + near in one go, girl not between)
function limpGogo(K, T, k, grey, parts = null) {
  const { TP } = K, gch = TP.gogo({ light: "DARK", lampSide: 1, slip: 1, grey, t: T }), gp = TP.pose("gogo", "limp", T, { seatY: 99, k }), at = { ...GO, owner: "gogo" };
  return { gch, gp, at, svg: TP.drawFigure(gch, gp, parts ? { ...at, only: parts } : at) };
}
// angle (deg, negative = up) from the creature's eyes to a px target, for TC look [0, dy]
function lookUp(K, pose, o, tx, ty, T, max = 40) {
  const m = K.TC.measure(pose, o, T), e = m.eyes.reduce((a, q) => [a[0] + q[0] / m.eyes.length, a[1] + q[1] / m.eyes.length], [0, 0]);
  return Math.max(-max, Math.min(max, -Math.atan2(e[1] - ty, Math.abs(tx - e[0])) * DEG));
}

// ====================================================================== SHOT 25
push({ id: "25a", at: 65.30, end: 66.50, cap: cap(540, 430, 940, "It was|on the bed."),
  cam: (u, x) => { const c = box([70, 300, 980, 1920], [130, 410, 950, 1868], x.K.E(u / 1.2)), j = u < 0.15 ? 6 * Math.sin(Math.PI * u / 0.15) : 0; return { ...c, cy: c.cy - j / c.z }; },   // 6 px frame drop u 0-0.15
  fn: (u, x) => {
    const { K } = x, T = x.t, { E } = K, { TG, TP, TC } = K;
    const r = K.lay(TG, "GOGO", { state: "DARK", threat: 1, bricksOut: 2, wet: true });
    const pair = TP.pair("hold", { x: GO.x, y: GO.y, u: 4.4, light: "DARK", lampSide: 1, bedY: 96, slip: 1, k: 0.7, t: T });
    const cr = u < 0.55 ? TC.body("bedclimb", { x: 120, y: 1240, k: 4.4, view: "side", facing: 1, wet: 1, rim: "moon", light: -1, lamp: 0.3 }, T)
      : TC.body("crouch", { x: 300, y: 1222, k: 4.4, view: "side", facing: 1, wet: 1, rim: "moon", light: -1, lamp: 0.3, tilt: -6 }, T);
    return K.page(K.compose(r, pair, cr));
  } });
push({ id: "25b", at: 66.50, end: 67.50, cap: cap(540, 430, 940),
  cam: (u, x) => ({ z: 1 + 0.08 * x.K.lin(u / 1.0), cx: 470, cy: 900 }),
  fn: (u, x) => {
    const { K } = x, T = x.t, { E } = K, { TG, TC } = K;
    const r = K.lay(TG, "GOGO-X", { state: "DARK", threat: 1 });
    const head = TC.head({ x: 470, y: 900 }, { k: 28, mouth: 0.3 + 0.7 * E((u - 0.1) / 0.5), flare: 1, yaw: 22, facing: 1, wet: 1, eye: 1, vis: 1 }, T);
    return K.page(K.compose(r, head, ""));
  } });

// ====================================================================== SHOT 26
push({ id: "26a", at: 67.50, end: 68.20, cap: null,
  cam: (u, x) => ({ z: 1 + 0.04 * x.K.lin(u / 0.7), cx: 540, cy: 960 }),
  fn: (u, x) => {
    const { K } = x, T = x.t, { E } = K, { TG, TC } = K;
    const r = K.lay(TG, "GOGO-X", { state: "DARK", threat: 1 });
    // gogo's hand: MISSING 1 fallback = TC.hands as is (its three finger lobes under the claws); fingers go slack u 0.45-0.7 = the claws' curl stays 1
    const h = TC.hands({ x: 700, y: 1330 }, { k: 30, view: "top", rot: 139, curl: 0.3 + 0.7 * E((u - 0.1) / 0.3), spread: 0.5, glint: 1, vis: 1, lamp: 0.3 }, T);
    return K.page(K.compose(r, h, ""));
  } });
push({ id: "26b", at: 68.20, end: 69.50, cap: cap(540, 430, 940, "Gogo!"),
  cam: (u, x) => { const c = box([460, 700, 1000, 1660]), j = u >= 0.05 && u < 0.4 ? 6 * Math.sin(Math.PI * (u - 0.05) / 0.35) : 0; return { ...c, cy: c.cy + j / c.z }; },
  fn: (u, x) => {
    const { K } = x, T = x.t, { E, lerp } = K, { TG, TP, TC } = K;
    const r = K.lay(TG, "GOGO", { state: "DARK", threat: 1, bricksOut: 2 });
    const k = 0.3 + 0.7 * E(u / 0.35), grey = E(u / 0.6);
    const info = TP.pairInfo("shake", { x: GO.x, y: GO.y, u: 4.4, light: "DARK", lampSide: 1, slip: 1, grey, t: T });
    const G = limpGogo(K, T, k, grey), gJ = TP.joints(G.gch, G.gp, G.at).Jp;
    const hch = TP.girl({ light: "DARK", lampSide: 1, t: T }), scream = u >= 0.05 && u < 0.8 ? 1 : 0;   // 68.25-69.00
    const hp = TP.pose("girl", "shake_gogo", T, { at: { yaw: -55 }, bend: 22, t: T, R: mid(gJ.shoulderR, gJ.elbowR, 0.4), L: mid(gJ.shoulderR, gJ.elbowR, 0.75), expr: { scream } });
    const girl = TP.drawFigure(hch, hp, info.girlAt), fx = TP.joints(hch, hp, info.girlAt).Jp.gripR;
    const stoneR = `<g style="filter:drop-shadow(0 0 3px #ffe9b0) drop-shadow(0 0 2px #ffe9b0)" transform="translate(${fx[0]} ${fx[1]}) scale(2) translate(${-fx[0]} ${-fx[1]})">${TP.held(hch, hp, info.girlAt, { kind: "stone", hand: "R" })}</g>`;   // the stone in her R fist: drawn over gogo's near arm and 2x about her grip so it reads at half size
    const gg = TP.drawFigure(G.gch, G.gp, { ...G.at, only: ["far", "core"] }) + girl + TP.drawFigure(G.gch, G.gp, { ...G.at, only: ["near"] }) + stoneR;
    const cr = TC.body("crouch", { x: 560, y: 1205, k: 4.4, view: "side", facing: 1, wet: 1, rim: "moon", light: -1, lamp: 0.3, hands: { n: { curl: 1, spread: 0.3 } } }, T);
    K.face(gJ.head[0], gJ.head[1], 60);
    return K.page(K.compose(r, gg, cr));
  } });

// ====================================================================== SHOT 27
push({ id: "27", at: 69.50, end: 71.30, cap: cap(540, 430, 940, "She held up|its stone."),
  cam: (u, x) => box([440, 620, 900, 1438], [440, 520, 900, 1338], x.K.E((u - 0.3) / 0.9)),
  fn: (u, x) => {
    const { K } = x, T = x.t, { E, lerp } = K, { TG, TP, TC } = K;
    const r = K.lay(TG, "GOGO", { state: "LAMP", threat: 0.7, bricksOut: 2 });
    const G = limpGogo(K, T, 1, 1), hch = TP.girl({ light: "LAMP", lampSide: 1, t: T });
    const hp = TP.pose("girl", "stone_up", T, { seatY: 87 }), at = { x: 800, y: 1580, u: 4.4, yaw: -40, owner: "girl-stone_up" };
    const jc = TP.joints(hch, hp, at).Jp, rise = E((u - 0.10) / 0.65);
    hp.hands.R = { px: mid([jc.shoulderR[0] - 10, jc.shoulderR[1] + 40], [770, 640], rise), pose: "grip", elbow: -1 };   // R fist (stone) up at (770, 640) on "held" 70.05
    const girl = TP.drawFigure(hch, hp, at) + TP.held(hch, hp, at, { kind: "stone", hand: "R" });
    const co = { x: 560, y: 1205, k: 4.4, view: "q3", facing: 1, wet: 1, rim: "lamp", lamp: 0.6, light: 1, pupil: 0.6 * E((u - 0.6) / 0.8) };
    const fist = hp.hands.R.px, up = E((u - 0.4) / 0.8) * lookUp(K, "frozen", co, fist[0], fist[1], T);
    const rel = u >= 0.3;   // it lets go of gogo's hand u 0.3: claws open
    const cr = TC.body("frozen", { ...co, look: [0, up], hands: { n: rel ? { curl: 0.2, spread: 0.7 } : { curl: 1, spread: 0.3 } } }, T);
    K.face(jc.head[0], jc.head[1], 60);
    return K.page(K.compose(r, G.svg + girl, cr));
  } });

// ====================================================================== SHOT 28
push({ id: "28a", at: 71.30, end: 72.05, cap: cap(540, 340, 940, "And threw it|as far as|she could."),
  cam: (u, x) => { const c = box([60, 380, 620, 1376]); return { ...c, z: c.z * (1 + 0.03 * x.K.lin(u / 0.75)) }; },
  fn: (u, x) => {
    const { K } = x, T = x.t, { lin } = K, { TG, TP, TC } = K;
    const r = K.lay(TG, "GOGO", { state: "LAMP", threat: 0.6, bricksOut: 2 });
    const G = limpGogo(K, T, 1, 1), hch = TP.girl({ light: "LAMP", lampSide: 1, t: T });
    const mir = (p) => { for (const h of ["R", "L"]) if (p.hands[h].aim) p.hands[h].aim = [180 - p.hands[h].aim[0], p.hands[h].aim[1]]; return p; };   // the pose is authored facing right (aim = screen deg): mirrored for the window on her left
    const kk = u < 0.31 ? lin(u / 0.30) : 1, hp = mir(TP.pose("girl", "throw", T, { k: kk, ground: 0 })), at = { x: 420, y: 1205, u: 4.4, yaw: -70, owner: "girl-throw" };
    const grip = TP.joints(hch, mir(TP.pose("girl", "throw", T, { k: 1, ground: 0 })), at).Jp.gripR;   // release point (k 1)
    let girl = TP.drawFigure(hch, hp, at), stone = "";
    if (u < 0.31) {
      logProp({ id: "stone", at: grip, grip, free: "thrown: the throw swing (k 0 -> 1 in 0.30 s) flings the stone more than 80 px per 1/12 s", state: "full" });   // logged first, so PROP_POP reads it as free
      girl += TP.held(hch, hp, at, { kind: "stone", hand: "R" });
    }
    else { const w = lin((u - 0.31) / 0.24), p = mid(grip, [230, 660], w); stone = TP.prop("stone", p[0], p[1], 4.4 * (1 - 0.3 * w), {}); }
    const co = { x: 560, y: 1205, k: 4.4, view: "q3", facing: -1, wet: 1, rim: "lamp", lamp: 0.6, light: 1 };
    const sp = u < 0.31 ? grip : mid(grip, [230, 660], lin((u - 0.31) / 0.24)), w2 = u >= 0.32 ? Math.min(1, (u - 0.32) / 0.28) : 0;
    const cr = TC.body("frozen", { ...co, look: [0, w2 * lookUp(K, "frozen", co, sp[0], sp[1], T)] }, T);
    K.face(at.x, at.y - 120 * 4.4, 60);
    return K.page(K.compose(r, G.svg + girl + stone, cr));
  } });
push({ id: "28b", at: 72.05, end: 73.70, cap: cap(540, 430, 940),
  cam: (u, x) => box([0, 100, 982, 1846], [98, 100, 1080, 1846], x.K.lin(u / 1.65)),
  fn: (u, x) => {
    const { K } = x, T = x.t, { lin } = K, { TG, TP } = K;
    const r = K.lay(TG, "YARD", { state: "YARD", threat: 0.3, stone: lin((u - 0.05) / 1.45), trail: 0 });
    const gi = TP.girl({ light: "LAMP", lampSide: 1, t: T });
    const arm = K.clip("c28b", [55, 900, 245, 1090], TP.drawFigure(gi, TP.pose("girl", "throw", T, { k: 1 }), { x: 150, y: 1260, u: 3.2, yaw: -160, owner: "girl-throw-win" }));
    return K.page(K.compose(r, arm, ""));
  } });

// ====================================================================== SHOT 29
push({ id: "29a", at: 73.70, end: 75.50, cap: cap(540, 430, 940, "It went after it...|into the dark."),
  cam: (u, x) => box([0, 0, 1080, 1920], [180, 320, 900, 1600], x.K.E((u - 0.9) / 0.9)),
  fn: (u, x) => {
    const { K } = x, T = x.t, { E, lin } = K, { TG, TP, TC } = K;
    LK_(K, 0.6);
    const r = K.lay(TG, "GAP", { state: "MOON", threat: 0.6, bricksOut: 2, shutter: "open", wet: true });
    // girl kneeling on gogo's bed, back to camera (throw k 1) at gapPx(40,96,150)
    const ga = TG.gapPx(40, 96, 150), hch = TP.girl({ light: "MOON", t: T });
    const gp = TP.pose("girl", "throw", T, { k: 1 }), gat = { x: ga[0], y: ga[1], u: 7.8, yaw: 160, owner: "girl-gap" }, girl = TP.drawFigure(hch, gp, gat);
    // back of her head, registered for the captions (r 50 = the head); not while the frame edge cuts through it (precheck FACE_EDGE: it is fully in, or fully out)
    const hd = TP.joints(hch, gp, gat).Jp.head, cm = x.s.cam(u, x), hy = (hd[1] - cm.cy) * cm.z + 960, hr = 50 * cm.z;
    if (!(hy - hr < 0 && hy + hr > 0)) K.face(hd[0], hd[1], 50);
    // creature leap: box centre (800,900) k 5.4 -> (540,800) k 3.4 over u 0.15-0.70 (E-in), then k 3.4 -> 2.6 clipped to the window opening, gone at u 0.90
    const e = E((u - 0.15) / 0.55), ein = e * e;
    const c0 = [800, 900], c1 = [540, 800], c = mid(c0, c1, ein);
    const k = u < 0.70 ? 5.4 + (3.4 - 5.4) * ein : 3.4 + (2.6 - 3.4) * ((u - 0.70) / 0.20);
    const v = { view: "side", facing: -1, wet: 1, rim: "moon", light: 1, k, x: 0, y: 0 };
    TC.resetIds(); const m = TC.measure("leap", v, T), cx = (m.box[0] + m.box[2]) / 2, cy = (m.box[1] + m.box[3]) / 2;
    let cr = "";
    if (u >= 0.15 && u < 0.90) { cr = TC.body("leap", { ...v, x: c[0] - cx, y: c[1] - cy }, T); if (u >= 0.70) cr = K.clip("c29a", [438, 679, 642, 883], cr); }
    return K.page(K.compose(r, girl, cr));
  } });
push({ id: "29b", at: 75.50, end: 77.20, cap: cap(540, 430, 940),
  cam: (u, x) => box([0, 0, 1080, 1920], [150, 300, 930, 1687], x.K.lin(u / 1.7)),
  fn: (u, x) => {
    const { K } = x, T = x.t, { E, lin } = K, { TG, TP, TC } = K;
    const r = K.lay(TG, "WINDOW", { state: "MOON", threat: 0.6, shutter: "open", t: T });
    const pr = TC.prints({ pts: [[470, 996, -90], [540, 994, -90], [610, 997, -90]], k: 8, squash: 0.3, drag: true }, T);
    let hand = "";
    if (u >= 1.5) {
      const w = lin((u - 1.5) / 0.2), gi = TP.girl({ light: "MOON", t: T }), p = TP.pose("girl", "yank_brick", T, { k: 0 });
      p.hands.R = { px: mid([1080, 1500], [620, 1000], w), pose: "grip", elbow: -1 };
      hand = TP.drawFigure(gi, p, { x: 620, y: 1840, u: 8, yaw: 180, owner: "girl-hand29b", only: ["armR"] });
    }
    return K.page(K.compose(r, hand, pr));
  } });

// ====================================================================== SHOT 30
push({ id: "30a", at: 77.20, end: 78.60, cap: cap(540, 430, 940, "She slammed the window...|and put the brick|back where it belonged."),
  cam: (u, x) => { const c = { z: 1, cx: 540, cy: 960 }; return { ...c, cy: c.cy + (u >= 0.62 && u < 0.80 ? 8 * Math.sin(Math.PI * (u - 0.62) / 0.18) : 0) }; },
  fn: (u, x) => {
    const { K } = x, T = x.t, { lin } = K, { TG, TP } = K;
    const slammed = u >= 0.62;
    const r = K.lay(TG, "WINDOW", { state: "MOON", threat: 0.4, shutter: slammed ? "slammed" : "open", t: T });
    const gi = TP.girl({ light: "MOON", t: T }), at = { x: 620, y: 1840, u: 8, yaw: 180, owner: "girl-30a" };
    const mirA = (q) => { for (const h of ["R", "L"]) if (q.hands[h].aim) q.hands[h].aim = [180 - q.hands[h].aim[0], q.hands[h].aim[1]]; return q; };   // slam_shutter's aims are screen angles authored pointing right: at yaw 180 they aim LEFT (mirror)
    const p = u < 0.30 ? TP.pose("girl", "yank_brick", T, { k: 0 }) : mirA(TP.pose("girl", "slam_shutter", T, { t: T }));
    let girl = TP.drawFigure(gi, p, at);
    if (u >= 0.05 && u < 0.30) girl += TP.held(gi, p, at, { kind: "brick", hand: "R" });
    K.face(620, 1840 - 120 * 8, 90);
    return K.page(K.compose(r, girl, ""));
  } });
push({ id: "30b", at: 78.60, end: 80.90, cap: cap(540, 430, 940),
  cam: (u, x) => box([0, 600, 742, 1920], [0, 0, 1080, 1920], x.K.E((u - 1.0) / 1.3)),
  fn: (u, x) => {
    const { K } = x, T = x.t, { E, lin } = K, { TS, TP } = K;
    const out = u >= 0.85 ? 0 : 1;
    const r = K.lay(TS, "LEGS", { state: "LAMP", threat: 0.3, bricksOut: out });
    const lift = u < 0.85 ? 30 * E(u / 0.4) * (1 - E((u - 0.8) / 0.05)) : 0;   // the corner rises 30 px
    // the bed corner: the lib's bed (mattress + springs in r.back, rail + posts in r.front) is tilted about its head-end pivot; lift = that tilt eased up by atan(lift / bed length), the floor bricks stay put
    let back = r.back, front = r.front;
    if (lift > 0) {
      const bo = { who: "girl", x: 540, fy: 1800, k: 19, legs: [0, 190], bricksOut: out, blanket: "flat", blanketU: [-4, 200], pillow: null, darnAt: -1, seed: 6, looseAt: 18 }, bed = TS.bedSide(bo);
      const re = new RegExp(bed.back.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\b(ts[a-z]*)\d+/g, "$1\\d+")), cut = bed.back.indexOf('<g transform="rotate(');
      if (cut > 0 && re.test(r.back)) {
        const da = Math.atan(lift / (190 * 19)) * DEG, rot = (g) => `<g transform="rotate(${da.toFixed(3)} ${540 + 190 * 19} ${1800 - 21 * 19})">${g}</g>`;
        back = r.back.replace(re, "") + bed.back.slice(0, cut) + rot(bed.back.slice(cut)); front = rot(bed.front);
      } else front = `<g transform="translate(0 ${-lift})">${r.front}</g>`;
    }
    const gi = TP.girl({ light: "LAMP", t: T }), p = TP.pose("girl", "shove_brick", T, { ground: 0 });
    const w = E((u - 0.15) / 0.65), slide = u < 0.9 ? 0 : E((u - 0.9) / 1.4), at = { x: 980 + 200 * slide, y: 1800, u: 19, yaw: -90, owner: "girl-30b", only: ["armL", "armR"] };
    const brick = TS.prop("brick", 1000 - 460 * w, 1800, 19, { pose: "edge" });
    return K.page(back + (r.moon ?? "") + front + brick + TP.drawFigure(gi, p, at) + r.light + K.fin());
  } });
function LK_(K, th) { K.LK.mood(th); }

// Kuchisake-onna, board slice p3c = shots 31-34 (SHOT-SPEC-P3 lines 139-217, SHOT-SPEC-P1 rules, 10 Dec 2026). Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, LK.defs(), captions.
// Frame order (home inside): S.back -> [KC.doorShadow] -> S.paper -> people -> S.mid -> S.front -> [KH.gapSliver] -> S.light -> LK.grade() -> LK.vignette() -> LK.grain(frame).
// 31 grandma whispers (VH31 view); 32 the candy under the door (H-GAP, the girl's arm only, the mitten tips); 33 the calm beat (H-DOOR, shadow still); 34 the bend, "Am I pretty?", SNIP (H-SHADOW push).
// The shadow is ONE silhouette (SPEC-P3 top): KC.doorShadow(her, td, { x, y: the paper's feet line (h 0), k: paper khh x 1.02 }, { clip: paper rect, dir: -1 }), td frozen at 0 in 33.
import * as LK from "../../../../tools/svg2d/lib/legend-kuchi-look.mjs";
import * as KW from "../../../../tools/svg2d/lib/legend-kuchi-world.mjs";
import * as KH from "../../../../tools/svg2d/lib/legend-kuchi-home.mjs";
import * as KP from "../../../../tools/svg2d/lib/legend-kuchi-props.mjs";
import * as KC from "../../../../tools/svg2d/lib/legend-kuchi-creature.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { attachedArm } from "../../../../tools/svg2d/lib/limbs.mjs";
import { gripTarget, heldProp, logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const n1 = (v) => Math.round(v * 10) / 10;

const her = KC.kuchi();
const girl0 = preset("girl-school", { owner: "girl", cheek: "off" });
const gran = preset("granny-kappogi", { owner: "gran" });
const G_STAND = actor(girl0, { dir: 1, blinks: [] }).stand(120), N_STAND = actor(gran, { dir: -1, blinks: [] }).stand(120), N_BACK = actor(gran, { dir: 1, blinks: [] }).stand(120);
const GIRL_ID = { 33: 1.4 };   // breath multipliers per shot (33 eases 1.4 -> 1 by 84.4)
let BEATS = null;

// a draw with the head log open: the first log entry of `owner` (the caller's log stays intact)
function probeHead(fn, owner) {
  const prev = globalThis.__HEADLOG; globalThis.__HEADLOG = [];
  fn(); const h = globalThis.__HEADLOG.find((q) => q.owner === owner); globalThis.__HEADLOG = prev; return h;
}
const frameStart = (x, t, num) => { resetIds(); LK.resetIds(); KP.resetIds(); const th = LK.shotThreat(num, (t - x.t0) / (x.t1 - x.t0)); LK.mood(th); return th; };
const frameEnd = (S, t, gap = "") => S.mid + S.front + gap + S.light + LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30));
const breathed = (p, m) => ({ ...p, breathAmp: (p.breathAmp ?? 0.05) * m, breathSh: (p.breathSh ?? 0.05) * m });
const pulse = (t, t0, d = 0.09) => (t >= t0 && t < t0 + d ? Math.sin(Math.PI * (t - t0) / d) : 0);
// the paper in px: rect + feet line (h 0) + x centre; the shadow's k = paper khh x 1.02 (d 8 cm) x 1.5 (FIX-1 D1)
function paperOf(S) {
  const c = S.cam, a = c.project([7450, 4400, 172]), b = c.project([7750, 4400, 25]), f = c.project([7600, 4400, 0]);
  return { x0: Math.min(a.x, b.x), x1: Math.max(a.x, b.x), y0: Math.min(a.y, b.y), y1: Math.max(a.y, b.y), feetY: f.y, cx: f.x, k: S.at.paperTop.khh * 1.02 * 1.5 };
}
// FIX-1 D1: the door shadow is OVER the paper (S.back + S.paper + shadow + people), #0b1022 at .9, k x 1.5
const SHC = { col: "#0b1022", op: 0.9 };
const clipRect = (r, svg) => { const id = LK.uid("sc"); return `<clipPath id="${id}"><rect x="${n1(r[0])}" y="${n1(r[1])}" width="${n1(r[2])}" height="${n1(r[3])}"/></clipPath><g clip-path="url(#${id})">${svg}</g>`; };
const shadowHead = (k) => { KC.doorShadow(her, 0, { x: 0, y: 0, k }, { dir: -1, silent: true }); return KC.last.head; };   // head centre of the still shadow, relative to its origin

// ---------------------------------------------------------------- shot 31: grandma whispers "Give it back. Under the door."
const VH31 = { C: [7560, 4640, 125], yaw: -45, pitch: 2, F: 2564, cx: 540, cy: 975 };
function draw31(t, x) {
  const th = frameStart(x, t, 31);
  const S = KH.home(null, t, { view: VH31, threat: th, pendant: 0, glow: 1, bar: 1 });
  const g = S.cam.project([7690, 4520, 0]), k = Math.min(S.k(7690, 4520), 331), tk = x.talk("L23", t);   // k ~331 (spec); S.k gives 361, which would put the head under the caption clear line (640 + 0.5 k = 820 > 808)
  const p = breathed(play(t, N_STAND).pose, 0.5);
  const pose = { ...p, blink: pulse(t, 79.45), expr: tk > 0.03 ? { state: "stern", talk: tk, look: 0.3 } : { state: "stern", look: 0.3 } };   // DEPARTURE: the elder's "calm"/"talk" draw closed lid arcs (a smile); "stern" keeps the eyes open and unblinking
  const gat = { x: g.x, y: g.y, k, yaw: -35, on: "floor" };
  // her head centre on the design anchor (540, 808): measured from a probe draw, never by eye
  const h0 = probeHead(() => drawLayered(gran, pose, gat), "gran");
  if (h0) { gat.x += 540 - h0.head[0]; gat.y += 808 - h0.head[1]; }
  const gh = probeHead(() => drawLayered(gran, pose, gat), "gran");
  if (gh) x.face(gh.head[0], gh.head[1], 0.4 * k);
  // the shadow (still, td 0) on the paper's right end, behind her: drawn in plane units (1 unit = 1 cm, hh = 25.5 x 1.02 x 1.5 cm) and mapped by the camera's local axes at the head point (7722, h 150); clipped to the paper quad
  const cam = S.cam, hp = [7722, 4400, 150], o = cam.project(hp), ex = cam.project([hp[0] + 1, hp[1], hp[2]]), eh = cam.project([hp[0], hp[1], hp[2] + 1]);
  const kp = 25.5 * 1.02 * 1.5, [hx, hy] = shadowHead(kp);
  const q = [[7450, 172], [7750, 172], [7750, 25], [7450, 25]].map(([X, Hh]) => cam.project([X, 4400, Hh]));
  const id = LK.uid("pq");
  const sh = `<clipPath id="${id}"><path d="M${q.map((p2) => `${n1(p2.x)},${n1(p2.y)}`).join("L")}Z"/></clipPath><g clip-path="url(#${id})"><g transform="matrix(${ex.x - o.x} ${ex.y - o.y} ${-(eh.x - o.x)} ${-(eh.y - o.y)} ${o.x} ${o.y})">${KC.doorShadow(her, 0, { x: -hx, y: -hy, k: kp }, { dir: -1, silent: true, ...SHC })}</g></g>`;
  return S.back + S.paper + sh + drawLayered(gran, pose, gat) + frameEnd(S, t);
}

// ---------------------------------------------------------------- shot 32: the candy under the door
const ROOT = { edge: "bottom", at: 0.45 };
function draw32(t, x) {
  const th = frameStart(x, t, 32);
  // the candy in the gap: cg 0 -> 1 over 80.60-80.90 (it touches the track at 80.60), 1 -> 0 over 81.48-81.58
  const cg = t < 81.40 ? ease((t - 80.60) / 0.30) : 1 - ease((t - 81.48) / 0.10);
  const S = KH.home(null, t, { view: "H-GAP", threat: th, pendant: 0, glow: 1, bar: 1 });
  const cam = S.cam, hb = KH.PLACE.DOOR.gap, c1 = cam.project([7596, 4400, hb / 2]), ck = c1.s * 1.5;   // FIX-1 D2: the candy 1.5 x (51 px)
  const cd = (u) => [c1.x + (1 - u) * 310, c1.y];   // the candy centre on the track: 310 px right of the gap's candy spot = inside the dark gap
  const sx0 = cam.project([7450, 4400, 0]).x, sx1 = cam.project([7750, 4400, 0]).x, yT = cam.project([7600, 4400, hb]).y, yB = cam.project([7600, 4400, 0]).y, hgt = yB - yT, strip = [sx0, yT, sx1 - sx0, hgt];
  const candy = (cx, cy) => KP.prop("candy", cx, cy, ck, { rot: 90, wet: 1, lit: 0.6, sq: 0.1, spin: 20, seed: 4 }, 0);
  let arm = "", held = "", slid = "";
  if (t >= 79.90 && t < 81.30) {
    // grip path: in from below (79.90-80.60) to the candy on the track, along with it while it slides under (80.60-80.90), out again (80.90-81.30)
    const home = cd(0), at = (u) => cd(u);
    let G;
    if (t < 80.60) { const e = ease((t - 79.90) / 0.70); G = [lerp(home[0] + 30, home[0], e), lerp(2000, home[1], e)]; }
    else if (t < 80.90) G = at(cg);
    else { const e = ease((t - 80.90) / 0.40), a = at(1); G = [lerp(a[0], a[0] + 30, e), lerp(a[1], 2000, e)]; }
    const gt = gripTarget({ grip: G, pose: "pinch", scale: 1.4, root: ROOT });
    const mk = () => attachedArm({ owner: "girl", root: ROOT, hand: { x: gt.x, y: gt.y }, scale: gt.scale, pose: "pinch", sleeve: girl0.colours.top, skin: girl0.colours.skin, cuff: true });
    // FIX-1 D2: a warm rim on the hand: a warm copy 5 px to the left under the real arm (no limb logs for the copy)
    const lg = [globalThis.__ARMLOG, globalThis.__HANDLOG]; globalThis.__ARMLOG = globalThis.__HANDLOG = undefined;
    const warm = mk().split(girl0.colours.skin).join(LK.mix(girl0.colours.skin, LK.E.pool, 0.6)).split(girl0.colours.skinS ?? "#e2b89c").join(LK.mix(girl0.colours.skin, LK.E.pool, 0.6));
    [globalThis.__ARMLOG, globalThis.__HANDLOG] = lg;
    arm = `<g transform="translate(-5,-2)">${warm}</g>` + mk();
    if (t < 80.60) {   // FIX-1 Sol 22: the candy pinned to her thumb (heldProp puts it on the grip) until it touches the track
      const hp = heldProp({ id: "candy", hand: { wrist: { x: gt.x, y: gt.y }, ang: gt.ang, scale: gt.scale, pose: "pinch" }, by: "girl", grip: [0, 0], k: ck, turn: false });
      held = candy(hp.x, hp.y);
    }
  }
  // from the touch the candy slides under the door along the track (clipped to the slit: half under the rail)
  if (t >= 80.60 && t < 81.38) { const c = cd(cg); slid = clipRect(strip, candy(c[0], c[1])); }
  // FIX-1 Sol 23: no long strip. A dark gap opens on the track to the right of the candy; the pale thumb + glove front (150 px) come out of it
  // behind the candy (81.38-81.48), take it and retract with it into the gap (81.48-81.58); the gap closes (81.66)
  let glove = "";
  if (t >= 81.30 && t < 81.68) {
    const hx0 = cd(0)[0] - 60, cy = yT + hgt / 2, ah = hgt * 0.62;
    const Lr = t < 81.48 ? lerp(hx0, c1.x + 24, ease((t - 81.38) / 0.10)) : cd(cg)[0] + 24;
    const hole = 0.92 * clamp((t - 81.30) / 0.08) * (1 - clamp((t - 81.58) / 0.08));
    const skin = KC.COL.skin, skinS = KC.COL.skinS, INK = LK.INK;
    const gl = `<rect x="${n1(Lr + 18)}" y="${n1(cy - ah)}" width="140" height="${n1(2 * ah)}" rx="${n1(ah * 0.7)}" fill="${skin}" stroke="${INK}" stroke-width="2.4"/>`
      + `<ellipse cx="${n1(Lr + 14)}" cy="${n1(cy)}" rx="30" ry="${n1(ah * 0.85)}" fill="${skinS}" stroke="${INK}" stroke-width="2.4"/><path d="M${n1(Lr + 48)},${n1(cy - ah * 0.6)} L${n1(Lr + 48)},${n1(cy + ah * 0.6)}" stroke="${skinS}" stroke-width="2.4" opacity=".7"/>`;
    const cdy = t >= 81.38 ? candy(cd(cg)[0], cd(cg)[1]) : "";
    glove = clipRect(strip, (t >= 81.38 && t < 81.58 ? gl + cdy : "") + `<rect x="${n1(hx0)}" y="${n1(yT)}" width="${n1(sx1 - hx0)}" height="${n1(hgt)}" fill="${INK}" opacity="${n1(hole * 100) / 100}"/>`);
  }
  // the held candy / arm (people layer) over the slit; the slit + sill lines under them (hard), the cold fan over (spill)
  const hard = KH.gapSliver({ S, candy: 0, glow: 1, part: "hard" }), spill = KH.gapSliver({ S, candy: 0, glow: 1, part: "spill" });
  return S.back + S.paper + hard + slid + glove + arm + held + frameEnd(S, t, spill);
}

// ---------------------------------------------------------------- shot 33: the calm beat, shadow still, head 0.25 paper width left of the girl
function draw33(t, x) {
  const th = frameStart(x, t, 33);
  const S = KH.home(null, t, { view: KW.view("H-DOOR", { F: 1300 * 1.22 }), threat: th, pendant: 0, glow: 1, bar: 1 });   // FIX-1 D3: 22 % closer
  const P = paperOf(S), br = lerp(GIRL_ID[33], 1, ease((t - x.t0) / (84.4 - x.t0)));
  const G = S.at.girl, gk = G.khh, gp = breathed(play(t, G_STAND).pose, br), gq = S.cam.project([7690, 4520, 0]), nk = S.k(7690, 4520), np = breathed(play(t, N_BACK).pose, br);
  const [hx, hy] = shadowHead(P.k), tx = G.x - 0.25 * (P.x1 - P.x0), ty = P.y0 + 0.28 * (P.y1 - P.y0);
  const sh = clipRect([P.x0, P.y0, P.x1 - P.x0, P.y1 - P.y0], KC.doorShadow(her, 0, { x: tx - hx, y: ty - hy, k: P.k }, { dir: -1, silent: true, ...SHC }));
  const gpose = { ...gp, expr: "calm" }, npose = { ...np, expr: "calm" };
  logSurface({ id: "floor", a: [0, G.y], b: [1080, G.y] });
  const gat = { x: G.x, y: G.y, k: gk, yaw: 180, on: "floor" }, nat = { x: gq.x, y: gq.y, k: nk, yaw: 180, on: "floor" };
  const gh = probeHead(() => drawLayered(girl0, gpose, gat), "girl"), nh = probeHead(() => drawLayered(gran, npose, nat), "gran");
  if (gh) x.face(gh.head[0], gh.head[1], 0.4 * gk); if (nh) x.face(nh.head[0], nh.head[1], 0.4 * nk);
  const hard = KH.gapSliver({ S, candy: 0, glow: 1, part: "hard" }), spill = KH.gapSliver({ S, candy: 0, glow: 1, part: "spill" });
  return S.back + S.paper + sh + hard + drawLayered(gran, npose, nat) + drawLayered(girl0, gpose, gat) + frameEnd(S, t, spill);
}

// ---------------------------------------------------------------- shot 34: the bend, "Am I pretty?", SNIP (black from 87.45 is the board's)
function draw34(t, x) {
  const th = frameStart(x, t, 34);
  BEATS ??= KW.shotBeats(x.T, {});
  const view = KW.viewAt(t, BEATS), S = KH.home(null, t, { view, threat: th, pendant: 0, glow: 1, bar: 1 });
  const P = paperOf(S), u = x.u, td = u;
  const G = S.at.girl, gp = breathed(play(t, G_STAND).pose, 0.3), gpose = { ...gp, expr: "calm" };
  const gq = S.cam.project([7690, 4520, 0]), nk = S.k(7690, 4520), np = breathed(play(t, N_BACK).pose, 0.3), npose = { ...np, expr: "calm" };
  logSurface({ id: "floor", a: [0, G.y], b: [1080, G.y] });
  const gat = { x: G.x, y: G.y, k: G.khh, yaw: 180, on: "floor" }, nat = { x: gq.x, y: gq.y, k: nk, yaw: 180, on: "floor" };
  const gh = probeHead(() => drawLayered(girl0, gpose, gat), "girl");
  if (gh) x.face(gh.head[0], gh.head[1], 0.4 * G.khh);
  // the shadow: drop .20 hh, snip at frame 70; the bent head lands at the girl's head height (4.3 hh above the origin); from 1.3 s the clip's bottom is her hem line (1.1 hh above the origin, dropped with her)
  const drop = 0.20, fy = (gh ? gh.head[1] : P.feetY - 4.3 * P.k) + 4.3 * P.k, dropped = drop * P.k * ease(td / (40 / 30)), hemY = fy + dropped - 1.1 * P.k;
  const bot = td >= 1.3 ? Math.min(P.y1, hemY) : P.y1;
  const sh = clipRect([P.x0, P.y0, P.x1 - P.x0, bot - P.y0], KC.doorShadow(her, td, { x: P.cx, y: fy, k: P.k }, { dir: -1, silent: true, drop, snipAt: 70 / 30, ...SHC }));
  const hard = KH.gapSliver({ S, candy: 0, glow: 1, part: "hard" }), spill = KH.gapSliver({ S, candy: 0, glow: 1, part: "spill" });
  const cull = S.cam.depth([7690, 4520, 100]) < 60 || gq.x > 1500;
  return S.back + S.paper + sh + hard + (cull ? "" : drawLayered(gran, npose, nat)) + drawLayered(girl0, gpose, gat) + frameEnd(S, t, spill);
}

export const shots = [{ shot: 31, draw: draw31 }, { shot: 32, draw: draw32 }, { shot: 33, draw: draw33 }, { shot: 34, draw: draw34 }];

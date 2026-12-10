// The Kishi, board slice p1a = shots 1-4 (SHOT-SPEC-P1 + SPEC-DECISIONS, 10 Dec 2026). Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, LK.defs(), captions.
// Frame order: S.back -> people / creature -> S.mid -> S.front -> S.light -> LK.grade() -> LK.vignette() -> LK.grain().
// Contact numbers (head, crown) are measured from a probe draw (logHead), so people are placed by the clip's own head offset, never by eye.
import * as LK from "../../../../tools/svg2d/lib/legend-kishi-look.mjs";
import * as KY from "../../../../tools/svg2d/lib/legend-kishi-yard.mjs";
import * as KW from "../../../../tools/svg2d/lib/legend-kishi-world.mjs";
import * as KC from "../../../../tools/svg2d/lib/legend-kishi-creature.mjs";
import * as KP from "../../../../tools/svg2d/lib/legend-kishi-props.mjs";
import * as KG from "../../../../tools/svg2d/lib/legend-kishi-people.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { drawStock } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const smooth = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const PI = Math.PI;

const kishi = KC.kishi(), girl = KG.girl(), sister = KG.sister();
const KA = (d) => actor(kishi, { dir: d }), GA = actor(girl, { dir: -1 }), SA = (d) => actor(sister, { dir: d });
const GSIT = GA.sit(15.49);          // seated from t 0; clip time = t + 2.0 (the rise starts at 13.92 clip s = 11.92 board s)
const K_STAND = KA(1).stand(3.07), K_REACH = KA(-1).reach(2.6);
const S_STAND2 = SA(1).stand(2.4), S_STAND4 = SA(-1).stand(2.45);

// run a draw with the head log open and return { svg, heads } (the log of the real draw stays with the caller's log, if any)
function probe(fn) {
  const prev = globalThis.__HEADLOG; globalThis.__HEADLOG = [];
  fn(); const heads = globalThis.__HEADLOG; globalThis.__HEADLOG = prev; return heads;
}
// the wrong wind of night 1 (spec rules): sway phase, amplitude, breathing parting
const wind = (t, face = 0) => ({ sway: t < 0.3 ? null : 2 * PI * 0.5 * (t - 0.3), swayAmp: 1 + 1.5 * smooth((t - 0.3) / 0.7),
  part: 0.06 + 0.06 * Math.sin(2 * PI * 0.5 * (t - 0.3)) + 0.15 * clamp(face, 0, 1) });
const LIGHT = (T) => KW.light(T);   // board T is already the KW.SHOT_T form { 1: t0 .. 30: t0, END }

// the frame: set, then `people(S)` (returns svg drawn between S.back and S.mid), light, grade
function frame(x, t, view, threat, people, seed) {
  LK.resetIds(); LK.mood(threat);
  const fire = LIGHT(x.T).level("yardFire", t);
  const S = KY.yard({}, t, { view, night: 1, fire, embers: 0, door: 1 });
  const mid = people(S);
  return S.back + mid + S.mid + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(seed);
}
const headOf = (heads, owner) => heads.find((h) => h.owner === owner);
// head screen position of `owner` in `view` (a throw-away yard for the anchors, fn(S) draws it), and the exact zoom about P: x' = P + Z (x - P), then P slides w of the way to T
function headIn(t, view, owner, fn) {
  LK.resetIds(); const S = KY.yard({}, t, { view, night: 1, fire: 0, embers: 0, door: 1 });
  return headOf(probe(() => fn(S)), owner);
}
function zoomView(v, P, Z, T = P, w = 0) {
  return { ...v, F: v.F * Z, cx: P.x + Z * (v.cx - P.x) + w * (T.x - P.x), cy: P.y + Z * (v.cy - P.y) + w * (T.y - P.y) };
}

// ------------------------------------------------------------------------------------------------ shot 1
function draw1(t, x) {
  // FIX-OPEN: punch-in x1.35 toward his hair, eased over 6 frames at 1.55 (no framing holds > 2.7 s)
  const u = x.u, e = smooth(u / 3.07), view0 = KW.view("Y-BEHIND", { F: lerp(1500, 1750, e), cx: 540, cy: 900 });
  const Z1 = 1 + 0.35 * smooth((u - 1.55) / 0.2);
  const hp = headIn(t, view0, "kishi", (S) => KC.draw(kishi, play(t, K_STAND).pose, { x: S.at.him1.x, y: S.at.him1.y, k: S.at.him1.khh, yaw: 180, on: "floor" }, { face: 0, front: "sweet", look: 0 }));
  const view = zoomView(view0, { x: hp.head[0], y: hp.head[1] }, Z1);
  return frame(x, t, view, 0.15, (S) => {
    const gk = S.at.girlStool.khh, hk = S.at.him1.khh;
    const gp = play(t + 2.0, GSIT), gAt = { x: S.at.girlStool.x, y: S.at.girlStool.y, k: gk, yaw: 0, on: "floor" };
    const gpose = { ...gp.pose, expr: { state: "calm", up: 0.8, look: 0 } };
    const kp = play(t, K_STAND), face = KC.faceAt(u, [[0.667, 1], [1.267, 1.8], [2.333, 0]]);
    const st = { face, front: "sweet", look: 0, ...wind(t, face) };
    const kAt0 = { x: S.at.him1.x, y: S.at.him1.y, k: hk, yaw: 180, on: "floor" };
    // CHEAT "kishi1 dy": crown (hair top = head y - 0.62 k) at y >= girl chin + 30
    const gh = headOf(probe(() => drawStock(girl, gpose, gAt)), "girl"), chin = gh.head[1] + 0.52 * gk;
    const kh = headOf(probe(() => KC.draw(kishi, kp.pose, kAt0, st)), "kishi"), dy = Math.max(0, chin + 30 - (kh.head[1] - 0.62 * hk));
    const kAt = { ...kAt0, y: kAt0.y + dy };
    x.face(gh.head[0], gh.head[1], 60); x.face(kh.head[0], kh.head[1] + dy, 60);
    return drawStock(girl, gpose, gAt) + KC.draw(kishi, kp.pose, kAt, st);
  }, 1);
}

// ------------------------------------------------------------------------------------------------ shot 2
const T2CUT = 4.35;   // FIX-OPEN: cut to the close on the back of his head
const CX2 = -110, SDX = 430;   // FIX-1 F9: view pan + sister plan shift put her whole head and shoulders clear right of his reaching arm
function draw2(t, x) {
  if (t >= T2CUT) return draw2b(t, x);
  const u = x.u, e = smooth(u / 2.2), view = KW.view("Y-FACE", { F: lerp(1900, 2000, e), cx: 540 + CX2 });
  return frame(x, t, view, 0.2, (S) => {
    const sp = play(t - 3.07, S_STAND2), sAt = { x: S.at.doorway.x + SDX, y: S.at.doorway.y, k: S.at.doorway.khh, yaw: 25, on: "floor" };
    const sh = { ...sp.pose, expr: { state: "calm", look: 0.8 } };
    const kp = play((t - 3.27) * 0.7, K_REACH)   /* FIX-1: reach ramp slowed (clip time x 0.7) */, face = 0;
    const kAt = { x: S.at.him1.x, y: S.at.him1.y, k: S.at.him1.khh, yaw: kp.yaw, on: "floor" };
    const kpose = { ...kp.pose, expr: { state: "calm", look: -0.6, blink: kp.pose.blink } };
    const w0 = wind(t, face), st = { face, front: "sweet", look: 0, ...w0, swayAmp: w0.swayAmp * (1 + smooth((t - 3.6) / 0.3)) };   // FIX-OPEN: swayAmp x2 from 3.6
    const hs = probe(() => { drawStock(sister, sh, sAt); KC.draw(kishi, kpose, kAt, st); });
    const a = headOf(hs, "sister"), b = headOf(hs, "kishi");
    x.face(a.head[0], a.head[1], 50); x.face(b.head[0], b.head[1], 80);
    return drawStock(sister, sh, sAt) + KC.draw(kishi, kpose, kAt, st);
  }, 2);
}

// FIX-OPEN S2b 4.35-5.27: Y-BEHIND close, his hair 800+ px wide, head centre y ~1020; one slit of the locks parts and the amber eyes open at 4.45
function draw2b(t, x) {
  const u = x.u, F = lerp(2000, 2100, smooth((t - T2CUT) / 0.92)), view0 = KW.view("Y-BEHIND", { F: 1750, cx: 540, cy: 900 });
  const face = KC.faceAt(t, [[4.45, 1]]), st = { face, front: "sweet", look: 0, ...wind(t, face) }; st.swayAmp *= 2;
  const kdraw = (S) => KC.draw(kishi, play(t, K_STAND).pose, { x: S.at.him1.x, y: S.at.him1.y, k: S.at.him1.khh, yaw: 180, on: "floor" }, st);
  const hp = headIn(t, view0, "kishi", kdraw);
  const view = zoomView(view0, { x: hp.head[0], y: hp.head[1] }, F / 1750, { x: 540, y: 1020 }, 1);
  return frame(x, t, view, 0.3, (S) => { const kh = headOf(probe(() => kdraw(S)), "kishi"); x.face(kh.head[0], kh.head[1], 80); return kdraw(S); }, 2);
}

// ------------------------------------------------------------------------------------------------ shot 3
// FIX-OPEN: the back of his head in the right foreground (cut by the frame edge, head ~430 px, centre y 1050), the hyena eyes open at 6.55, the grin at 7.05; push in F x1.15
function draw3(t, x) {
  const u = x.u, e = smooth(u / 2.43), z = 1 + 0.15 * e;
  // girl looks down at her beads until 6.90, then up toward him (screen right, above frame): the lookUp values (nod -18, up 1) layered on the seat
  const gp = play(t + 2.0, GSIT), r = smooth((t - 6.9) / 0.4), hd = gp.pose.head ?? {};
  const gpose = { ...gp.pose, head: { ...hd, nod: (hd.nod ?? 0) + lerp(8, -18, r) }, expr: { state: "calm", up: r, look: 0.8 * r } };
  // the seated head sits ~130 px above the h 100 anchor: cy is chosen so her head centre is at y 824 -> 794 (spec: out of the caption band)
  const v0 = KW.view("Y-GIRL", { cy: 1060, F: 1500 * z }), q0 = KW.camera(v0).project(KW.at(KW.PLAN.SPOTS.girlStool[0], KW.PLAN.SPOTS.girlStool[1], 0));
  const h0 = headOf(probe(() => drawStock(girl, gpose, { x: q0.x, y: q0.y, k: 25.5 * q0.s, yaw: 0, on: "floor" })), "girl").head[1];
  const view = KW.view("Y-GIRL", { cy: 1060 + (824 - 30 * e - h0), F: 1500 * z });
  const th = lerp(-0.1, 0.2, clamp((t - 5.27) / (6.8 - 5.27)));
  return frame(x, t, view, th, (S) => {
    const gk = S.at.girlStool.khh;
    const gAt = { x: S.at.girlStool.x, y: S.at.girlStool.y, k: gk, yaw: 0, on: "floor" };
    // Kishi: only the locks (yaw 150), head centre at (1040, 1050): hair cut by the right frame edge, drawn over the girl (foreground)
    const kk = 430 * z, kAt0 = { x: 1040, y: 1050 + 6.8 * kk, k: kk, yaw: 150, on: "floor" };
    const amp = 1 + 4 * smooth((t - 6.2) / 0.3) - 5 * smooth((t - 6.5) / 0.3);   // swayAmp 1 -> 5 (6.20-6.50) -> 0 (6.50-6.80), phase fixed 0
    const face = KC.faceAt(t, [[6.55, 1], [7.05, 1.6]]), part = 0.06 + 0.15 * clamp(face, 0, 1);
    const st = t < 6.8 ? { face, front: "sweet", sway: 0, swayAmp: amp, part } : { face, front: "sweet", sway: null, part };
    const kh = headOf(probe(() => KC.draw(kishi, play(t, K_STAND).pose, kAt0, st)), "kishi");
    const kAt = { ...kAt0, x: kAt0.x + (1040 - kh.head[0]), y: kAt0.y + (1050 - kh.head[1]) };
    const gh = headOf(probe(() => drawStock(girl, gpose, gAt)), "girl");
    x.face(gh.head[0], gh.head[1], 60);
    return drawStock(girl, gpose, gAt) + KC.draw(kishi, play(t, K_STAND).pose, kAt, st);
  }, 3);
}

// ------------------------------------------------------------------------------------------------ shot 4
// FIX-OPEN: push in from the wide to her face over 7.7-9.0 (her head slides to (540, 1000)); fear from 8.6; the hen's head turns to the yard (screen right) at 8.4
const Z4 = 2.1;
function draw4(t, x) {
  const w = smooth((t - 7.7) / 1.3), view0 = KW.view("Y-DOOR", { F: 2300 });
  const sdraw = (S) => { const d = S.at.doorway; return drawStock(sister, { ...play(t - 7.7, S_STAND4).pose, expr: { state: "calm", look: -0.8 } }, { x: d.x, y: d.y, k: d.khh, yaw: -30, on: "floor" }); };
  const hp = headIn(t, view0, "sister", sdraw);
  const view = zoomView(view0, { x: hp.head[0], y: hp.head[1] }, lerp(1, Z4, w), { x: 540, y: 1000 }, w);
  return frame(x, t, view, 0.2, (S) => {
    const d = S.at.doorway, k = d.khh, sp = play(t - 7.7, S_STAND4);
    const sAt = { x: d.x, y: d.y, k, yaw: -30, on: "floor" }, sh = { ...sp.pose, expr: { state: t < 8.6 ? "calm" : "fear", look: -0.8 } };
    const him = KW.anchor(view, "him1"), hx = d.x + 0.35 * k, hy = d.y - 2.5 * k, rt = smooth((t - 8.4) / 0.25);
    const hen = KP.prop("hen", hx, hy, d.kcm, { pose: "carried", dir: -1, kind: 1, look: [lerp(him.x, hx + 1400, rt), lerp(him.y, hy - 120, rt)], s: 1 }, t);
    const hs = probe(() => drawStock(sister, sh, sAt)), a = headOf(hs, "sister");
    x.face(a.head[0], a.head[1], 50);
    return drawStock(sister, sh, sAt) + hen;
  }, 4);
}

export const shots = [{ shot: 1, draw: draw1 }, { shot: 2, draw: draw2 }, { shot: 3, draw: draw3 }, { shot: 4, draw: draw4 }];

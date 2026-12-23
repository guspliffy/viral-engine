// After you (Betobeto-san): MIO (11), TARO (6) and THE MAN (40) on the movement base (B, 23 Dec 2026). Truth: cast-sheet-v1, key-I1-v2, key-I8-v1.
// ============================== USAGE ==============================
//   import { person3, boots, mitten, makeMio, makeTaro, makeMan } from "./folklore/base/people/betobeto.mjs";      BT.resetIds(); BT.mood(..) first: every colour is read from BT.M at the moment of drawing
//   person3(who, move, t, view, o) -> { svg, at }       one person in one shot. who "mio" | "taro" | "man"; t = seconds since the move began; view = a name of BP.VIEWS (head x, y, k, yaw come from there) or { x, y, k, yaw }
//     PLACE   o.x o.y o.k o.yaw win over the view (animate them: running toward us = k grows). x, y = the head centre of the UPRIGHT person; a bow, a hop, a fall move away from there by themselves.
//             o.ground px: the feet stand on this line (wins over y). Taro in WINDOW, OPEN, SHOUT, THROUGH, BOLT, LAST stands on the floor of the view by himself: give no k, no y. o.tilt .06 = how far we look down
//     FACE    o.expr (names in bt-heads.mjs, or { from, to, u }), o.look [lx, ly], o.talk, o.blink (left out = seeded blinks), o.tears, o.frost, o.snow, o.lamp (lantern light from below), o.rim { side, col, a }, o.headYaw / headPitch / headRoll (deg, added)
//     HANDS   o.grips { L: [x, y], R: [x, y] } px on the screen: that hand (L, R = THEIR left, right) goes there, as far as the arm is long (at.miss tells the px that are left). o.reachU 0..1 how far on the way (default: the move's own clock)
//             o.held { R: (grip [x, y], ang) => svg } a thing drawn directly UNDER that hand, thumb on top (lantern stick, horse)
//     o.onTorso(back { outline, from, to, span, k } | null) => svg: lies on the jacket's back, under scarf and sleeves (creeping ice)
//     CLOTH   o.wind -1..1, o.scarf { ...options of scarf(), or false }, o.hat false (the man), o.indoors true (Taro: socks, bare simple hands)
//     o.T     { name: seconds } the clock of a move, see below.  o.seed      o.H 1920 = the picture's height (legs wholly below it are not drawn)
//   at = { head, mouth, eyeL, eyeR, crown, chin, neck, shoulders {L, R}, elbows {L, R}, mitts {L, R} (the grips), wrists {L, R}, belt (middle of the hem in front), bell (where the red cord ends: hang the bell here), back [hem L, hem R, shoulder R, shoulder L]
//          (jacket from behind, for ice), arms { L, R: [shoulder, elbow, wrist, grip] }, feet {L, R} (soles), scarf (collar middle), miss {L, R}, ground, k }      screen px
//   MOVES   every person: stand (weight shifts, breath; o.shiver 0..1) | stiff (shoulders up, both hands on the lantern's stick) | hug (fists at the chest, shiver) | run (o.step .3 s per step, o.lean, o.lantern true = the R arm holds it out in front, o.lookBack 0..1, o.stumble 0..1) | walk (o.step .46; o.still 0..1 = she stops, the arms come to rest; o.lantern true = carries it low in front, stand too)
//   mio     bowOut  T { down: .1, up: null } bows, one arm (o.hand "R") held out: go ahead; o.aside hh = first steps sideways (T.aside 0, + = to their left)        lookUp  T { at: .1 }
//           armOut  T { out: .3, sink: 2.6 } an arm (o.hand "L") held out over a fence, then sinks          throwGrab  T { hit: .25, look: 1.1 } throws herself forward, both arms at o.grips, then looks down at them
//   taro    tiptoe  T { hops: [..], wipe: [t0, t1] } at a window, on his toes, one hand wipes, the other one up on the sill (at.mitts.L: the horse)      search  T { wait: .3 } looks left, right, through her
//           stumble T { go: .1 } two steps back, a hand at the frame (grips)      shout T { on: .1 } fists down, the whole body in it      whirl T { go: 0, stop: 2 } o.turns 1.5, turns round and round and stops at the view's yaw
//           bolt    T { slam: .75, clack: 1.25 } falls in, throws himself against the door (grips), draws the bolt, back against it, screams       slideSit T { go: .2, sit: 1.5 } slides down a wall and sits, arms round his knees; o.wall px = where the wood is; o.low true (shot 38): bottom ON the floor, back on the wood (yaw -50), knees at the chest, forearms round the shins
//           handUp  T { up: .5, touch: 1.1, push: 1.5 } from behind, one hand up to the bolt (grips.R)
//   man     lift    T { hands: .1, head: .9 } bent, looks at his own hands, lifts his head      bow T { down: .5, up: 2 } deep, the hat covers the face
//   boots(o) -> { svg, at: { L, R (sole middles), hemL, hemR, bell [x, y], bellR, belt, mitts } }   Mio from the scarf down on two big close boots: her walking body, jacket hem, the bell on its cord (o.bell false: hang your own at at.bell; o.body false: boots + trousers alone).
//          o.held (grip, ang) => svg: she carries the lantern on its stick in front of her (shots 2, 5b): (g) => { const l = PR.lantern({ x: g[0] + 90, y: g[1] + 210, r: 105, t, stick: { hand: g } }); return l.back + l.front; }     o = { mode "side" (walk by o.phase in steps: whole = both stand; o.planted true) | "above" | "slide" (o.u 0..1 sideways), x, y (sole of the body's middle), k = boot length px, t, dir 1 | -1, snow 0..1 }
//   mitten(o) -> { back, front, at }   one big mitten on a stick (STICK, k 520): x, y = the grip, k = px per mitten length, ang of the stick, open 0..1, side 1 | -1 (thumb), frost 0..1; draw back, the stick, front
//   people: makeMio({ id, scarf: false }), makeTaro({ socks }), makeMan({ cape: false, hat: false }) work with every move of MOVES and scene().
// ===================================================================
import * as BT from "../../../legend-bt-look.mjs";
import * as BP from "../../../legend-bt-plan.mjs";
import { mioHead, taroHead, manHead, MIO_EXPR, TARO_EXPR, MAN_EXPR, B0, blinkAt } from "../../cast/bt-heads.mjs";
import { scarf } from "../../cast/bt-mice-scarf.mjs";
import { boots as closeBoots, mitten, girlAbove } from "../../cast/bt-people-close.mjs";
import { bell as brassBell } from "../../../legend-bt-props.mjs";
import { person, ringsFor, onArm, armBandArt, taperLine, mixc, INK, f1, lerp, clamp, add, sub, mul, mv, unit } from "../wardrobe.mjs";
import { shade, vline, feelings, trousers } from "../garments.mjs";
import { path as soft } from "../../cast/kun-hands.mjs";
import { solved, surf, torsoRings, reach, within, scene, camera, skinOfRings, blob, legRings, footSvg, chainHulls } from "../figure.mjs";
import { HANDS, uid } from "../limbs.mjs";
import { ringPts } from "./kate.mjs";
import { standing, hang, footAt } from "../stand.mjs";
import { blendReach, hanging } from "../moves.mjs";
import { run as baseRun, walk as baseWalk, onThigh } from "../moves-ground.mjs";
import { Ry, len, D2R } from "../../../kit/skeleton.mjs";
const { M, E, hash } = BT, TAU = Math.PI * 2, sdOf = (S) => (S === "L" ? 1 : -1), ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, seg = (a, b, t) => ease((t - a) / ((b - a) || 1e-6)), hump = (u) => Math.sin(Math.PI * clamp(u));
const over = (a, b, t, z = 0.12) => { const u = (t - a) / ((b - a) || 1e-6); return u <= 0 ? 0 : seg(a, b, t) + z * Math.sin(Math.PI * clamp((u - 0.75) / 1.1)) * (u > 0.75 ? 1 : 0); };   // arrives with one small overshoot
// colours that follow BT.mood(): read at the moment of drawing
const live = (f, d = f + "D", l = f + "L") => ({ get f() { return M[f]; }, get d() { return M[d]; }, get s() { return M[d]; }, get l() { return M[l] ?? M[f]; } });
const C = { skin: live("skin", "skinS"), mskin: live("mskin", "mskinS"), jacket: live("jacket"), trous: live("trous"), boot: live("boot"), mitt: live("mitt"), coat: live("coat"), pants: live("pants"), tmitt: live("tmitt"), robe: live("robe"), dark: live("beard", "houseD"), sash: live("sash", "potD"), straw: live("straw") };
const P1 = (p) => `${f1(p[0])} ${f1(p[1])}`, poly = (L) => `M${L.map(P1).join("L")}Z`;

// light marks: a line round the body, a band, a set of lines in one path (the base's tapered lines cost ten times as much)
const lines = (L, w, c, op = 1) => (L.length ? `<path d="${L.map((P) => soft(P, false)).join("")}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` opacity="${op}"` : ""}/>` : "");
const round = (X, i, n = 8) => Array.from({ length: n + 1 }, (_, j) => X.pt(X.at(i).mid - 88 + j * 176 / n, i));
const hline = (X, i, c, w) => lines([round(X, i)], w, c);
const band = (q, X, i0, i1, c) => { const a = round(X, i0), b = round(X, i1); return `<path d="${poly([...a, ...b.slice().reverse()])}" fill="${c}"/>` + lines([a, b], q.w * 0.6, INK); };

// ---------- the head from the skeleton, with the true pitch (a bow goes to 70)
function headAt(st, cam) {
  const s = solved(st), f = cam.rot(mv(s.Rh, [0, 0, 1])), r = cam.rot(mv(s.Rh, [1, 0, 0])), b = cam.rot(mv(s.Ru, [0, 0, 1])), p = cam.px(s.J.head), flat = Math.hypot(f[0], f[2]), yaw = flat < 0.12 ? Math.atan2(b[0], b[2]) / D2R : Math.atan2(f[0], f[2]) / D2R, cp = Math.max(0.2, flat);
  return { x: p[0], y: p[1], k: cam.k * st.P.headSize, yaw, pitch: Math.asin(clamp(-f[1], -1, 1)) / D2R, roll: Math.asin(clamp(-r[1] / cp, -1, 1)) / D2R * Math.cos(yaw * D2R) };
}
const headOf = (draw, seed, extra = () => ({})) => (st, a) => { const cam = st._cam, q = cam ? headAt(st, cam) : a, past = st.past && cam ? (tt) => headAt(st.past(tt), cam) : undefined; const h = draw({ ...q, expr: "calm", ...(st.face ?? {}), tears: st.wet ?? 0, t: st.t ?? 0, seed, blink: st.face?.blink ?? 0, rim: st.rim, lamp: st.lamp, frost: st.frost, snow: st.snow, wind: st.wind, past, ...extra(st) }); st._head = { ...q, at: h.at }; return h; };
// what lies over the shoulders (scarf, collar, straw cape) goes with the head's layer: over the sleeves, under the chin
function dressed(P, lay) { const d0 = P.draw; P.draw = (st, cam) => { st._cam = cam; const log = globalThis.__LEGLOG; globalThis.__LEGLOG = null; const r = d0(st, cam); globalThis.__LEGLOG = log; const g = lay(st, cam), away = cam.z(mv(solved(st).Ru, [0, 1, 0])) < -0.5; return { ...r, lower: cam.px(solved(st).J.pelvis)[1] - 0.6 * cam.k > (cam.floorY ?? 1e9) ? "" : legsOf(P, st, cam), lowerOver: !!st.sit || away, headBack: r.headBack, torso: (g.back ?? "") + r.torso + (st.onTorso ? st.onTorso(backSkin(st, cam)) : ""), headFront: (g.front ?? "") + r.headFront + (g.top ?? "") }; }; return P; }

// her back as it is seen now (o.onTorso): { outline, from (middle of the hem), to (middle at the shoulders), span px }: what lies on the jacket, under scarf and sleeves
function backSkin(st, cam) {
  const h0 = st.P.rings[0].h, h1 = st.P.prop.shoulder - 0.06, L = [], R = []; for (let j = 0; j <= 6; j++) { const y = lerp(h0, h1, j / 6), row = []; for (let f = 100; f <= 260; f += 8) { const q = surf(st, y, f), p = cam.px(q.p); if (cam.z(q.n) > 0.02) row.push(p.slice(0, 2)); } if (row.length < 2) continue; row.sort((a, b) => a[0] - b[0]); L.push(row[0]); R.push(row.at(-1)); }
  if (L.length < 2) return null; const m = (i) => [(L[i][0] + R[i][0]) / 2, (L[i][1] + R[i][1]) / 2]; return { outline: [...L, ...R.slice().reverse()], from: m(0), to: m(L.length - 1), span: Math.max(...L.map((p, i) => R[i][0] - p[0])) / 2 * 1.06, k: cam.k };
}
// the two legs with fewer rings than the base draws (a fifth of the svg): the farther one first
function legsOf(P, st, cam) {
  const { J } = solved(st), k = cam.k, w = Math.max(3.5, 0.026 * k), z = (a) => cam.z(J["knee" + a]) + cam.z(J["ankle" + a]) + cam.z(J["hip" + a]);
  return ["L", "R"].sort((a, b) => z(a) - z(b)).map((a) => { const R = legRings(st, a), n = R.length - 1, few = Array.from({ length: 9 }, (_, i) => R[Math.round(n * i / 8)]), G = skinOfRings(R, cam), foot = footSvg(st, a, cam); return (P.sock ? "" : foot) + blob(chainHulls(few.map((r) => ringPts(r, cam, 18))), P.legC, cam, P.legMarks?.({ G, a, k, w, st, cam }) ?? "") + (P.sock ? foot : ""); }).join("");
}

// ---------- straw boots: bands of plaited straw, a rope round the ankle
const bootFoot = (w = 1, up = 0.6) => ({ w: 0.215 * w, h: 0.3 * w, ankle: 0.2 * w, shaft: 0.235 * w, up, col: () => C.boot, marks: ({ at, sole, cam, k }) => {
  const A = [], B = [];
  const L = (F, u, dy = 0) => [-1.15, -0.6, 0, 0.6, 1.15].map((v, i) => { const p = cam.px(F(u, v)); return [p[0], p[1] + (dy + (i % 2 ? 0.014 : 0) + 0.02 * Math.cos(v * 1.4)) * k]; }), c = C.boot; let s = "";
  for (const u of [0.12, 0.34, 0.56, 0.78]) { A.push(L(at, u)); B.push(L(at, u, -0.035)); }
  for (const u of [0.3, 0.62, 0.95]) A.push(L(sole, u)); s += lines(A, 0.021 * k, mixc(c.d, INK, 0.2)) + lines(B, 0.014 * k, c.l);
  const rim = L(at, 0.97), rp = L(at, 0.02); return s + lines([rim], 0.078 * k, mixc(c.d, INK, 0.25)) + lines([rim], 0.05 * k, c.l) + lines([rp], 0.062 * k, mixc(c.d, INK, 0.35)) + lines([rp], 0.034 * k, M.rope); } });

// ---------- marks on cloth
const quilt = (q, X, L, c) => lines(L.map((i) => round(X, i)), q.w * 0.42, c);
// blossoms: five round petals each, all of them in one path of dots (a stroke of no length with round ends)
const petals = (P, r) => { let d = "", m = ""; for (const [x, y, sx, a] of P) { for (let j = 0; j < 5; j++) { const z = a + j * TAU / 5; d += `M${f1(x + Math.cos(z) * r * 0.6 * sx)} ${f1(y + Math.sin(z) * r * 0.6)}h0`; } m += `M${f1(x)} ${f1(y)}h0`; } return P.length ? `<path d="${d}" stroke="${M.blossom}" stroke-width="${f1(r * 0.86)}" stroke-linecap="round"/><path d="${m}" stroke="${M.jacketD}" stroke-width="${f1(r * 0.6)}" stroke-linecap="round"/>` : ""; };
const blossoms = (X, k, o) => { const P = []; for (let i = 0; i < o.rows; i++) for (let j = 0; j < o.cols; j++) { const f = -180 + 360 * (j + (i % 2) / 2) / o.cols, y = lerp(o.i0, o.i1, i / (o.rows - 1)), v = X.seen(f, y); if (v < 0.2 || o.skip(f)) continue; P.push([...X.pt(f, y), Math.max(0.45, v), i + j * 1.3]); } return petals(P, o.r * k); };
const SL = [[0.42, -0.35], [0.8, 0.5], [1.12, -0.4], [1.5, 0.35]];
const sleeveBlossom = (q, fore) => { const A = onArm(q, fore); return petals(SL.map(([a, v], i) => { const p = A(a, v); return p && [...p.p, 1, i]; }).filter(Boolean), 0.078 * q.k); };
const dot = ([x, y], r) => `M${f1(x - r)} ${f1(y)}a${f1(r)} ${f1(r)} 0 1 0 ${f1(2 * r)} 0a${f1(r)} ${f1(r)} 0 1 0 ${f1(-2 * r)} 0Z`;
const cuffBand = (q, fore, c) => armBandArt(onArm(q, fore), q, 1.84, 2.03, c, true);

// ================================================================== MIO, 11
export const MIO_PROP = { H: 5.7, hip: 2.56, knee: 1.42, ankle: 0.24, shoulder: 4.08, neck: 4.34, head: 5.2, sw: 0.39, hw: 0.235, ua: 0.88, fa: 0.78, hand: 0.47, foot: 0.62, hunch: 0 };
const PADDED = [[-0.06, 0.5, 0.42], [0.08, 0.53, 0.44], [0.26, 0.52, 0.43], [0.46, 0.51, 0.415], [0.66, 0.52, 0.4, 0.01], [0.86, 0.535, 0.385, 0.01], [1, 0.5, 0.33], [1.1, 0.42, 0.26, -0.01], [1.18, 0.29, 0.2, -0.01], [1.23, 0.19, 0.17]];
export const BELL = { phi: 40, down: 0.34 };
export function makeMio(o = {}) {
  const prop = { ...MIO_PROP };
  const P = person({
    id: o.id ?? "mio", kind: "child", prop, handLen: 0.45, headSize: 1, skin: C.skin, hangOut: 0.27, neckR: 0.13, braid: true, rings: ringsFor(prop, PADDED, { n: 11 }), faces: feelings(B0, MIO_EXPR, "calm", {}, 0.9),
    top: { c: C.jacket, marks: (q) => shade(q.S, q.n, M.jacketD, 0.45) + quilt(q, q.S, [0.17, 0.34, 0.5, 0.67].map((v) => v * q.n), mixc(M.jacketD, INK, 0.05)) + blossoms(q.S, q.k, { rows: 5, cols: 9, r: 0.078, i0: q.n * 0.1, i1: q.n * 0.82, skip: (f) => Math.abs(((f + 540) % 360) - 180) < 9 }) + vline(q.S, 0, 0, q.n, mixc(M.jacketD, INK, 0.45), q.w * 0.7) + frogs(q, [0.16, 0.36, 0.56, 0.76]) + band(q, q.S, 0, q.n * 0.055, M.jacketD) + (st0(q).ice ? "" : "") },
    leg: trousers(prop, { w: 0.54, d: 0.41, r: [0.325, 0.35, 0.2], hem: 0.66, up: 0.3 }), legC: C.trous, sock: true, legMarks: ({ G, k }) => folds2(G, k, M.trousD),
    arm: { widths: [0.215, 0.225, 0.215, 0.2], cloth: () => C.jacket, cuff: 0, inside: (q) => sleeveBlossom(q) + cuffBand(q, false, M.jacketD), foreInside: (q) => sleeveBlossom(q, true) + cuffBand(q, true, M.jacketD) },
    foot: bootFoot(1, 0.5), head: headOf(mioHead, 3),
  });
  P.skin = () => C.mitt;
  return dressed(P, (st, cam) => {
    const g = cord(st, cam); if (o.scarf === false || st.scarf === false) return { front: "", back: "", top: "", ...g };
    const q = scarfAt(st, cam), past = st.past ? (tt) => scarfAt(st.past(tt), cam) : undefined, sc = scarf({ ...q, t: st.t ?? 0, seed: 3, wind: st.wind ?? 0, past, ...(st.scarf ?? {}) }); st._scarf = sc.at;
    return { back: sc.back, front: (g.front ?? "") + sc.front };
  });
}
const st0 = (q) => q.st;
function scarfAt(st, cam) { const s = solved(st), b = cam.rot(mv(s.Ru, [0, 0, 1])), u = cam.dir(mv(s.Ru, [0, 1, 0])), p = cam.px(add(s.J.neck, mv(s.Ru, [0, 0.2, 0.02]))); return { x: p[0], y: p[1], k: cam.k, yaw: Math.atan2(b[0], b[2]) / D2R, ang: Math.atan2(u[0], -u[1]) / D2R * (Math.hypot(...u) > 0.4 ? 1 : 0) }; }
const bellAt = (st) => { const a = surf(st, st.P.rings[1].h, st.bellPhi ?? BELL.phi, 0.02), t = st.swayBell ?? 0; return { a: a.p, b: add(a.p, add([0, -BELL.down, 0], mv(Ry(st.yaw ?? 0), [0.1 * t, 0, 0.06]))), n: a.n }; };
const cord = (st, cam) => { const q = bellAt(st); if (cam.z(q.n) < -0.05) return {}; const a = cam.px(q.a), b = cam.px(q.b), k = cam.k, L = [a, [lerp(a[0], b[0], 0.4) + 0.015 * k, lerp(a[1], b[1], 0.5)], b].map((p) => p.slice(0, 2)); return { front: taperLine(L, 0.075 * k, { a: 0, b: 0 }) + taperLine(L, 0.045 * k, { a: 0, b: 0, col: M.cord }) + `<path d="${dot(a, 0.05 * k)}" fill="${M.cord}" stroke="${INK}" stroke-width="${f1(0.016 * k)}"/>` }; };
const frogs = (q, L) => L.map((v) => { const i = v * q.n; if (q.S.seen(0, i) < 0.25) return ""; const a = q.S.pt(-7, i), b = q.S.pt(7, i), w = q.w * 0.9; return `<path d="M${P1(a)}L${P1(b)}" stroke="${INK}" stroke-width="${f1(w * 1.9)}" stroke-linecap="round"/><path d="M${P1(a)}L${P1(b)}" stroke="${M.cord}" stroke-width="${f1(w)}" stroke-linecap="round"/><path d="${dot(b, w * 0.95)}" fill="${M.jacketL}" stroke="${INK}" stroke-width="${f1(w * 0.5)}"/>`; }).join("");
const folds2 = (G, k, c) => `<path d="${[[-60, -30, 0.35], [25, 50, 0.55], [100, 130, 0.45], [-150, -120, 0.5]].map(([a, b, v]) => G.strip((x) => lerp(a, (a + b) / 2, x), (x) => lerp(b, (a + b) / 2, x), G.n * v, G.n * 0.97, 5, true)).join("")}" fill="${c}" opacity=".6"/>`;

// ================================================================== TARO, 6
export const TARO_PROP = { H: 4.6, hip: 1.78, knee: 1.0, ankle: 0.2, shoulder: 3.05, neck: 3.26, head: 3.99, sw: 0.4, hw: 0.25, ua: 0.68, fa: 0.6, hand: 0.42, foot: 0.52, hunch: 0 };
const COAT = [[-0.16, 0.63, 0.51], [-0.02, 0.645, 0.525], [0.16, 0.63, 0.52], [0.38, 0.61, 0.5], [0.6, 0.595, 0.47, 0.01], [0.82, 0.58, 0.43, 0.01], [0.97, 0.535, 0.37], [1.09, 0.45, 0.3, -0.01], [1.18, 0.32, 0.23, -0.01], [1.23, 0.21, 0.18]];
export function makeTaro(o = {}) {
  const prop = { ...TARO_PROP }, socks = !!o.socks;
  const P = person({
    id: o.id ?? "taro", kind: "child", prop, handLen: 0.42, headSize: 1.2, skin: C.skin, hangOut: 0.29, neckR: 0.13, braid: true, rings: ringsFor(prop, COAT, { n: 11 }), faces: feelings(B0, TARO_EXPR, "calm", {}, 0.95),
    top: { c: C.coat, marks: (q) => shade(q.S, q.n, M.coatD, 0.5) + quilt(q, q.S, [0.2, 0.38, 0.56, 0.74].map((v) => v * q.n), mixc(M.coatD, INK, 0.05)) + vline(q.S, 4, 0, q.n, mixc(M.coatD, INK, 0.4), q.w * 0.8) + pockets(q) + coatButtons(q) + band(q, q.S, 0, q.n * 0.05, M.coatD) },
    leg: trousers(prop, { w: 0.58, d: 0.45, r: socks ? [0.33, 0.3, 0.25] : [0.33, 0.33, 0.24], hem: socks ? 0.88 : 0.78, up: 0.24 }), legC: C.pants, sock: false, legMarks: ({ G, k, w, a }) => folds2(G, k, M.pantsD) + patch(G, k, w, a),
    arm: { widths: [0.24, 0.245, 0.235, 0.215], cloth: () => C.coat, cuff: 0, inside: (q) => cuffBand(q, false, M.coatD), foreInside: (q) => cuffBand(q, true, M.coatD) },
    foot: socks ? { w: 0.135, h: 0.18, ankle: 0.11, shaft: 0.115, up: 0.45, col: () => SOCK } : bootFoot(0.98, 0.32), head: headOf(taroHead, 5),
  });
  P.skin = (st) => (st?.bare ?? socks ? C.skin : C.tmitt);
  return dressed(P, (st, cam) => puffCollar(st, cam));
}
const SOCK = { get f() { return mixc(M.snowL, M.wallIL, 0.35); }, get d() { return mixc(M.ash, M.coatD, 0.2); } };
const pockets = (q) => [-1, 1].map((g) => { const S = q.S, i0 = q.n * 0.14, i1 = q.n * 0.33, L = (f, i) => [g * f, i]; if (S.seen(g * 36, q.n * 0.25) < 0.2) return ""; const pts = [L(20, i1), L(54, i1), L(54, i0), L(37, i0 - q.n * 0.01), L(20, i0)].map(([f, i]) => S.pt(f, i)); return `<path d="${poly(pts)}" fill="${M.coatD}" opacity=".45"/>` + taperLine([...pts, pts[0]], q.w * 0.55, { a: 0, b: 0, col: mixc(M.coatD, INK, 0.45) }) + taperLine([pts[0], pts[1]].map((p) => [p[0], p[1] + 0.05 * q.k]), q.w * 0.45, { a: 0, b: 0, col: mixc(M.coatD, INK, 0.3) }); }).join("");
const coatButtons = (q) => [0.16, 0.4, 0.62, 0.84].map((v) => { const i = v * q.n, f = 13; if (q.S.seen(f, i) < 0.2) return ""; const p = q.S.pt(f, i); return `<path d="${dot(p, 0.042 * q.k)}" fill="${M.woodD}" stroke="${INK}" stroke-width="${f1(q.w * 0.5)}"/>`; }).join("");
function patch(G, k, w, a) {   // one patch on each knee, sewn on with big stitches
  const L = a === "L", f0 = L ? -20 : -38, f1b = L ? 38 : 20, i0 = G.n * (L ? 0.55 : 0.52), i1 = G.n * (L ? 0.7 : 0.67), D = G.patch(f0, f1b, i0, i1, 5, 12); if (!D) return ""; const c = L ? M.patchA : M.patchB; let st = "";
  for (const [f, i, df, di] of [[-24, 0.15, 0, 1], [0, 0.12, 0, 1], [22, 0.15, 0, 1], [-24, 0.85, 0, 1], [0, 0.88, 0, 1], [22, 0.85, 0, 1]]) { const g = f + (L ? 5 : -7), z = lerp(i0, i1, i); if (G.seen(g, z) < 0.25) continue; void df; void di; const p = G.pt(g, z - G.n * 0.018), r = G.pt(g, z + G.n * 0.018); st += `M${P1(p)}L${P1(r)}`; }
  return `<path d="${D}" fill="${c}" stroke="${INK}" stroke-width="${f1(w * 0.75)}" stroke-linejoin="round"/><path d="${st}" stroke="${mixc(c, "#ffffff", 0.45)}" stroke-width="${f1(w * 0.55)}" stroke-linecap="round"/>`;
}
// the high soft collar: a padded ring that stands round the chin, open in front
function puffCollar(st, cam) {
  const s = solved(st), n = st.P.rings.length - 1, T = torsoRings(st)[n], k = cam.k, R = (h, a, b, z = 0) => ({ c: add(T.c, mv(s.Ru, [0, h, z])), a: mv(s.Ru, [a, 0, 0]), b: mv(s.Ru, [0, 0, b]) }), rows = [R(-0.2, 0.42, 0.36), R(-0.09, 0.48, 0.42, 0.01), R(0.05, 0.49, 0.43, 0.02), R(0.17, 0.465, 0.415, 0.02), R(0.25, 0.42, 0.385, 0.02)], G = skinOfRings(rows, cam), c = C.coat, w = Math.max(3.5, 0.026 * k), fr = cam.z(mv(s.Ru, [0, 0, 1]));
  const back = blob([G.patch((v) => -180, () => 180, 0, 4, 6)].filter(Boolean), { f: mixc(c.d, INK, 0.2), d: mixc(c.d, INK, 0.4) }, cam, "", { w }), g = (v) => 4 + 16 * v * v;
  const half = (a, b) => { const d = G.patch(a, b, 0, 4, 8, 3); return d ? blob([d], c, cam, [-120, -60, -30, 34, 66, 120, 160].map((f) => vline(G, (v) => f, 0.6, 3.5, mixc(M.coatD, INK, 0.1), w * 0.5, { a: 0.5, b: 0.5 })).join("") + hline(G, 3.35, M.coatL, w * 0.55), { w, sh: 0.05 }) : ""; };
  const front = fr > -0.35 ? half((v) => -180, (v) => -g(v)) + half(g, () => 180) : half(() => 14, () => 346); void P1;
  return { back, front: front };
}

// ================================================================== THE MAN, 40
export const MAN_PROP = { H: 6.9, hip: 3.6, knee: 1.92, ankle: 0.27, shoulder: 5.56, neck: 5.74, head: 6.4, sw: 0.52, hw: 0.27, ua: 1.18, fa: 1.05, hand: 0.55, foot: 0.78, hunch: 5 };
const ROBE = [[-0.42, 0.5, 0.42], [-0.22, 0.49, 0.41], [0.02, 0.46, 0.37], [0.2, 0.42, 0.33], [0.38, 0.42, 0.32], [0.62, 0.47, 0.35, 0.02], [0.84, 0.53, 0.36, 0.02], [0.98, 0.54, 0.33], [1.07, 0.45, 0.27, -0.02], [1.14, 0.31, 0.22, -0.02], [1.18, 0.22, 0.19, -0.02]];
export function makeMan(o = {}) {
  const prop = { ...MAN_PROP };
  const P = person({
    id: o.id ?? "man", kind: "man", prop, handLen: 0.53, headSize: 1, skin: C.mskin, hangOut: 0.17, neckR: 0.15, braid: true, rings: ringsFor(prop, ROBE, { n: 11 }), faces: feelings(B0, MAN_EXPR, "calm", {}, 0.9),
    top: { c: C.robe, marks: (q) => shade(q.S, q.n, M.robeD, 0.5) + robeFolds(q) + wrapLine(q) + band(q, q.S, q.n * 0.31, q.n * 0.43, M.sash) + hline(q.S, q.n * 0.37, mixc(M.sash, "#ffffff", 0.18), q.w * 0.5) + band(q, q.S, 0, q.n * 0.04, M.robeD) },
    leg: trousers(prop, { w: 0.46, d: 0.36, r: [0.29, 0.3, 0.19], hem: 0.66, up: 0.3 }), legC: C.dark, sock: true, legMarks: ({ G, k }) => folds2(G, k, M.houseD),
    arm: { widths: [0.18, 0.19, 0.185, 0.21], cloth: () => C.robe, cuff: 0.07 },
    foot: bootFoot(1.05, 0.46), head: headOf(manHead, 8, (st) => ({ hat: st.hat ?? o.hat ?? true })),
  });
  return o.cape === false ? dressed(P, () => ({})) : dressed(P, strawCape);
}
const robeFolds = (q) => `<path d="${[[-70, -58], [-28, -20], [40, 52], [85, 100], [150, 165], [-150, -135]].map(([a, b]) => q.S.patch((v) => lerp(a, (a + b) / 2, v), (v) => lerp(b, (a + b) / 2, v), 0, q.n * 0.3, 4)).join("")}" fill="${M.robeD}" opacity=".7"/>`;
const wrapLine = (q) => { const L = (g) => q.S.line(Array.from({ length: 9 }, (_, i) => [lerp(-30, 24, i / 8) * g, lerp(q.n, q.n * 0.42, i / 8)]), 0.05), a = L(1), b = L(-1), c = mixc(M.robeL, M.robe, 0.2); return [b, a].filter(Boolean).map((l) => taperLine(l, q.w * 2.6, { a: 0, b: 0 }) + taperLine(l, q.w * 1.6, { a: 0, b: 0, col: c })).join(""); };
// the straw cape: four tiers of loose strands that hang from the shoulders and swing a little; open in front, tied with a cord
function strawCape(st, cam) {
  const s = solved(st), k = cam.k, P = s.P, t = st.t ?? 0, w = Math.max(3.5, 0.026 * k), X = mv(s.Ru, [1, 0, 0]), Z = mv(s.Ru, [0, 0, 1]), U = mv(s.Ru, [0, 1, 0]), down = unit(add(mul(U, -0.45), [0, -0.55, 0])), top = s.J.chest, fz = cam.z(Z), wind = st.wind ?? 0;
  // h = hh below the shoulder line, r = share of the full width
  const at = (phi, h, out = 0) => { const f = phi * D2R, a = lerp(0.3, 0.83, ease((h + 0.26) / 0.42)) + 0.13 * clamp((h - 0.4) / 1.4) + out, b = lerp(0.26, 0.52, ease((h + 0.26) / 0.5)) + 0.14 * clamp((h - 0.4) / 1.4) + out; const c = h < 0 ? add(top, mul(U, -h)) : add(top, mul(down, h)); return add(c, add(mul(X, Math.sin(f) * a), mul(Z, Math.cos(f) * b - 0.03))); };
  const TIER = [[1.12, 0.95, 24, 0.05], [0.72, 0.86, 24, 0.035], [0.3, 0.8, 23, 0.02], [-0.22, 0.92, 22, 0.0]]; let s1 = "";
  const g = 19;   // half of the opening in front, deg
  TIER.forEach(([h0, ln, n, dn], ti) => {
    const B = [[], [], []], all = [];
    for (let j = 0; j < n; j++) {
      const e = hash(ti * 31 + j * 3.7), phi = g + (360 - 2 * g) * (j + 0.5 + 0.5 * (e - 0.5)) / n, c = cam.z(sub(at(phi, 0.6), add(top, mul(down, 0.6)))); if (c < -0.12) continue;
      const l = ln * (0.82 + 0.36 * hash(j * 5.1 + ti)), sw = 3.4 * Math.sin(t * 1.7 + j * 0.8 + ti) + wind * 12, wd = (360 - 2 * g) / n * 0.86, p = (f, h, o2) => cam.px(at(clamp(phi + f, g - 5, 365 - g), h, o2)).slice(0, 2);
      const tip = p(sw * 0.7 + (e - 0.5) * 9, h0 + l, 0.04 + dn), tp2 = p(sw * 0.7 + wd * 0.5 + (e - 0.5) * 6, h0 + l * 0.86, 0.04 + dn); tip[0] += wind * 0.06 * k; tp2[0] += wind * 0.05 * k;
      const P5 = [p(-wd * 0.5, h0, 0.0), p(wd * 0.5, h0, 0.0), p(wd * 0.62 + sw * 0.3, h0 + l * 0.6, dn + 0.03), tp2, p(wd * 0.12 + sw * 0.6, h0 + l * 0.72, dn + 0.04), tip, p(-wd * 0.56 + sw * 0.35, h0 + l * 0.6, dn + 0.03)];
      if (ti === 3) { P5.splice(2, 0, p(wd * 0.56, h0 + 0.16, 0.02), p(wd * 0.6 + sw * 0.1, h0 + 0.34, 0.03)); P5.push(p(-wd * 0.52 + sw * 0.1, h0 + 0.34, 0.03), p(-wd * 0.52, h0 + 0.16, 0.02)); }
      const d = poly(P5), I = ti === 3 ? [8, 4, 7, 6] : [6, 2, 5, 4]; all.push(d); B[Math.floor(hash(j * 7.7 + ti * 3) * 3)].push(d);
      if (k > 90) (B.lines ??= []).push(`M${P1([lerp(P5[0][0], P5[1][0], 0.35), lerp(P5[0][1], P5[1][1], 0.35)])}L${P1([lerp(P5[I[0]][0], P5[I[1]][0], 0.4), lerp(P5[I[0]][1], P5[I[1]][1], 0.4)])}L${P1([lerp(P5[I[2]][0], P5[I[3]][0], 0.25), lerp(P5[I[2]][1], P5[I[3]][1], 0.25)])}`);
    }
    if (!all.length) return; const id = uid("c"), c3 = [M.straw, mixc(M.straw, M.strawL, 0.45), mixc(M.straw, M.strawD, 0.45)];
    s1 += `<path id="${id}" d="${all.join("")}" fill="${INK}" stroke="${INK}" stroke-width="${f1(w * 1.8)}" stroke-linejoin="round"/>` + B.map((L, i) => (L.length ? `<path d="${L.join("")}" fill="${c3[i]}" stroke="${mixc(M.strawDD, M.strawD, 0.4)}" stroke-width="${f1(w * 0.42)}" stroke-linejoin="round"/>` : "")).join("") + (B.lines ? `<path d="${B.lines.join("")}" fill="none" stroke="${M.strawD}" stroke-width="${f1(w * 0.4)}" stroke-linecap="round"/>` : "");
  });
  // the plaited neck band, its cord, snow on the shoulders
  const nb = Array.from({ length: 25 }, (_, i) => { const f = 8 + 344 * i / 24, q = at(f, -0.2); return [...cam.px(q).slice(0, 2), cam.z(sub(q, top))]; }).filter((p) => p[2] > -0.08); let bandS = "";
  { const L = nb.map((p) => p.slice(0, 2)); let i0 = 0, gp = 0; for (let i = 1; i < L.length; i++) { const d = Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); if (d > gp) { gp = d; i0 = i; } } const parts = fz > 0 && gp > 0.12 * k ? [L.slice(0, i0), L.slice(i0)] : [L]; for (const q of parts) if (q.length > 1) bandS += taperLine(q, 0.15 * k, { a: 0, b: 0 }) + taperLine(q, 0.1 * k, { a: 0, b: 0, col: M.strawL }) + q.slice(1).map((p, i) => `<path d="M${P1([p[0] - 0.03 * k, p[1] - 0.04 * k])}L${P1([(p[0] + q[i][0]) / 2, p[1] + 0.05 * k])}" stroke="${M.strawD}" stroke-width="${f1(w * 0.5)}"/>`).join(""); }
  if (fz > 0.15) { const a = cam.px(at(9, -0.16, 0.02)), b = cam.px(at(-9, -0.16, 0.02)), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.05 * k], T = (dx, l) => [m, [m[0] + dx * 0.6 * k, m[1] + l * 0.5 * k], [m[0] + dx * k, m[1] + l * k]]; for (const L of [[a, m, b], T(-0.06, 0.36), T(0.07, 0.3)]) { const q = L.map((p) => p.slice(0, 2)); bandS += taperLine(q, 0.06 * k, { a: 0, b: 0 }) + taperLine(q, 0.032 * k, { a: 0, b: 0, col: M.rope }); } bandS += `<path d="${dot(m, 0.05 * k)}" fill="${M.rope}" stroke="${INK}" stroke-width="${f1(w * 0.6)}"/>`; }
  if (st.snowCape !== 0) for (const [f, h, r, sq] of [[64, 0.06, 0.2, 0.42], [-72, 0.02, 0.23, 0.4], [118, 0.2, 0.17, 0.5], [180, 0.1, 0.25, 0.42], [-135, 0.32, 0.16, 0.5], [-48, 0.62, 0.09, 0.7]]) { const p3 = at(f, h, 0.05), v = cam.z(sub(p3, add(top, mul(down, h)))); if (v < 0.08) continue; const p = cam.px(p3), N = 11, L = Array.from({ length: N }, (_, i) => { const a = i / N * TAU, q = 1 + (hash(f + i * 3.1) - 0.5) * 0.4; return [p[0] + Math.cos(a) * r * k * q * (0.6 + 0.4 * clamp(v * 2)), p[1] + Math.sin(a) * r * sq * k * q]; }); bandS += `<path d="${poly(L)}" fill="${M.snowL}" stroke="${mixc(INK, M.snowD, 0.3)}" stroke-width="${f1(w * 0.6)}" stroke-linejoin="round"/><path d="${poly(L.slice(0, 6).map((q, i) => (i === 0 || i === 5 ? q : q)).concat([[p[0], p[1] + r * sq * 0.25 * k]]))}" fill="${M.snow}" opacity=".85"/>`; }
  return { front: s1 + bandS };
}

// ================================================================== THE SHORT WAY
const FIG = {}; const figure = (who, o) => (who === "mio" ? (FIG.mio ??= makeMio()) : who === "taro" ? (o.indoors ? (FIG.taroIn ??= makeTaro({ socks: true })) : (FIG.taro ??= makeTaro())) : who === "man" ? (FIG.man ??= makeMan()) : (() => { throw new Error(`betobeto: no person "${who}"`); })());
// simple hands: no finger lines on a mitten (the base draws two short ones on big hands); put back afterwards
const plainHands = (fn) => { const old = Object.values(HANDS).map((h) => [h, h.n]); for (const [h] of old) h.n = []; try { return fn(); } finally { for (const [h, v] of old) h.n = v; } };
export const plainScene = (people, solids, cam) => plainHands(() => scene(people, solids, cam));

// a standing body from few numbers. q = { x, y, z (root moves, hh), pitch, bend, twist, side, roll, nod, hyaw, tilt, w stance, feet, shrug, br, tip (heels up deg) }
function body(a, t, o, q = {}) {
  const P = a.prop, w = q.w ?? P.hw * 1.35, tp = q.tip ?? 0, lift = 0.47 * P.foot * Math.sin(tp * D2R), br = q.br ?? Math.sin(t * 1.85 + (o.seed ?? 0)), sh = (o.shiver ?? q.shiver ?? 0) * Math.sin(t * 41 + 1) * 0.012;
  const F = (S) => q.feet?.[S] ?? { ...footAt(P, sdOf(S) * w, 0, 10), pitch: tp, ball: [sdOf(S) * w, q.air ?? 0, 0.47 * P.foot], planted: !q.air };
  const st = standing(a, { t, yaw: q.yaw ?? 0, seed: o.seed ?? 0, L: q.hL, R: q.hR, pose: { root: [(q.x ?? 0) + sh, P.hip - 0.016 + lift + (q.air ?? 0) + (q.y ?? 0), q.z ?? 0], feet: { L: F("L"), R: F("R") }, pitch: q.pitch ?? 0, bend: q.bend ?? 0, twist: q.twist ?? 0, side: q.side ?? 0, roll: q.roll ?? 0, legPole: [0.12, -0.2, 1], head: { yaw: (q.hyaw ?? 0) + (o.headYaw ?? 0), nod: (q.nod ?? 0) + (o.headPitch ?? 0), tilt: (q.tilt ?? 0) + (o.headRoll ?? 0) + sh * 60 }, breath: 1, breathAmp: 0.026 * br, breathSh: 0.026 * br + (q.shrug ?? 0) } }); st._hang = { L: q.hL, R: q.hR }; return st;
}
const up = (st, v) => mv(solved(st).Ru, v), F0 = (st, v) => mv(Ry(st.yaw ?? 0), v);
// a hand to a place: p = [out, up, front] from its shoulder, in arm lengths; aim, palm in the body's own directions (out mirrored)
function toward(st, S, q) { const s = solved(st), P = s.P, l = P.ua + P.fa + st.P.handLen * 0.5, sd = sdOf(S), m = (v) => F0(st, [sd * v[0], v[1], v[2]]); return { p: add(s.J["shoulder" + S], mul(m(q.at), l)), aim: unit(m(q.aim ?? q.at)), palm: unit(m(q.palm ?? [-1, 0, 0])), pose: q.pose ?? "relax", swing: q.swing ?? 25, ...(q.pole ? { pole: q.pole } : {}) }; }
// the same with a point on the screen: the hand goes to the depth where the arm is nearly straight, in front of the body
function atPx(st, S, px, cam, q = {}) {
  const s = solved(st), P = s.P, l = (P.ua + P.fa + st.P.handLen * 0.45) * (q.full ?? 0.94), sh = s.J["shoulder" + S], k = cam.k, zs = cam.z(sh), fwd = cam.z(F0(st, [0, 0, 1])), sg = Math.abs(fwd) < 0.2 ? (q.near ?? (cam.z(F0(st, [sdOf(S), 0, 0])) > 0 ? 1 : -1)) * 0.35 : Math.sign(fwd);
  const at = (z) => { const x = (px[0] - cam.x) / k, y = (cam.y + z * k * cam.tilt - px[1]) / k; return mv(Ry(-(cam.yaw ?? 0)), [x, y, z]); }; let z = zs; const d2 = (zz) => len(sub(at(zz), sh)); if (d2(zs) < l) { let a = 0, b = l; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (d2(zs + sg * m) < l) a = m; else b = m; } z = zs + sg * a * (q.depth ?? 0.92); }
  const p0 = at(z), dv = sub(p0, sh), dl = len(dv), p = dl > l * 1.035 ? add(sh, mul(dv, l * 1.035 / dl)) : p0, aim = q.aim ? F0(st, [sdOf(S) * q.aim[0], q.aim[1], q.aim[2]]) : add(unit(dv), F0(st, [0, 0.1, 0.2]));
  return { p, aim: unit(aim), palm: F0(st, unit([sdOf(S) * (q.palm?.[0] ?? -0.6), q.palm?.[1] ?? -0.5, q.palm?.[2] ?? 0.4])), pose: q.pose ?? "hold", swing: q.swing ?? 30, ...(q.pole ? { pole: q.pole } : {}) };
}
// from where the arm hangs to B, u 0..1
const goTo = (st, S, B0, u, o = {}) => { if (u <= 1e-3) return st; const B = within(st, S, B0, 0.975);   // never quite straight: the elbow stays calm
   if (u >= 0.999) return reach(st, S, B.p, B); return blendReach(st, S, o.from ?? hanging(st, S, o.h ?? st._hang?.[S]), B, u, { arc: 0.05, p0: 0, p1: 0.7, via: F0(st, [sdOf(S) * 0.12, 0, 0.12]), ...o }); };
const grip = (st, S, o, cam, def, q = {}) => (o.grips?.[S] ? atPx(st, S, o.grips[S], cam, { pose: def.pose, aim: def.aim, palm: def.palm, pole: def.pole, ...q }) : toward(st, S, def));
// small steps on the spot while the body turns: each foot stands, then turns after it
function shuffle(P, yawAt, t, w) { const T = 0.26, feet = {}; for (const [S, ph] of [["L", 0], ["R", 0.5]]) { const x = t / T + ph, i = Math.floor(x), u = x - i, m = clamp((u - 0.45) / 0.55), y = lerp(yawAt((i - ph) * T), yawAt((i + 1 - ph) * T), ease(m)), now = yawAt(t), d = y - now, far = Math.abs(yawAt((i + 1 - ph) * T) - yawAt((i - ph) * T)), b = mv(Ry(d), [sdOf(S) * w, 0, 0.47 * P.foot]); feet[S] = { ball: [b[0], 0.16 * hump(m) * clamp(far / 40), b[2]], yaw: d + sdOf(S) * 8, planted: m <= 0 || far < 1 }; } return feet; }
const T0 = (o, d) => ({ ...d, ...(o.T ?? {}) });

// a base move runs along its own road: bring the figure back to our place, the hands' points with it (at.mitts reads them)
const moveTo = (st, p) => { const d = sub(p, st.pos ?? [0, 0, 0]); st.pos = p; for (const S of ["L", "R"]) if (st.hands?.[S]?.target) st.hands[S] = { ...st.hands[S], target: add(st.hands[S].target, d) }; };
// the right arm in front, low: the lantern on its short stick (stand, walk with o.lantern)
const carry = (st, w = 0) => reach(st, "R", toward(st, "R", { at: [-0.04, -0.3 + 0.02 * w, 0.8] }).p, { aim: F0(st, [0.12, 0.1, 1]), palm: F0(st, [0.2, -1, 0]), pose: "fist", swing: 25 }), carried = (st, o) => { if (o.lantern) carry(st); return st; };

const ACT = {
  stand(a, t, o) { const s = Math.sin(t / 5.6 * TAU + (o.seed ?? 0)), q = Math.tanh(2 * s); return carried(body(a, t, o, { x: 0.05 * q, roll: 2.2 * q, side: -1.6 * q, twist: 1.8 * q, hyaw: 3 * q, tilt: 1.6 * q, nod: 1.5, hL: { fwd: 0.08 + 0.03 * q }, hR: { fwd: 0.08 - 0.03 * q } }), o); },
  stiff(a, t, o, cam) {
    const st = body(a, t, o, { shrug: 0.07, pitch: -1.5, bend: 3, nod: 3, hyaw: -2, shiver: o.shiver ?? 0.5, br: 0.6 * Math.sin(t * 3.4) }), u = o.reachU ?? 1;
    goTo(st, "R", grip(st, "R", o, cam, { at: [-0.16, -0.62, 0.52], aim: [-0.75, 0.25, 0.6], palm: [-0.3, -0.75, 0.3], pose: "fist", pole: [0.7, -0.8, -0.2] }), u); goTo(st, "L", grip(st, "L", o, cam, { at: [-0.02, -0.6, 0.5], aim: [-0.75, 0.25, 0.6], palm: [-0.3, -0.75, 0.3], pose: "fist", pole: [0.7, -0.8, -0.2] }), u); return st; },
  hug(a, t, o, cam) { const st = body(a, t, o, { shrug: 0.07, bend: 6, nod: 1, shiver: o.shiver ?? 0.7 }), u = o.reachU ?? 1; for (const S of ["L", "R"]) goTo(st, S, grip(st, S, o, cam, { at: [-0.13, -0.27 + (S === "L" ? 0.03 : 0), 0.44], aim: [-0.75, 0.6, 0.25], palm: [-0.3, -0.1, -0.9], pose: "fist", pole: [0.6, -1, 0.05] }), u); return st; },
  run(a, t, o, cam) {
    const R = (RUN[a.id] ??= baseRun({ a, dist: 40 })), s0 = R.steps[4].t, T2 = R.steps[6].t - s0, tt = s0 + (((t / (o.step ?? 0.3) + (o.phase ?? 0)) * T2 / 2) % T2 + T2) % T2, st = R.at(tt).people[0], w = o.stumble ?? 0, ph = t / (o.step ?? 0.3), lb = o.lookBack ?? 0;
    const lean = (o.lean ?? 0) + w * 7 * Math.sin(ph * 1.3), sd = w * 8 * Math.sin(ph * 0.9 + 1), p = st.pose; moveTo(st, [w * 0.22 * Math.sin(ph * 0.55), 0, 0]); st.t = t;
    st.pose = { ...p, pitch: (p.pitch ?? 0) + lean, side: (p.side ?? 0) + sd, head: { ...(p.head ?? {}), yaw: (p.head?.yaw ?? 0) + (o.headYaw ?? 0) + lb * 62, nod: (p.head?.nod ?? 0) + (o.headPitch ?? 0) - lean * 0.6, tilt: (p.head?.tilt ?? 0) + (o.headRoll ?? 0) } }; st._s = null; st.swayBell = Math.sin(ph * Math.PI);
    if (o.lantern) { reach(st, "R", toward(st, "R", { at: [-0.06, -0.06 + 0.03 * Math.sin(ph * TAU), 0.86] }).p, { aim: F0(st, [0.12, 0.15, 1]), palm: F0(st, [0.2, -1, 0]), pose: "fist", swing: 30 }); }
    for (const S of ["L", "R"]) if (o.grips?.[S]) { const g = atPx(st, S, o.grips[S], cam, { pose: "fist" }); goTo(st, S, g, o.reachU ?? 1); }
    return st; },
  walk(a, t, o) { const R = (WALK[a.id] ??= baseWalk({ a, dist: 60 })), cyc = a.kind === "child" ? 0.92 : 1.08, st = R.at(cyc * 2 + ((t / (o.step ?? 0.46) + (o.phase ?? 0)) * cyc / 2) % cyc).people[0], ph = t / (o.step ?? 0.46); moveTo(st, [0, 0, 0]); st.t = t; st._s = null; st.swayBell = Math.sin(ph * Math.PI) * 0.7; const h = st.pose.head; st.pose = { ...st.pose, head: { yaw: h.yaw + (o.headYaw ?? 0), nod: h.nod + (o.headPitch ?? 0), tilt: o.headRoll ?? 0 } };
    if (ease(o.still ?? 0) > 1e-3) { const u = ease(o.still), p = st.pose, g = (v) => (v ?? 0) * (1 - u); st.pose = { ...p, twist: g(p.twist), side: g(p.side), roll: g(p.roll) }; st._s = null; for (const S of o.lantern ? ["L"] : ["L", "R"]) { const now = { ...st.hands[S] }, h = hanging(st, S, { fwd: 0.08 }); goTo(st, S, h, u, { from: { p: now.target, aim: now.aim, palm: now.palm, pose: now.pose ?? "relax", swing: now.swing ?? 25 } }); } }   // she stops: the arm comes to rest
    if (o.lantern) carry(st, Math.sin(ph * TAU)); return st; },
  bowOut(a, t, o, cam) {
    const T = T0(o, { aside: 0, down: 0.1, up: null }), S = o.hand ?? "R", O = S === "R" ? "L" : "R", d = o.aside ?? 0, sA = seg(T.aside, T.aside + 0.3, t), sB = seg(T.aside + 0.28, T.aside + 0.62, t), P = a.prop, w = P.hw * 1.35, f = P.foot * 0.47;
    const u = over(T.down, T.down + 0.55, t, 0.05) * (T.up == null ? 1 : 1 - seg(T.up, T.up + 0.7, t)), arm = seg(T.down + 0.08, T.down + 0.62, t) * (T.up == null ? 1 : 1 - seg(T.up - 0.1, T.up + 0.5, t));
    const first = d >= 0 ? "L" : "R", feet = d ? { [first]: { ball: [sdOf(first) * w + d * sA, 0.18 * hump(sA), f], yaw: sdOf(first) * 10, planted: sA <= 0 || sA >= 1 }, [first === "L" ? "R" : "L"]: { ball: [-sdOf(first) * w + d * sB, 0.16 * hump(sB), f], yaw: -sdOf(first) * 10, planted: sB <= 0 || sB >= 1 } } : undefined;
    const st = body(a, t, o, { feet, x: d * (sA + sB) / 2, y: -0.05 * hump(sA) - 0.03 * u, z: -0.3 * u, pitch: 34 * u, bend: 26 * u, nod: 10 * u, shrug: 0.03 * u, hL: { fwd: 0.06 + 0.3 * u }, hR: { fwd: 0.06 + 0.3 * u } });
    const th = { ...onThigh(st, O, a.id === "taro" ? 0.62 : 0.74), pole: [0.75, -0.2, -0.6] }; goTo(st, O, th, seg(T.down, T.down + 0.5, t) * (T.up == null ? 1 : 1 - seg(T.up, T.up + 0.6, t)), { via: F0(st, [sdOf(O) * 0.1, 0, 0.25]) });
    goTo(st, S, grip(st, S, o, cam, { at: [0.12, -0.2, 0.92], aim: [0.1, 0.02, 1], palm: [0.25, 1, -0.15], pose: "palm", pole: [0.5, -1, -0.1] }), arm); return st; },
  lookUp(a, t, o) { const T = T0(o, { at: 0.1 }), u = over(T.at, T.at + 0.45, t, 0.08), v = seg(T.at + 0.05, T.at + 0.6, t); return body(a, t, o, { z: -0.08 * v, pitch: -4 * v, bend: -9 * v, nod: -30 * u, shrug: 0.05 * v, hL: { out: 0.05 * v, fwd: 0.02 }, hR: { out: 0.05 * v, fwd: 0.02 } }); },
  armOut(a, t, o, cam) {
    const T = T0(o, { out: 0.3, sink: 2.6 }), S = o.hand ?? "L", u = seg(T.out, T.out + 0.7, t), dn = seg(T.sink, T.sink + 0.8, t), st = body(a, t, o, { z: 0.12 * u * (1 - 0.6 * dn), pitch: 9 * u * (1 - 0.6 * dn), bend: 8 * u * (1 - 0.4 * dn), nod: 5 * u, shrug: 0.02 });
    goTo(st, S, grip(st, S, o, cam, { at: [0.0, -0.3, 0.88], aim: [0, 0.05, 1], palm: [-0.35, -0.7, -0.2], pose: "palm", pole: [0.5, -1, -0.2] }), (o.reachU ?? 1) * u * (1 - 0.62 * dn)); return st; },
  throwGrab(a, t, o, cam) {
    const T = T0(o, { hit: 0.25, look: 1.1 }), u = over(0, T.hit, t, 0.06), v = seg(T.look, T.look + 0.4, t), P = a.prop, f = 0.47 * P.foot, w = P.hw * 1.2, s1 = seg(0, T.hit, t), pull = 0.05 * Math.sin(t * 9) * (1 - v) * s1;
    const st = body(a, t, o, { feet: { L: { ball: [w, 0.2 * hump(s1), f + 1.35 * s1 - 2.0], yaw: 6, planted: s1 >= 1 || s1 <= 0 }, R: { ball: [-w, 0, f - 1.7], yaw: -10, pitch: 24 * s1, planted: true } }, y: -0.16 * u, z: 0.95 * u - 2.0 + pull, pitch: 17 * u - 5 * v, bend: 11 * u + 3 * v, nod: -14 * u + 30 * v, shrug: 0.05 * u, shiver: v });
    for (const S of ["L", "R"]) goTo(st, S, grip(st, S, o, cam, { at: [-0.1, S === "L" ? 0.02 : -0.16, 0.9], aim: [-0.1, 0.12, 1], palm: [-0.4, -0.8, 0], pose: "hold", pole: [0.8, -0.8, -0.2] }, { full: 0.97 }), o.reachU ?? seg(0, T.hit, t), { via: F0(st, [sdOf(S) * 0.2, 0.1, 0.1]) }); return st; },
  tiptoe(a, t, o, cam) {
    const T = T0(o, { hops: [0.5, 1.7, 2.2], wipe: [0.95, 1.6] }), P = a.prop, D = 0.36; let air = 0, sq = 0; for (const h of T.hops) { const x = (t - h) / D; if (x > 0 && x < 1) air = 0.26 * 4 * x * (1 - x); sq += -0.13 * hump((t - h + 0.16) / 0.18) - 0.1 * hump((t - h - D) / 0.2); }
    const st = body(a, t, o, { tip: air > 0 ? 38 : 32, air: air || undefined, y: sq, side: 6 * seg(T.wipe[0] - 0.36, T.wipe[0], t) * (1 - seg(T.wipe[1], T.wipe[1] + 0.42, t)), pitch: 3, bend: 2, nod: -7, hyaw: 4 * Math.sin(t * 0.9), w: P.hw * 1.15 }), ws = seg(T.wipe[0] - 0.36, T.wipe[0], t) * (1 - seg(T.wipe[1], T.wipe[1] + 0.42, t)), z = (t - T.wipe[0]) * 13, wx = 0.17 * Math.sin(z) * ws, wy = 0.1 * Math.cos(z) * ws, k = cam.k;
    const qt = T.hold == null ? 1 : 1 - seg(T.hold, T.hold + 0.25, t), R = o.grips?.R ? { ...o, grips: { ...o.grips, R: [o.grips.R[0] + wx * k * qt, o.grips.R[1] + wy * k * qt] } } : o;   // T.hold: the circles stop, the hand stays
    goTo(st, "R", grip(st, "R", R, cam, { at: [0.05 + wx, 0.3 + wy, 0.72], aim: [0, 1, 0.25], palm: [0, 0.1, 1], pose: "palm", pole: [0.9, -0.7, -0.1] }), 0.0001 + ws * 0.9998); goTo(st, "L", grip(st, "L", o, cam, { at: [0.06, 0.02, 0.8], aim: [-0.1, 0.5, 0.8], palm: [-0.5, -0.8, 0.2], pose: "fist", pole: [0.9, -0.8, 0] }), o.reachU ?? 1); return st; },
  search(a, t, o, cam) {
    const T = T0(o, { wait: 0.3 }), x = t - T.wait, k = (a0, b0) => seg(a0, b0, x), y = -34 * k(0, 0.3) + 66 * k(0.75, 1.15) - 34 * k(1.6, 2.0), st = body(a, t, o, { hyaw: y, twist: y * 0.22, z: 0.12 * k(0, 0.4), pitch: 5 * k(0, 0.4), nod: 2 + 3 * k(1.7, 2.3), y: -0.02 });
    for (const S of ["L", "R"]) if (o.grips?.[S]) goTo(st, S, grip(st, S, o, cam, { at: [0.6, 0, 0.6], pose: "hold" }), o.reachU ?? 1); return st; },
  stumble(a, t, o, cam) {
    const T = T0(o, { go: 0.1 }), P = a.prop, f = 0.47 * P.foot, w = P.hw * 1.35, s1 = seg(T.go, T.go + 0.26, t), s2 = seg(T.go + 0.24, T.go + 0.52, t), s3 = seg(T.go + 0.55, T.go + 0.85, t), D = o.dist ?? 0.5, z = -D * (s1 * 0.45 + s2 * 0.75 + s3 * 0.3), j = hump((t - T.go) / 0.7);
    const st = body(a, t, o, { feet: { R: { ball: [-w * 1.1, 0.14 * hump(s1), f - D * s1 - D * 0.5 * s3], yaw: -14, planted: s1 <= 0 || s1 >= 1 && (s3 <= 0 || s3 >= 1) }, L: { ball: [w, 0.16 * hump(s2), f - D * 1.35 * s2], yaw: 12, planted: s2 <= 0 || s2 >= 1 } }, z, y: -0.07 * j, pitch: -8 * j + 2, bend: 8 * j + 3 * s2, nod: 4, twist: 9 * j, shrug: 0.08 * s1, shiver: s2 });
    const G = [[0.12, -0.25, 0.62], [-0.05, -0.22, 0.5]]; for (const S of ["L", "R"]) goTo(st, S, grip(st, S, o, cam, { at: S === "R" ? G[0] : G[1], aim: [-0.35, 0.85, 0.35], palm: [-0.1, 0.1, 1], pose: "relax", pole: [0.8, -1, -0.1] }), seg(T.go + (S === "R" ? 0 : 0.08), T.go + 0.42, t)); return st; },
  shout(a, t, o) {
    const T = T0(o, { on: 0.1 }), u = over(T.on, T.on + 0.2, t, 0.1), v = 0.75 + 0.25 * (o.talk ?? 0.5), st = body(a, t, o, { w: a.prop.hw * 1.9, y: -0.07 * u, z: 0.02 * u, pitch: 8 * u * v, bend: 9 * u * v, nod: -13 * u * v, shrug: 0.05 * u, br: Math.sin(t * 23) * 0.5 * u, tilt: 1.6 * Math.sin(t * 27) * u });
    for (const S of ["L", "R"]) goTo(st, S, toward(st, S, { at: [0.14, -0.9, 0.08], aim: [0.12, -1, 0.1], palm: [-1, 0, 0.1], pose: "fist", pole: [0.9, 0, -0.6] }), u >= 1 ? 1 : u, { via: F0(st, [sdOf(S) * 0.15, 0, 0]) }); return st; },
  whirl(a, t, o, cam) {
    const T = T0(o, { go: 0, stop: 2 }), n = 360 * (o.turns ?? 1.5), y = (tt) => -n * (1 - (() => { const u = clamp((tt - T.go) / (T.stop - T.go)); return u - 0.9 * Math.sin(TAU * u * 2) / (TAU * 2) * (1 - u * 0.5); })()), v = clamp((y(t + 0.03) - y(t - 0.03)) / 0.06 / 400), out = 0.2 * v;
    const st = body(a, t, o, { yaw: y(t), feet: shuffle(a.prop, y, t, a.prop.hw * 1.4), hyaw: 26 * v, pitch: 4, y: -0.05 - 0.03 * v, nod: 0, bend: 5, x: 0.05 * Math.sin(t * 3), hL: { out: 0.1 + out, fwd: 0.18, bend: 0.8 }, hR: { out: 0.1 + out, fwd: 0.2, bend: 0.8 } }); void cam; return st; },
  bolt(a, t, o, cam) {
    const T = T0(o, { slam: 0.75, clack: 1.25 }), P = a.prop, y = (tt) => 180 * seg(0.2, T.slam - 0.12, tt) + 180 * seg(T.clack + 0.12, T.clack + 0.55, tt), yaw = y(t), fallIn = 1 - seg(0, 0.32, t), sl = hump((t - T.slam + 0.12) / 0.34), pu = seg(T.slam - 0.3, T.slam - 0.04, t) * (1 - seg(T.clack + 0.1, T.clack + 0.4, t)), bk = seg(T.clack + 0.4, T.clack + 0.75, t);
    const rb = seg(T.slam + 0.08, T.clack - 0.12, t) * (1 - seg(T.clack + 0.04, T.clack + 0.22, t)), ff = shuffle(P, y, t, P.hw * 1.5); if (rb > 0) for (const S of ["L", "R"]) ff[S] = { ...ff[S], pitch: 30 * rb };   // up on his toes: the bolt is high for a six-year-old
    const st = body(a, t, o, { yaw, feet: ff, tip: 30 * rb, side: 5 * rb, y: -0.18 * fallIn - 0.07 * sl - 0.08 * bk, z: 0.5 * fallIn + 0.2 * pu + 0.12 * sl - 0.14 * bk, pitch: 26 * fallIn + 9 * pu + 6 * sl - 7 * bk, bend: 14 * fallIn + 6 * pu + 6 * bk, nod: -14 * fallIn + 6 * pu - 14 * bk, shrug: 0.07 * bk, shiver: bk, br: Math.sin(t * 9) });
    if (fallIn > 0.02) for (const S of ["L", "R"]) goTo(st, S, toward(st, S, { at: [0.35, -0.15, 0.7], aim: [0.2, 0.4, 1], palm: [0, -0.6, 0.8], pose: "palm", pole: [0.9, -0.8, 0] }), fallIn);
    else if (pu > 0) for (const S of ["L", "R"]) { const b = S === "R" ? seg(T.slam + 0.1, T.clack - 0.02, t) : 0; let g = toward(st, S, { at: [0.12, -0.02, 0.74], aim: [0, 1, 0.3], palm: [0, 0, 1], pose: "palm", pole: [0.9, -0.8, -0.1] }); if (b > 0) { const h = grip(st, S, o, cam, { at: [0.05, 0.3 - 0.12 * seg(T.clack - 0.12, T.clack, t), 0.74], aim: [0, 0.9, 0.4], palm: [-0.4, 0, 1], pose: "fist", pole: [0.9, -0.8, -0.1] }); g = { ...h, p: add(mul(g.p, 1 - b), mul(h.p, b)), pose: b > 0.6 ? "fist" : "palm" }; } goTo(st, S, g, pu, { via: F0(st, [sdOf(S) * 0.2, 0.1, 0.1]) }); }
    else if (bk > 0) for (const S of ["L", "R"]) goTo(st, S, toward(st, S, { at: [0.2, -0.88, -0.06], aim: [0.2, -1, -0.05], palm: [0, 0.1, -1], pose: "palm", pole: [1, 0, -0.4] }), bk); return st; },
  slideSit(a, t, o, cam) {
    if (o.low) return lowSit(a, t, o, cam);
    const T = T0(o, { go: 0.2, sit: 1.5 }), P = a.prop, u = clamp((t - T.go) / (T.sit - T.go)), e = ease(u) * 0.6 + 0.4 * u * u, y0 = P.hip - 0.09, y1 = 0.37, y = lerp(y0, y1, e), L = P.thigh ?? (P.hip - P.knee) + (P.knee - P.ankle), zf = 0.47 * P.foot + 0.44 * Math.min(1, L / 1.8), w = P.hw * 1.3, sob = o.sob ?? 1, b = sob * (0.5 + 0.5 * Math.sin(t * lerp(9, 4.2, clamp(t / 4)))) * Math.exp(-t * 0.18), bump = hump((t - T.sit) / 0.3) * 0.05;
    const st = standing(a, { t, seed: 2, pose: { root: [0, y - bump, 0], feet: { L: { ball: [w, 0, zf + 0.05], yaw: 9, planted: true }, R: { ball: [-w, 0, zf - 0.02], yaw: -7, planted: true } }, pitch: lerp(-2, -5, e), bend: lerp(3, 13, e) + 3 * b, legPole: [0.12, 0.6, 1], head: { nod: lerp(-6, 9, e) + 5 * b + (o.headPitch ?? 0), yaw: o.headYaw ?? 0, tilt: 2 * Math.sin(t * 0.8) + (o.headRoll ?? 0) }, breath: 1, breathAmp: 0.02, breathSh: 0.02 + 0.05 * b } });
    st.sit = e > 0.45; const g = seg(T.go + (T.sit - T.go) * 0.55, T.sit + 0.35, t); for (const S of ["L", "R"]) { const hg = { out: 0.08 * e, fwd: 0.06 + 0.42 * e }; if (g < 0.999) hang(st, S, hg); const s = solved(st), kn = s.J["knee" + S], q = { p: add(kn, F0(st, [-sdOf(S) * 0.02, 0.27, 0.2])), aim: F0(st, unit([-sdOf(S) * 0.8, -0.35, 0.5])), palm: F0(st, [0, -1, -0.2]), pose: "relax", pole: [0.5, -1, -0.1] }; goTo(st, S, q, g, { h: hg, via: F0(st, [sdOf(S) * 0.15, 0.1, 0.1]) }); } return st; },
  handUp(a, t, o, cam) {
    const T = T0(o, { up: 0.5, touch: 1.1, push: 1.5 }), u = seg(T.up, T.touch, t), p = seg(T.push, T.push + 0.5, t), st = body(a, t, o, { tip: 27 * u, side: 4 * u, pitch: 3 * u, bend: 2 * u, nod: -8 * u, hyaw: 6 * (1 - u), shrug: 0.03 }), g = o.grips?.R ? { ...o, grips: { R: [o.grips.R[0] + (o.pushPx ?? 0.12 * cam.k) * p, o.grips.R[1]] } } : o;
    goTo(st, "R", grip(st, "R", g, cam, { at: [-0.05 + 0.1 * p, 0.36, 0.78], aim: [-0.15, 0.95, 0.35], palm: [-0.2, 0, 1], pose: "relax", pole: [0.9, -0.7, -0.1] }), u); if (o.grips?.L) goTo(st, "L", atPx(st, "L", o.grips.L, cam, { pose: "palm" }), o.reachU ?? 1); return st; },
  lift(a, t, o, cam) {
    const T = T0(o, { hands: 0.1, head: 0.9 }), h = seg(T.hands, T.hands + 0.6, t) * (1 - seg(T.head + 0.2, T.head + 1.2, t)), u = over(T.head, T.head + 0.8, t, 0.06), st = body(a, t, o, { y: -0.12, z: -0.15 * (1 - u * 0.5), pitch: lerp(16, 7, u), bend: lerp(30, 14, u), nod: lerp(26, -4, u), shrug: 0.02, hL: { fwd: 0.35, bend: 0.4 }, hR: { fwd: 0.35, bend: 0.4 } });
    for (const S of ["L", "R"]) goTo(st, S, grip(st, S, o, cam, { at: [-0.12, -0.5, 0.52], aim: [-0.45, 0.15, 0.85], palm: [0.1, 1, -0.35], pose: "relax", pole: [0.7, -1, -0.2] }), h); return st; },
  bow(a, t, o) { const T = T0(o, { down: 0.5, up: 2 }), u = over(T.down, T.down + 0.75, t, 0.04) * (1 - seg(T.up, T.up + 0.95, t)), n = seg(T.down - 0.1, T.down + 0.5, t) * (1 - seg(T.up + 0.25, T.up + 1.15, t)); return body(a, t, o, { z: -0.2 * u, y: -0.02, pitch: 15 * u, bend: 6 + 26 * u, nod: 40 * n, shrug: 0.02, hL: { fwd: 0.1 + 0.42 * u }, hR: { fwd: 0.1 + 0.42 * u } }); },
};
// down the wood and onto the boards: the seat goes straight down (the back stays on the wood), the boots slide out a little, the knees come up to the chest, then both forearms close round the shins.
// o.sobAt 0..1 = one sob, worked out by the caller (shoulders up, a jolt in the back); T.arms = when the arms begin to close
function lowSit(a, t, o) {
  const T = T0(o, { go: 0.2, sit: 1.2, arms: 0.75 }), P = a.prop, u = clamp((t - T.go) / (T.sit - T.go)), e = ease(u) * 0.55 + 0.45 * u * u, seat = 0.24, f = 0.47 * P.foot, w = lerp(P.hw * 1.3, P.hw * 0.92, e), b = o.sobAt ?? 0, thump = hump((t - T.sit) / 0.26) * 0.045, zf = lerp(f + 0.34, f + 0.74, e), set = seg(T.sit - 0.1, T.sit + 0.5, t);
  const st = standing(a, { t, seed: 2, pose: { root: [0, lerp(P.hip - 0.1, seat, e) + thump, 0], feet: { L: { ball: [w, 0, zf + 0.05], yaw: 8, planted: true }, R: { ball: [-w, 0, zf - 0.03], yaw: -6, planted: true } }, pitch: lerp(-3, -7, e), bend: lerp(2, 10, e) + 4 * b, legPole: [0.1, 0.9, 0.7], head: { nod: lerp(-5, 7, e) + 5 * b - 7 * hump((t - T.sit) / 0.34) + (o.headPitch ?? 0), yaw: o.headYaw ?? 0, tilt: (o.headRoll ?? 0) }, breath: 1, breathAmp: 0.02 + 0.03 * b, breathSh: 0.02 + 0.09 * b + 0.03 * set } });
  st.sit = e > 0.45; const g = seg(T.arms, T.sit + 0.42, t);
  for (const S of ["R", "L"]) { const hg = { out: 0.05 + 0.1 * e, fwd: 0.06 + 0.3 * e }; if (g < 0.999) hang(st, S, hg); const J = solved(st).J, kn = mul(add(J.kneeL, J.kneeR), 0.5), an = mul(add(J.ankleL, J.ankleR), 0.5), c = add(mul(kn, 0.56), mul(an, 0.44)), sd = sdOf(S), top = S === "R";
    const q = { p: add(c, F0(st, [sd * (top ? 0.02 : 0.1), top ? 0.02 : -0.13, 0.34])), aim: F0(st, unit([-sd, -0.12, 0.12])), palm: F0(st, [0, 0, -1]), pose: "relax", pole: [0.8, -0.5, 0.3] }; goTo(st, S, q, g, { h: hg, via: F0(st, [sd * 0.28, 0.08, 0.22]) }); }
  return st;
}
const RUN = {}, WALK = {};
const SPOT = { ROAD: 1, ASIDE: 1 };   // views whose head number is the bowed head: here the feet decide

// Taro's whole figures: the line his soles stand on. Without o.ground / o.y his feet are ON it; without o.k he is as big as it takes to keep the view's head height too
const FLOOR = { WINDOW: 2005, OPEN: 1930, BOLT: 2248, LAST: 2378, THROUGH: 1640, SHOUT: 1870 };
export function stateOf(who, move, t, view, o = {}) {   // -> { st, cam } before drawing
  const V = typeof view === "string" ? BP.VIEWS[view] : view, H = typeof view === "string" ? V?.heads?.[who] : view; if (!V) throw new Error(`betobeto: no view "${view}"`); const a = figure(who, o), P = a.prop, h = H ?? {}, fl = who === "taro" && o.y === undefined && o.ground === undefined ? FLOOR[view] : undefined, k = (o.k ?? (fl ? (fl - h.y) * a.headSize / P.head : h.k)) / a.headSize, tilt = o.tilt ?? 0.06; if (!k) throw new Error(`betobeto: view "${view}" has no head for ${who}: give o.x, o.y, o.k`);
  if (!ACT[move]) throw new Error(`betobeto: no move "${move}" (have ${Object.keys(ACT).join(", ")})`);
  const ground = o.ground ?? (o.y === undefined && (SPOT[view] || (view === "CUT" && move === "slideSit")) ? V.ground ?? V.floor : fl);
  const cam = camera({ x: o.x ?? h.x, y: ground ?? (o.y ?? h.y) + P.head * k, k, yaw: o.yaw ?? h.yaw ?? 0, tilt, floorY: (o.H ?? 1920) + 10 }), make = (tt) => { const O = { ...o }; if (tt !== t) O.grips = o.grips; const s = ACT[move](a, tt, O, cam); s.t = tt; return s; };
  if (o.wall !== undefined) { const s = make(t), sd = Math.sin(cam.yaw * D2R) >= 0 ? -1 : 1, q = torsoRings(s), e = q.map((r) => cam.px(r.c)[0] + sd * Math.hypot(cam.dir(r.a)[0], cam.dir(r.b)[0]) * k); cam.x += o.wall - (sd > 0 ? Math.max(...e) : Math.min(...e)); }
  const st = make(t); st.past = make; st.wind = o.wind; st.scarf = o.scarf; st.hat = o.hat; st.onTorso = o.onTorso; st.wet = o.tears; st.frost = o.frost; st.snow = o.snow; st.lamp = o.lamp; st.rim = o.rim; if (o.bare !== undefined) st.bare = o.bare; if (o.bellPhi !== undefined) st.bellPhi = o.bellPhi; if (o.swayBell !== undefined) st.swayBell = o.swayBell;
  st.face = { expr: o.expr ?? st.face?.expr ?? "calm", ...(o.look ? { look: o.look } : {}), talk: o.talk ?? 0, blink: o.blink ?? blinkAt(t, { mio: 1, taro: 2, man: 4 }[who] + (o.seed ?? 0)) };
  return { st, cam };
}
// the same picture, lighter: a soft form (hulls of the base, all wound the same way) becomes ONE path that its clip re-uses; long polylines go relative
const n1 = (v) => { const q = Math.round(v) / 10; return Object.is(q, -0) ? "0" : String(q).replace(/^(-?)0\./, "$1."); };
function lighter(svg) {
  svg = svg.replace(/<clipPath id="(\w+)c">((?:<path d="[^"]*"\/>)+)<\/clipPath><defs><g id="\1">\2<\/g><\/defs>/g, (m, id, P) => `<defs><path id="${id}" d="${[...P.matchAll(/ d="([^"]*)"/g)].map((q) => q[1]).join("")}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath>`);
  return svg.replace(/ d="((?:M-?[\d.]+ -?[\d.]+(?:L-?[\d.]+ -?[\d.]+)+Z?)+)"/g, (m, d) => ` d="${d.replace(/M([^MZ]+)(Z?)/g, (q, body, z) => { const N = body.split("L").map((p) => p.split(" ").map((v) => Math.round(+v * 10))); let [x, y] = N[0], o = `M${n1(x)} ${n1(y)}l`, first = true; for (const [a, b] of N.slice(1)) { const dx = a - x, dy = b - y; if (!dx && !dy) continue; const X = n1(dx), Y = n1(dy); o += (first || X[0] === "-" ? "" : " ") + X + (Y[0] === "-" ? "" : " ") + Y; first = false; x = a; y = b; } return o + (first ? "0 0" : "") + z; })}"`);
}
export function person3(who, move, t, view, o = {}) {
  const { st, cam } = stateOf(who, move, t, view, o), id = st.P.id, held = Object.entries(o.held ?? {}).filter(([, f]) => f).map(([S, f]) => { const g = st.hands[S].target, p = cam.px(g), d = cam.dir(st.hands[S].aim); return { id: "held" + S, by: `${id}.${S}`, ends: [[g, g]], z: () => cam.z(g), svg: () => f(p.slice(0, 2), Math.atan2(d[1], d[0]) / D2R) }; });
  const f = plainScene([st], held, cam), { J } = solved(st), px = (p) => cam.px(p).slice(0, 2), LR = (fn) => ({ L: fn("L"), R: fn("R") }), h = st._head, hem = st.P.rings[0].h, b = px(bellAt(st).b), sc = scarfAt(st, cam), G = LR((S) => px(st.hands[S].target));
  return { svg: lighter(f.svg), notes: f.notes, at: { head: [h.x, h.y], ...h.at, neck: h.at.neckTop, shoulders: LR((S) => px(J["shoulder" + S])), elbows: LR((S) => px(J["elbow" + S])), wrists: LR((S) => px(J["wrist" + S])), mitts: G, belt: px(surf(st, hem, 0).p), bell: b, back: [[150, hem], [-150, hem], [-150, st.P.prop.shoulder], [150, st.P.prop.shoulder]].map(([f0, y]) => px(surf(st, y, f0).p)), arms: LR((S) => [px(J["shoulder" + S]), px(J["elbow" + S]), px(J["wrist" + S]), G[S]]), feet: LR((S) => px(J["ball" + S])), scarf: [sc.x, sc.y], scarfEnds: st._scarf, miss: LR((S) => (o.grips?.[S] ? Math.round(Math.hypot(G[S][0] - o.grips[S][0], G[S][1] - o.grips[S][1])) : 0)), ground: cam.y, k: cam.k } };
}
// for basecheck: the same moves as { id, move: { dur, fast, at(t) } }
export const asMove = (who, move, dur, o = {}) => { const a = figure(who, o), cam = camera({ x: 0, y: 0, k: 200, yaw: 0, tilt: 0.06 }); return { id: `${who} ${move}`, move: { dur, fast: true, at: (t) => { const st = ACT[move](a, t, o, cam); st.t = t; return { people: [st], solids: [] }; } } }; };

// ================================================================== BOOTS AND MITTEN, close
export { mitten, girlAbove };
// the close boots with the girl who walks in them: her own jacket, sleeves and scarf over the trouser tops, the brass bell on its cord at the hem
export function boots(o) {
  const b = closeBoots(o); if (o.mode === "above" || o.body === false) return b;
  const side = o.mode === "slide", k = o.k * 1.3, dir = side ? -1 : o.dir ?? 1, x = b.at.hip[0], ph = o.phase ?? 0, t = o.t ?? 0, st = 1 - ease(o.settle ?? 0), y = o.y + (side ? 0.1 * k * hump(o.u ?? 0) * 0.6 : 0.02 * k * Math.cos(ph * TAU));
  const sw = o.swing ?? (side ? 1.6 * hump(((o.u ?? 0) - 0.15) / 0.85) : 1.3 * st * Math.sin((ph - 0.3) * Math.PI));   // the bell lags behind her step
  const P = person3("mio", side ? "stand" : "walk", side ? t : ph * 0.46, { x, y: 0, k, yaw: dir * (o.yaw ?? 58) }, { ground: y, H: y - 3.3 * k, step: 0.46, still: o.settle ?? 0, swayBell: sw, bellPhi: dir > 0 ? -12 : BELL.phi, lantern: !!o.held, held: o.held ? { R: o.held } : undefined, ...(o.person ?? {}) });
  const c = P.at.bell, r = 0.14 * k, z = [c[0], c[1] + r * 0.8], bl = o.bell === false ? "" : brassBell({ x: z[0], y: z[1], from: c, r, t, swing: -6 * sw, cord: false }).svg;
  return { svg: b.svg + P.svg + bl, at: { ...b.at, bell: z, bellR: r, belt: P.at.belt, mitts: P.at.mitts } };
}

// Black-Eyed Children, slice p1b: shots 4-6 (8.30-15.60 s). Spec: SHOT-SPEC-P1.md; rules: SLICES.md. Own file only.
import * as K from "../kit.mjs";
import { actor } from "../../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { dw, hhOf } from "../../../../../tools/svg2d/lib/folklore/stock/doorway.mjs";
import { reachTo } from "../../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { live } from "../../../../../tools/svg2d/lib/folklore/stock/life.mjs";
import { stairs } from "../../../../../tools/svg2d/lib/folklore/stock/feet.mjs";
const { BW, LB, BP, BE, BD } = K;
const sm = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const go = (t, t0, d) => sm((t - t0) / d);
const lerp = (a, b, u) => a + (b - a) * u;
const DS = { C: [-2, -36, 122], yaw: 90, pitch: 0, F: 2000, cx: 560, cy: 900, cut: ["north", "front"] };
const hb = (p, k) => [p[0] - 0.75 * k, p[1] - 0.75 * k, p[0] + 0.75 * k, p[1] + 0.75 * k];   // head box for the near flakes
const Jd = {}, Sd = {};
const june = () => (Jd.p ??= K.june("lamp")), sam = () => (Sd.p ??= K.sam("lamp"));
const jAct = () => (Jd.a ??= actor(june(), { dir: 1 }));
const LH = (hs) => hs.map((q) => (Array.isArray(q) ? q : [q.x, q.y]));   // FIX X-1: doorway.mjs wants [x, y] arrays; the {x, y} points made NaN and the arms hung
// the lib's kick chunks / slam dust are round dots; redraw them as small irregular flakes (local, the lib stays as it is)
const hsh = (i) => ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
const flake = (cx, cy, r, i, fill, stroke, op) => { const n = 6 + (i % 3), pts = []; for (let j = 0; j < n; j++) { const a = (j / n) * 6.2832 + i * 1.7, q = r * (0.55 + 0.75 * hsh(i * 7 + j)); pts.push((cx + q * Math.cos(a)).toFixed(1) + " " + (cy + q * 0.8 * Math.sin(a)).toFixed(1)); } return `<path d="M${pts.join("L")}Z" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="1"` : ""}${op ? ` opacity="${op}"` : ""}/>`; };
const rough = (S) => { let i = 0; S.D.front = S.D.front.replace(/<circle cx="([-\d.]+)" cy="([-\d.]+)" r="([-\d.]+)" fill="([^"]*)"( stroke="([^"]*)" stroke-width="1")?( opacity="([^"]*)")?\/>/g, (m, cx, cy, r, fl, a, st, b, op) => (a || b ? flake(+cx, +cy, (st ? 0.5 : 0.45) * +r, i++, fl, st, op) : m)); return S; };
const sig = (o, ks) => JSON.stringify(ks.map((k) => o[k]));

// ------------------------------------------------------------------ SHOT 4: the palm on nothing
function draw4(t, x) {
  x.cap(420);
  const u = x.u, d = 2.3, e = sm(u / d);
  const v = BW.lerpView({ ...DS, C: [34, -36, 112], F: 1500, cx: 130, cy: 1000 }, { ...DS, C: [34, -36, 112], F: 1750, cx: 80, cy: 1020 }, e);
  const aJ = K.put(v, "june", [31, 126], 180, 0, 70), aB = K.put(v, "boy", [-60, 146], 0, -8, -36), aG = K.put(v, "girl", [-28, 112], 0, -8, -52);
  LB.mood("lamp");
  // the children
  const wJ = x.word("L04", 5), turn = go(t, wJ, 10 / 30);
  const sB = BE.lateSmile(t, { who: "boy", end: 8.90 + 1.19, wait: 3 / 30 * 30, f: 9, amt: 1.15, talk: x.talk("L04", t), yaw: aB.yaw, headYaw: -8 - 6 * turn, glint: -0.8 });
  const sG = BE.palmAir(t, { who: "girl", yaw: aG.yaw, t0: 8.55 - 24 / 30, glint: -0.8 });
  const dB = BE.drawBek("boy", sB.st, { ...aB, yaw: aB.yaw }), dG = BE.drawBek("girl", sG.st, { ...aG, yaw: aG.yaw });
  // frost: the print on nothing + five ferns round it, only right of the doorstep line (plan x = 0)
  const cam = BW.camera(v), lineX = cam.project([0, aG.y ? 112 : 112, 0]).x;
  const pal = dG.pts.palm?.[sG.hand] ?? dG.pts.palm, gr = Math.max(0, Math.min(1, (t - 8.60) / 1.6));
  let fr = "";
  if (gr > 0 && pal) {
    const R = [110, 70, 150, 90, 120], A = [-170, -120, -70, -20, 35], H = [120, 100, 140, 90, 110], Dl = [0.1, 0.4, 0.2, 0.6, 0.35];
    const pts = A.map((a, i) => ({ x: pal[0] + R[i] * Math.cos(a * Math.PI / 180), y: pal[1] + R[i] * Math.sin(a * Math.PI / 180), ang: a, h: H[i], delay: Dl[i] }));
    const id = LB.uid("fcl");
    fr = `<clipPath id="${id}"><rect x="${lineX.toFixed(1)}" y="0" width="${(1080 - lineX).toFixed(1)}" height="1920"/></clipPath><g clip-path="url(#${id})">` +
      BE.handprint(pal[0], pal[1], 0.6 * aG.k, gr, 5, sG.hand ?? "R") + BE.frost(pts, gr, { seed: 4 }) + `</g>`;
  }
  // door, june
  const set = K.set(v, t, { door: { open: BW.OPEN.chain, chain: "on", bolt: 0, jam: 0.35 }, heads: [hb(dB.pts.head, aB.k), hb(dG.pts.head, aG.k)] });
  const D = set.D, J = jAct();
  const tm = u + 0.6, o = { at: { x: aJ.x, y: aJ.y, k: aJ.k }, yaw: aJ.yaw, hands: LH(D.at.leafHands), reach: 0.45, pant: 0.6, expr: "fear", pulse: { period: 0.65, amp: 1, t0: 0.65, t1: wJ - x.t0 + 0.6 } };
  const s = dw("pushDoor", J, tm, o);
  const jsvg = K.drawLayered(june(), s.pose, { x: aJ.x + s.x * aJ.k, y: aJ.y, k: aJ.k, yaw: s.yaw, on: "floor" });
  x.face(...dB.pts.head, 90); x.face(...dG.pts.head, 90); x.face(...s.pts.head, 90);
  const br = t < 9.80 ? BP.breath(s.pts.mouth, 80, aJ.k, t, { start: -8, strength: 0.4, owner: "june" }) : "";
  return K.frame(v, t, { set, la: 0.5, porch: [dB.svg, dG.svg, fr], inside: [{ svg: jsvg, foot: [aJ.x, aJ.y] }], breath: br });
}


// ------------------------------------------------------------------ helpers for 5 and 6
const hand = (A, st, S, px, at, pose = "hold") => {   // the hand's grip onto a screen point (px), as doorway.mjs does it
  const tgt = [(px[0] - at.x) / at.k + (st.x ?? 0), (at.y - px[1]) / at.k];
  const full = reachTo(A, st, S, () => tgt, { t: 1e3, step: false, lean: 0, pose, reach: 0.97, comfort: 1.2 });
  return { ...st, pose: { ...st.pose, hands: { ...st.pose.hands, [S]: full.pose.hands[S] } } };
};
const cape = (st, at, t) => { const a = BP.ptsOf(sam(), st.pose, at, { hh: 21.5 }); return { a, B: BP.blanket("cape", a, t, { hold: "L", fine: false }) }; };
const samBreath = (a, k, t, o) => BP.breath([a.head[0] + 0.3 * k * Math.sin(a.yaw * Math.PI / 180), a.head[1] + 0.3 * k], a.yaw < 0 ? 188 : -8, k, t, { owner: "sam", ...o });
const eyesBoth = (t, o) => ({ b: BE.eyesTo(t, { who: "boy", ...o }), g: BE.eyesTo(t, { who: "girl", ...o }) });

// ------------------------------------------------------------------ SHOT 5: the black eyes slide to Sam
function draw5(t, x) {
  x.cap(420);
  const T1 = x.cut ?? 12.95, A = t < (Array.isArray(T1) ? T1[0] : T1);
  LB.mood("lamp");
  return A ? draw5A(t, x) : draw5B(t, x);
}
function draw5A(t, x) {
  const u = x.u, e = sm(u / 2.35);
  const v = BW.lerpView({ C: [-70, -40, 128], yaw: 54.5, pitch: 0, F: 1100, cx: 520, cy: 960, cut: ["north", "front"] }, { C: [-70, -40, 128], yaw: 54.5, pitch: 0, F: 1130, cx: 490, cy: 960, cut: ["north", "front"] }, e);
  const aS = K.put(v, "sam", [263, 190], 215, 19), aJ = K.put(v, "june", [31, 126], 180, 0), aB = K.put(v, "boy", [-31, 146], 0, -8, -70), aG = K.put(v, "girl", [-20, 116], 0, -8, -75);
  // the two children: both heads turn together at 11.60
  const E = eyesBoth(t, { t0: x.word("L05", 6), from: 0, to: 1, deg: 7, f: 6, headYaw: 30 });   // at "smallest": a few degrees, together, 6 f, then dead still
  const dB = BE.drawBek("boy", E.b.st, { ...aB, yaw: aB.yaw }), dG = BE.drawBek("girl", E.g.st, { ...aG, yaw: aG.yaw });
  const set = K.set(v, t, { door: { open: BW.OPEN.chain, chain: "on", bolt: 0, jam: 1 }, heads: [hb(dB.pts.head, aB.k), hb(dG.pts.head, aG.k)] });
  const D = set.D, cam = BW.camera(v);
  // June: pushDoor, looks over her shoulder toward Sam at u 1.5
  const J = jAct(), jdir = aJ.yaw >= 0 ? 1 : -1, JA = actor(june(), { dir: jdir });
  const o = { at: { x: aJ.x, y: aJ.y, k: aJ.k }, yaw: aJ.yaw, hands: LH(D.at.leafHands), reach: 0.7, pant: 0.6, expr: "fear", over: 1.5 + 0.6, backYaw: -62, pulse: { period: 0.65, amp: 1, t0: 0.65, t1: 1.5 + 0.6 } };
  const sJ = dw("pushDoor", JA, u + 0.6, o);
  const jsvg = K.drawLayered(june(), sJ.pose, { x: aJ.x + sJ.x * aJ.k, y: aJ.y, k: aJ.k, yaw: sJ.yaw, on: "floor" });
  // Sam: one stair down in the first 1.2 s, one hand on the newel, the other holds the cape shut
  const SA = actor(sam(), { dir: aS.yaw >= 0 ? 1 : -1 }), geo = { rise: 19 / 21.5, run: 26 / 21.5, n: 1, dir: "down" }, clip = stairs(SA, geo, { T: 0.36 });
  const tIn = clip.info.tIn, tc = (tt) => Math.min(clip.dur ?? 9, tt + tIn), x0 = clip.at(tIn).x, x1 = clip.at(clip.dur ?? 9).x;
  const cs = clip.at(tc(u)), Xp = 289 - 26 * (cs.x - x0) / ((x1 - x0) || 1);
  const aS2 = K.put(v, "sam", [Xp, 190], 215, 19 + 0);
  const mk = (tt) => { const st = clip.at(tc(tt)); return { ...st, x: 0 }; };
  const L = live(sam(), (tt) => { const st = mk(tt); return { pose: { ...st.pose, expr: "calm" }, yaw: st.Y, x: 0 }; }, { seed: 5, amount: 0.5 });
  let st = L(u); st = { pose: st.pose, Y: st.yaw ?? st.Y, x: 0 };
  const { B: B0 } = cape(st, { ...aS2, yaw: aS2.yaw }, t);
  const nw = cam.project([245, 162.5, 100]);
  st = hand(SA, st, "L", B0.at.hold, aS2, "hold"); st = hand(SA, st, "R", [nw.x, nw.y], aS2, "hold");
  const { a: aSam, B } = cape(st, { ...aS2, yaw: aS2.yaw }, t);
  const ssvg = B.back + K.drawLayered(sam(), st.pose, { x: aS2.x, y: aS2.y, k: aS2.k, yaw: aS2.yaw }) + B.front;
  x.face(...dB.pts.head, 90); x.face(...dG.pts.head, 90); x.face(...sJ.pts.head, 90); x.face(...aSam.head, 30);
  const br = BP.breath(sJ.pts.mouth, t < 12.7 ? 8 : 172, aJ.k, t, { start: -8, strength: 0.5, owner: "june" }) + samBreath(aSam, aS2.k, t, { start: 15 });
  return K.frame(v, t, { set, la: 0.5, inside: [{ svg: ssvg, foot: [aS2.x, aS2.y] }, { svg: jsvg, foot: [aJ.x, aJ.y] }], breath: br, outsideLast: [dB.svg, dG.svg] });
}
function draw5B(t, x) {
  const u = t - 12.95, e = sm(u / 1.55);
  const v = BW.lerpView({ C: [170, 110, 146], yaw: 32, pitch: -2, F: 2300, cx: 640, cy: 960, cut: [] }, { C: [170, 110, 146], yaw: 32, pitch: -2, F: 2480, cx: 640, cy: 960, cut: [] }, e);
  const aS = K.put(v, "sam", [315, 198], 212, 57);
  const SA = actor(sam(), { dir: aS.yaw >= 0 ? 1 : -1 });
  const w6 = x.word("L05", 6), w9 = x.word("L05", 9);
  const rest = SA.idle(3, [9]).at(0.5);
  const L = live(sam(), () => ({ pose: { ...rest.pose, expr: t < w9 ? "smile" : "calm" }, yaw: rest.Y, x: 0 }), { seed: 5, amount: 0.6 });
  let st0 = L(u); st0 = { pose: st0.pose, Y: st0.yaw ?? st0.Y, x: 0 };
  const { a: a0, B: B0 } = cape(st0, aS, t);
  let st = hand(SA, st0, "L", [a0.head[0] + 0.2 * aS.k, a0.head[1] + 1.05 * aS.k], aS, "hold");   // FIX X-1: the cloth is held shut at the collar, not strapped across the chest
  // the shy wave: free hand 6 f up on "smallest one", then three small swings
  const up = go(t, w6, 6 / 30), sw = Math.sin(Math.max(0, t - w6 - 0.2) * 2 * Math.PI / 0.32) * (t > w6 + 0.2 && t < w6 + 1.16 ? 1 : 0);
  // FIX X-1: the free hand hangs at his side, then lifts to beside his cheek (no strap across the chest) and waves small
  const hd = a0.head, kk = aS.k, hang = [hd[0] - 0.95 * kk, hd[1] + 2.0 * kk], wv = [hd[0] - 0.8 * kk, hd[1] + 0.45 * kk];
  const tgtR = [lerp(hang[0], wv[0], up) - 0.1 * sw * kk, lerp(hang[1], wv[1], up)];
  st = hand(SA, st, "R", tgtR, aS, "open");
  const { a, B } = cape(st, aS, t);
  const ssvg = B.back + K.drawLayered(sam(), st.pose, { x: aS.x, y: aS.y, k: aS.k, yaw: aS.yaw }) + B.front;
  x.face(...a.head, 130);
  const br = samBreath({ ...a, head: [a.head[0] - 0.14 * aS.k, a.head[1]] }, aS.k, t, { start: Math.round(13.2 * 30), count: 1, period: 9999, strength: 0.4 });
  return K.frame(v, t, { la: 1, inside: [{ svg: ssvg, foot: [aS.x, aS.y] }], breath: br });
}

// ------------------------------------------------------------------ SHOT 6: kick, slam, bolt
const openAt = (t) => (t < 14.5 ? 8.8 : t < 14.66 ? lerp(8.8, 3, sm((t - 14.5) / 0.16)) : t < 14.75 ? lerp(3, 0, sm((t - 14.66) / 0.09)) : 0);
function draw6(t, x) {
  x.cap("none");
  const u = x.u, e = sm(u / 1.1);
  const f = (t - 14.75) * 30, q = f >= 0 && f < 5 ? 1 - f / 5 : 0, sh = [10 * q * Math.cos(f * 2.2), 7 * q * Math.sin(f * 2.2)];
  const v0 = { ...DS, C: [40, -36, 122], F: lerp(1500, 1620, e), cx: 330, cy: 930 }, v = { ...v0, cx: v0.cx + sh[0], cy: v0.cy + sh[1] };
  LB.mood("lamp");
  const aJ = K.put(v, "june", [31, 126], 180, 0, 70), aB = K.put(v, "boy", [-31, 146], 0, -8, -36), aG = K.put(v, "girl", [-17, 112], 0, -8, -34);
  const sB = BE.stillPair(t, { who: "boy", yaw: aB.yaw, headYaw: -8, glint: -0.8 }), sG = BE.stillPair(t, { who: "girl", yaw: aG.yaw, headYaw: -8, glint: -0.8 });
  const dB = BE.drawBek("boy", sB.st, { ...aB, yaw: aB.yaw }), dG = BE.drawBek("girl", sG.st, { ...aG, yaw: aG.yaw });
  const dopen = (tt) => ({ open: openAt(tt), chain: "on", bolt: 0, jam: 1, kick: go(tt, 14.6, 0.25) });
  const bolt = go(t, 15.05 - 7 / 30, 7 / 30), kick = go(t, 14.6, 0.25);
  const set = K.set(v, t, { door: { open: openAt(t), chain: "on", bolt, jam: 1, kick, ...(t >= 14.75 ? { slam: t - 14.75 } : {}) }, heads: [hb(dB.pts.head, aB.k), hb(dG.pts.head, aG.k)] });
  rough(set);
  const memo = new Map(), leafHands = (tl) => { const tt = tl + 13.7333, w = Math.round(openAt(tt) * 1e3); if (!memo.has(w)) memo.set(w, LH(BD.door(v, tt, { open: openAt(tt), chain: "on", bolt: 0 }).at.leafHands)); return memo.get(w); };
  const knob = LH([BD.door(v, 15.2, { open: 0, chain: "on", bolt: 1 }).at.boltKnob])[0];
  // her clock: the kick lands 14.60, slam 14.75, bolt hand home at 15.05 (the lib needs 24 f after the slam start, so the clock runs 2.1x between 14.75 and 15.05)
  const T0 = 14.6 - 11 / 30 - 0.5, tm = t <= 14.75 ? t - T0 : t < 15.05 ? 14.75 - T0 + (t - 14.75) * 2.11 : 1.65 + (t - 15.05);
  const o = { at: { x: aJ.x, y: aJ.y, k: aJ.k }, yaw: aJ.yaw, hands: (tl) => leafHands(tl), pant: 0.6, expr: "fear", kicks: [0.5, 99], slam: 14.75 - 5 / 30 - T0, bolt: knob, kickAt: [D0(v)[0], D0(v)[1]] };
  const J = jAct(), s = dw("kickSnow", J, tm, o);
  const sink = go(t, 15.05, 0.25);
  // FIX X-1: once the bolt is home the bolt hand comes down off the wood and the shoulders drop (hand to her hip over 9 f from 15.17)
  const relW = go(t, 15.17, 0.3);
  if (relW > 0) {
    const farS = "L", st1 = { pose: s.pose, Y: s.yaw, x: s.x }, pel = s.pts.pelvis, dn = hand(J, st1, farS, [knob[0] - 0.05 * aJ.k, pel[1] + 0.1 * aJ.k], aJ, "open"), hp = dn.pose.hands[farS], h0 = s.pose.hands[farS], mx = (a, b) => (a && b ? a.map((q, i) => lerp(q, b[i], relW)) : b);
    s.pose = { ...s.pose, hands: { ...s.pose.hands, [farS]: { ...h0, ...hp, at: mx(h0.at, hp.at), elbow: mx(h0.elbow, hp.elbow), pose: relW > 0.5 ? "open" : h0.pose } } };
  }
  const pose = { ...s.pose, head: { ...(s.pose.head ?? {}), nod: (s.pose.head?.nod ?? 0) + 3 * sink } };
  const jsvg = K.drawLayered(june(), pose, { x: aJ.x + s.x * aJ.k, y: aJ.y, k: aJ.k, yaw: s.yaw, on: "floor" });
  x.face(...dB.pts.head, 90); x.face(...dG.pts.head, 90); x.face(...s.pts.head, 90);
  const br = BP.breath(s.pts.mouth, -8, aJ.k, t, { start: -8, owner: "june" }) + BP.breath(s.pts.mouth, -8, aJ.k, t, { start: Math.round(15.2 * 30), count: 1, period: 9999, strength: 1.3, owner: "june" });
  return K.frame(v, t, { set, la: 0.5, porch: [dB.svg, dG.svg], inside: [{ svg: jsvg, foot: [aJ.x, aJ.y] }], breath: br });
}
const D0 = (v) => { const c = BW.camera(v).project([-6, 110, 0]); return [c.x, c.y]; };   // where the toe hits: the floor of the gap

export const shots = [{ shot: 4, draw: draw4 }, { shot: 5, draw: draw5 }, { shot: 6, draw: draw6 }];

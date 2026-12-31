// Black-Eyed Children: slice p1a = shots 1-3 (0.00-8.30 s). Spec: SHOT-SPEC-P1.md. Everything comes from the spec, the kit and timing.json.
import * as K from "../kit.mjs";
import { actor } from "../../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { dw } from "../../../../../tools/svg2d/lib/folklore/stock/doorway.mjs";
const { BW, BP, BE, BD } = K;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (p) => { p = clamp(p); return p * p * (3 - 2 * p); };
const lerp = (a, b, u) => a + (b - a) * u;
const DS = { C: [-2, -36, 122], yaw: 90, pitch: 0, F: 2000, cx: 560, cy: 900, cut: ["north", "front"] };
const J_ = K.june("lamp");
const JA = { 1: actor(J_, { dir: 1 }), "-1": actor(J_, { dir: -1 }) };
const TM = (t) => t + 0.6;                       // June's push clock: shoves at t = .05 + .65 n (pulse period .65, t0 0)
const PER = 0.65;
// the leaf springs back .4 deg at every shove (4 f in, 9 f out), same curve as the stock pulse
const pulse = (tm) => { const u = (tm % PER) / PER, up = 4 / 30 / PER, dn = 9 / 30 / PER, e = (z) => z * z * (3 - 2 * z); return u < up ? e(u / up) : u < up + dn ? 1 - e((u - up) / dn) : 0; };
// FIX X-1: the lib's kick chunks are round dots; redraw them half size as small irregular flakes (local, the lib stays as it is)
const flake = (cx, cy, r, i, fill, stroke) => { const n = 6 + (i % 3), pts = []; for (let j = 0; j < n; j++) { const a = (j / n) * 6.2832 + i * 1.7, q = r * (0.55 + 0.75 * (((Math.sin((i * 7 + j) * 12.9898) * 43758.5453) % 1 + 1) % 1)); pts.push((cx + q * Math.cos(a)).toFixed(1) + " " + (cy + q * 0.8 * Math.sin(a)).toFixed(1)); } return `<path d="M${pts.join("L")}Z" fill="${fill}" stroke="${stroke}" stroke-width="1"/>`; };
const rough = (S) => { let i = 0; S.D.front = S.D.front.replace(/<circle cx="([-\d.]+)" cy="([-\d.]+)" r="([-\d.]+)" fill="([^"]*)" stroke="([^"]*)" stroke-width="1"\/>/g, (m, cx, cy, r, fl, st) => flake(+cx, +cy, 0.5 * +r, i++, fl, st)); return S; };
const openAt = (t) => 8.8 - 0.4 * pulse(TM(t));
const box = (x, y, r) => [x - r, y - r, x + r, y + r];

// June at the door: pushDoor (or kickSnow); `hands` = the leaf points; X reference from the door at 8.8
function june(v, t, tm, A, o, name = "pushDoor", H88, Hnow) {
  const J = JA[A.yaw >= 0 ? 1 : -1];
  const oo = { at: A, yaw: A.yaw, hands: (tl) => (tl === 0 ? H88 : Hnow).map((q) => [q.x, q.y]), pulse: { period: PER, t0: 0 }, reach: 0.5, ...o };
  const s = dw(name, J, tm, oo);
  if (o.mod) o.mod(s.pose, A);
  return { s, svg: K.drawLayered(J_, s.pose, { x: A.x + s.x * A.k, y: A.y, k: A.k, yaw: s.yaw, on: "floor" }) };
}
function kids(v, bAt, gAt, t, bo = {}, go = {}, extra) {
  const grip = BE.pairGrip(bAt, gAt);
  const b = BE.stillPair(t, { who: "boy", grip, ...bo.o }), g = go.fn ? go.fn(grip) : BE.stillPair(t, { who: "girl", grip });
  Object.assign(b.st, bo.st ?? {}); Object.assign(g.st, go.st ?? {});
  return pairZ(b.st, { ...bAt, yaw: b.yaw }, g.st, { ...gAt, yaw: g.yaw });
}
// like BE.drawPair but the nearer one (smaller camera z) is drawn last, not the bigger one
const pairZ = (b, bAt, g, gAt) => { const B = BE.drawBek("boy", b, bAt), G = BE.drawBek("girl", g, gAt), f = bAt.z >= gAt.z ? [B, G] : [G, B];
  return { svg: f[0].back + f[0].body + f[1].back + f[1].body + f[0].front + f[1].front, boy: B, girl: G }; };
const leaves = (v, t, open, door) => {
  const o = { hall: {}, out: { wind: -0.3 }, door: { open, chain: "on", bolt: 0, jam: 1, ...(door ?? {}) } };
  return o;
};

export const shots = [
  { shot: 1, draw: (t, x) => {
      const u = t - x.t0, v = BW.lerpView({ ...DS, C: [40, -36, 122], F: 1750, cx: 245 }, { ...DS, C: [40, -36, 122], F: 1855, cx: 245 }, smooth(u / 2.15));
      x.cap(420);
      const tm = TM(t), open = openAt(t);
      const o = { hall: { max: 0.5 }, out: { wind: -0.3, faces: [box(399, 870, 160), box(928, 877, 150), box(919, 1179, 150)] }, door: { open, chain: "on", bolt: 0, jam: 1 }, heads: [box(399, 870, 160), box(928, 877, 150), box(919, 1179, 150)], la: 0.5 };
      const S = K.set(v, t, o), H88 = BD.door(v, t, { open: 8.8, chain: "on", jam: 1 }).at.leafHands;
      const A = K.put(v, "june", [31, 126], 180, 0, 70), bAt = K.put(v, "boy", [-31, 146], 0, -8, -36), gAt = K.put(v, "girl", [-17, 112], 0, -8, -34);
      const eyeY = u < 0.55 ? 0 : 0.7 * smooth((u - 0.55) / 0.25);
      const jn = june(v, t, tm, A, { pant: 0.6, expr: { state: "fear", look: 0.7, lookY: eyeY } }, "pushDoor", H88, S.D.at.leafHands);
      const lift = (grip) => BE.faceLift(t, { who: "girl", grip, t0: 1 / 30, f: 12, down: 34, up: -4, headYaw: -8 });
      const pair = kids(v, bAt, gAt, t, { st: { headYaw: -8, face: "talk", talk: x.talk("L01", t) } }, { fn: lift });
      x.face(pair.boy.pts.head[0], pair.boy.pts.head[1], 130); x.face(pair.girl.pts.head[0], pair.girl.pts.head[1], 130); x.face(jn.s.pts.head?.[0] ?? 399, jn.s.pts.head?.[1] ?? 870, 150);
      const br = BP.breath(jn.s.pts.mouth, -8, 353, t, { start: -8, period: 88, owner: "june" });
      K.breathCheck();
      return K.frame(v, t, { set: S, porch: pair.svg, inside: [{ svg: jn.svg, foot: [A.x, A.y] }], breath: br, la: 0.5 });
  } },
  { shot: 2, draw: (t, x) => {
      const u = t - x.t0, p = smooth(u / 2.2), v = { C: [68, 8, 122], yaw: 122, pitch: 0, F: lerp(1700, 1850, p), cx: lerp(430, 395, p), cy: 960, cut: ["front", "north"] };
      x.cap(420);
      const tm = TM(t), open = openAt(t);
      const hb = [box(-20, 920, 200), box(774, 940, 170), box(999, 1100, 200)];
      const S = K.set(v, t, { out: { wind: -0.3, faces: hb }, door: { open, chain: "on", bolt: 0, jam: 1 }, heads: hb }), H88 = BD.door(v, t, { open: 8.8, chain: "on", jam: 1 }).at.leafHands;
      const A = K.put(v, "june", [31, 126], 180, 0), bAt = K.put(v, "boy", [-44, 132], 0, -8, -10), gAt = K.put(v, "girl", [-24, 88], 0, -8, -14);
      const back = smooth((t - 3.05) / 0.25), sg = A.yaw >= 0 ? 1 : -1;
      const jn = june(v, t, tm, A, { pant: 0.4, reach: 0.38, expr: { state: "fear", look: 0.3 }, mod: (p) => { p.head = { ...(p.head ?? {}), yaw: (p.head?.yaw ?? 0) + 4 * back * sg }; } }, "pushDoor", H88, S.D.at.leafHands);
      const t0 = x.word("L02", 5), tk = (who) => (grip) => BE.tiltPair(t, { who, grip, t0, deg: 14, dir: -1 });
      const grip = BE.pairGrip(bAt, gAt), b = BE.tiltPair(t, { who: "boy", grip, t0, deg: 14, dir: -1 }), g = BE.tiltPair(t, { who: "girl", grip, t0, deg: 14, dir: -1 });
      const pair = pairZ(b.st, { ...bAt, yaw: b.yaw }, g.st, { ...gAt, yaw: g.yaw });
      const br = BP.breath(jn.s.pts.mouth, 180, 398, t, { start: 78, count: 1, owner: "june" });
      K.breathCheck();
      return K.frame(v, t, { set: S, porch: pair.svg, inside: [{ svg: jn.svg ?? "", foot: [A.x, A.y] }], breath: br, la: 0.5 });
  } },
  { shot: 3, draw: (t, x) => {
      const cuts = x.cut, part = t < cuts[0] ? "A" : t < cuts[1] ? "B" : "C", u = t - x.t0, tm = TM(t);
      let v, hb;
      if (part === "A") { const p = smooth((t - x.t0) / (cuts[0] - x.t0)); v = { ...DS, C: [40, -36, 122], F: lerp(2200, 2266, p), cx: 70, cy: 888 }; const sc = v.F / 1900, q = (a, b, r) => box(70 + (a - 235) * sc, 888 + (b - 880) * sc, r); hb = [q(402, 847, 200), q(976, 855, 190), q(967, 1183, 190)]; x.cap(420); }   // FIX X-1: a clearly closer view than shot 1 (June's head ~380 px, both faces whole)
      else if (part === "B") { const p = smooth((t - cuts[0]) / (cuts[1] - cuts[0])); v = { ...DS, C: [40, -36, 122], F: lerp(2600, 2680, p), cx: -180, cy: 880 }; hb = [box(48, 835, 220), box(834, 846, 230), box(821, 1294, 230)]; x.cap(300); }
      else { v = { C: [50, 8, 74], yaw: 118, pitch: 33, F: 1350, cx: 540, cy: 960, cut: ["north", "front"] }; hb = []; x.cap("none"); }
      const C = part === "C", KX = 40, KY = 126;
      // 3C: the kick contacts 7.68 / 8.02 (marks.kick = kicks + 11 f); door kick 0 -> 1 over 8 f from each contact
      const k1 = 7.68, k2 = 8.02, kr = (c) => smooth((t - c) / (8 / 30));
      let door = { open: 8.8, chain: "on", bolt: 0, jam: 1 };
      if (C) door = { ...door, jam: t >= k2 ? 0.35 : 1, kick: t >= k2 ? kr(k2) : kr(k1) };
      else door.open = openAt(t);
      const S = K.set(v, t, { out: { wind: -0.3, faces: hb }, door, heads: hb }), H88 = BD.door(v, t, { open: 8.8, chain: "on", jam: 1 }).at.leafHands;
      if (C) rough(S);
      const A = K.put(v, "june", C ? [KX, KY] : [31, 126], C ? 200 : 180, 0, C ? null : 70);
      const bAt = K.put(v, "boy", C ? [-26, 140] : [-31, 146], 0, -8, C ? -36 : -36), gAt = K.put(v, "girl", C ? [-24, 106] : [-17, 112], 0, -8, C ? -34 : -34);
      let jn, br = "";
      if (C) { const t0 = k1 - 11 / 30 - 0.5; jn = june(v, t, t - t0, A, { kicks: [0.5, k2 - 11 / 30 - t0], kickAt: [BW.camera(v).project([3, 110, 0]).x, 0], pant: 0.6, expr: { state: "fear" } }, "kickSnow", H88, S.D.at.leafHands); }
      else {
        const wd = x.word("L03", 5), look = part === "A" ? { look: 0.7, lookY: 0.2 } : { look: 0.7 };
        jn = june(v, t, tm, A, { pant: 1, expr: { state: "fear", ...look } }, "pushDoor", H88, S.D.at.leafHands);
        const mouth = jn.s.pts.mouth;
        br = part === "A" ? BP.breath(mouth, -4, A.k * 1.0, t, { start: Math.round(wd * 30), strength: 1.15, hold: 10, count: 1, owner: "june" })
          : BP.breath(mouth, -4, A.k * 1.0, t, { start: Math.round(6.6 * 30), count: 1, owner: "june" });
      }
      const bo = {}, go = {};
      if (part === "B") { const f = (t - 6.55) / (8 / 30), tk = 0.7 * smooth(f); bo.st = { face: "talk", talk: tk }; go.st = { face: "talk", talk: tk }; }
      const pair = kids(v, bAt, gAt, t, bo, go);
      if (!C) { x.face(pair.boy.pts.head[0], pair.boy.pts.head[1], 130); x.face(pair.girl.pts.head[0], pair.girl.pts.head[1], 130); }
      K.breathCheck();
      return K.frame(v, t, { set: S, porch: pair.svg, inside: [{ svg: jn.svg, foot: [A.x, A.y] }], breath: br, la: 0.5 });
  } },
];

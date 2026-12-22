// Black-Eyed Children, slice p1b: shots 4-6 (8.30-15.60 s). Spec: SHOT-SPEC-P1.md; rules: SLICES.md. Own file only.
import * as K from "../kit.mjs";
import { actor } from "../../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { dw, hhOf } from "../../../../../tools/svg2d/lib/folklore/stock/doorway.mjs";
import { reachTo } from "../../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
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
const sig = (o, ks) => JSON.stringify(ks.map((k) => o[k]));

// ------------------------------------------------------------------ SHOT 4: the palm on nothing
function draw4(t, x) {
  x.cap(420);
  const u = x.u, d = 2.3, e = sm(u / d);
  const v = BW.lerpView({ ...DS, C: [34, -36, 112], F: 1500, cx: 130, cy: 1000 }, { ...DS, C: [34, -36, 112], F: 1750, cx: 80, cy: 1020 }, e);
  const aJ = K.put(v, "june", [31, 126], 180, 0, 70), aB = K.put(v, "boy", [-30, 150], 0, -8, -36), aG = K.put(v, "girl", [-44, 112], 0, -8, -52);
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
  const tm = u + 0.6, o = { at: { x: aJ.x, y: aJ.y, k: aJ.k }, yaw: aJ.yaw, hands: D.at.leafHands, pant: 0.6, expr: "fear", pulse: { period: 0.65, amp: 1, t0: 0.65, t1: wJ - x.t0 + 0.6 } };
  const s = dw("pushDoor", J, tm, o);
  const jsvg = K.drawLayered(june(), s.pose, { x: aJ.x + s.x * aJ.k, y: aJ.y, k: aJ.k, yaw: s.yaw, on: "floor" });
  x.face(...dB.pts.head, 90); x.face(...dG.pts.head, 90); x.face(...s.pts.head, 90);
  const br = t < 9.80 ? BP.breath(s.pts.mouth, -8, aJ.k, t, { start: -8, owner: "june" }) : "";
  return K.frame(v, t, { set, la: 0.5, porch: [dB.svg, dG.svg, fr], inside: [{ svg: jsvg, foot: [aJ.x, aJ.y] }], breath: br });
}

export const shots = [{ shot: 4, draw: draw4 }];

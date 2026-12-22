// Lusca slice p1c: shots 8 (A F-OARS, B HIGH) and 10 (A F-PAPA, B F-PAPAOVER). Typed from SHOT-SPEC-P1 + the composers; nothing else.
import * as K from "../../../../tools/svg2d/lib/folklore/cast/lusca.mjs";
import { scene, persons } from "../../../../tools/svg2d/lib/legend-lusca-scene-boat.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { live } from "../../../../tools/svg2d/lib/folklore/stock/life.mjs";
import { rowSeat, stiffSit } from "../../../../tools/svg2d/lib/folklore/stock/boat-moves.mjs";

const P = persons(), Ab = actor(P.boy, { dir: 1 }), Ap = actor(P.papa, { dir: 1 });
let CUR = null;
const sm = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const expr = (st, e) => { st.pose.expr = { ...(typeof st.pose.expr === "object" ? st.pose.expr : { state: st.pose.expr }), ...e }; return st; };

// Papa on the middle thwart, rowing (not wrapped in live: rowSeat carries its own swing)
// o.reach: the hands start that many px off the grips (away from each other) and close on them in 4 f (the oars are drawn from the shot's first frame, at the catch)
// o.rock: rib cage + shoulders rock with the stroke: 10 deg forward at the catch, 12 deg back at the end of the pull, forward again on the recovery; the head follows 2 f later
const strokeS = (ph) => (ph < 0.42 ? sm(ph / 0.42) : 1 - sm((ph - 0.42) / 0.58));
const pitchAt = (t) => { const ph = (((t - 13.1) / (40 / 30)) % 1 + 1) % 1; return 10 - 22 * strokeS(ph); };
const papaRow = (yaw, effort, o = {}) => (u) => {
  const c = CUR, s = c.seat("mid", P.papa), g0 = c.grips(yaw);
  const grips = o.reach ? () => { const d = o.reach * (1 - sm(u / (4 / 30))); return g0().map((q, i, a) => [q[0] + (a[1 - i][0] > q[0] ? -d : d), q[1]]); } : g0;
  const st = rowSeat(Ap, u, { k: s.k, yaw, seat: s.seat, floor: s.floor, T: 40 / 30, effort, row: [13.1 - c.x.t0, Infinity], grips, look: o.look, expr: o.state, blinks: o.blinks ?? [1.2, 4.7] });
  if (o.rock) { st.pose.pitch = pitchAt(c.t); st.pose.head = { ...st.pose.head, nod: -0.9 * pitchAt(c.t - 2 / 30) }; }
  if (o.talk) expr(st, { state: "talk", talk: c.x.talk(o.talk, c.t) });
  return { ...st, seat: "mid" };
};
// the boy from behind on the stern thwart (yaw 180), hands in the lap; live with the stiffSit values
const boyBack = (face, k) => live(P.boy, (u) => {
  const c = CUR, s = face ? c.seatAt(P.boy, [-110, 0, 24], { face, yaw: 180, k }) : c.seat("stern", P.boy);
  return { ...stiffSit(Ab, u, { k: s.k, yaw: 180, seat: s.seat, floor: s.floor, shake: 0.5, hands: "lap", expr: "calm", look: 0 }), seat: "stern" };
}, { seed: 7, amount: 0.15, idle: 0 });

// ---- shot 8
const boy8 = boyBack(null), papa8 = papaRow(25, 1, { look: (u) => 0.1 * Math.sin(1.7 * u), reach: 25 });
function shot8(t, x) {
  const u = t - x.t0;
  if (x.fr === "B") {
    return scene(x, t, { boy: () => ({}), papa: () => ({}), lusca: (c) => { const b = c.bp([-60, 0, 0]); return { back: K.holeShadow(u, { cx: 540, cy: 1000, rx: 380, ry: 380, follow: [b.x, b.y], amt: 0.62 }) }; } });
  }
  const xr = x.row == null ? { ...x, row: 0 } : x;   // 13.0-13.1: the oars already lie at the catch, so the hands have grips to close on
  return scene(xr, t, { boy: (c) => { CUR = c; return boy8(u); }, papa: (c) => { CUR = c; return papa8(u); } });
}

// ---- shot 10: look values per spec: past us; flick to the bow line on "anchor" (20.2), to the planks (22.2), then to the boy (22.6)
const T0 = 18.5;
const look10 = (u) => { const t = T0 + u;
  const flick = sm((t - 20.2) / 0.1) - sm((t - 20.45) / 0.1);
  const planks = sm((t - 22.2) / 0.15) - sm((t - 22.6) / 0.15), boy = sm((t - 22.6) / 0.15);
  return 0.1 * Math.sin(2.3 * u) + 0.55 * flick - 0.7 * planks + 0.8 * boy; };
const papa10 = papaRow(20, 1, { look: look10, talk: "L06", state: "stern", rock: true }), papa10B = papaRow(20, 1, { look: look10, talk: "L06", state: "stern", rock: true });
const boy10 = boyBack([1027, 1212], 348);
function shot10(t, x) {
  const u = t - x.t0;
  if (x.fr === "A") return scene(x, t, { zoom: { s: 1.45, x: 540, y: 860, to: [540, 880] }, boy: null, papa: (c) => { CUR = c; return papa10(u); }, rope: { mode: "slack", to: [1300, 1900] } });
  return scene(x, t, { boy: (c) => { CUR = c; return boy10(u); }, papa: (c) => { CUR = c; return papa10B(u); } });
}

export const shots = [{ shot: 8, draw: shot8 }, { shot: 10, draw: shot10 }];

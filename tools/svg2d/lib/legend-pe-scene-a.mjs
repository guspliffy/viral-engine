// The rake or the broom (Pesta): SCENES A, shots 1-12 (SA, Opus 5.6, 24 Dec 2026). One function per framing (plain state in, whole frame body out) + draw(shot, t, x) = the acting of every shot from SHOT-SPEC, in board seconds.
// ============================== USAGE ==============================
//   import * as A from "./legend-pe-scene-a.mjs";      PE.resetIds(); PE.mood(...) FIRST (the board does it)
//   A.draw("3", t, x)   t = board seconds, x = the kit of CLIP/board.mjs      A.hits(x) -> { name: board seconds } of everything that sounds in 1-12, from the same constants the pictures use
//
//   A.door(st) -> svg   THE DOOR FRAME OF SHOTS 1 AND 33: one framing, one camera. Everything is drawn in the right order inside one PL.cam group; you only choose who does what:
//      house   "A" (default: her in the door, the girl in mustard) | "B" (the loved house: her OUTSIDE behind the wall, the mother inside, children's feet left and right, the girl in blue)
//      t       seconds for idle life (fire, snow, breath): any running clock
//      push    0..1 the way through the camera push (5 % to [450, 1000]).  push: 0 = frame 0's camera exactly.   cam: { amt, at: [x, y] } to change it (don't in 33)
//      turn    u of TL.turnBroom, NOT clamped: (t - stop + TL.TURN) / TL.TURN.  A: Pesta's broom, B: the mother's.  Default -1 (carried, twigs up)
//      her     { ...st of BO.body } or false (nobody).  A: "door" { step, headDx, headDy, clack }, B: "stand3" { close, nod, leave }          herHead { eyeL, eyeR, spots, pitch ... }
//      girl    { ...st of PG.girl("crouchHush") } or false: { look, u (hands on the mouth), shake, blink, expr, tear, head }
//      mum     (B) { ...st of PH.mum("sweepDoor"): lift, sway, look, talk, head } or false      feet { boy: {...}, tot: {...} } or false      broom { ...options of TL.broom }
//      room    { ...st of HO.room } (fire, shake, snow)      dim 0..1 how dark the table over us is (0.6)
//      extra   { behind, between, top } svg strings of your own: right after her, before the table, on top of everything (before R.light)
//   The other framings (same way, all numbers have defaults): teeth, faceIn, valley, fall, book, page, eyeRoll, theft, air, bag, drag  (st)
import * as PE from "./legend-pe-look.mjs";
import * as PL from "./legend-pe-plan.mjs";
import * as HO from "./legend-pe-house.mjs";
import * as WI from "./legend-pe-winter.mjs";
import * as TH from "./legend-pe-things.mjs";
import * as HER from "./folklore/cast/pesta.mjs";
import * as BO from "./folklore/cast/pesta-body.mjs";
import * as TL from "./folklore/cast/pesta-tools.mjs";
import * as PG from "./folklore/cast/pe-girl.mjs";
import * as PH from "./folklore/cast/pe-home.mjs";

const { clamp, lerp } = PE, V = PL.VIEWS;
const ease = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
const inOut = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * u * (u * (6 * u - 15) + 10); };      // slow, tidy: hers
const out3 = (t, a, b) => 1 - (1 - clamp((t - a) / (b - a))) ** 3;
const pulse = (t, at, len = 0.3) => (t < at || t > at + len ? 0 : (1 - (t - at) / len) ** 2);      // sharp start, dies away
const keys = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const u = ease(t, K[i - 1][0], K[i][0]), a = K[i - 1][1], b = K[i][1]; return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], u)) : lerp(a, b, u); } return K[K.length - 1][1]; };
const cam = (push, at, amt, s, d = [0, 0], rot = 0) => `<g transform="${PL.cam(1 + amt * push, at, d, rot)}">${s}</g>`;
const shadow = (x, y, w, a = 0.42) => `<path d="${PE.smoothPath([[x - w, y], [x - w * 0.3, y - w * 0.2], [x + w * 0.7, y - w * 0.14], [x + w * 1.2, y + w * 0.06], [x + w * 0.4, y + w * 0.26], [x - w * 0.6, y + w * 0.2]], true, 0.8)}" fill="${PE.E.vig}" opacity="${a}"/>`;

// ================================================================ 1 and 33: the doorway
// the underside of the table over us: a dark band, darkest at the very top, and the legs in its shade
const tableDark = (a) => { const id = PE.uid("td"), y1 = V.DOOR_A.tableEdge.y1; return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PE.E.vig}" stop-opacity="1"/><stop offset=".62" stop-color="${PE.E.vig}" stop-opacity="${a}"/><stop offset="1" stop-color="${PE.E.vig}" stop-opacity="${a * 0.7}"/></linearGradient><rect x="-60" y="-60" width="1200" height="${y1 + 60}" fill="url(#${id})"/><path d="M-60 ${y1}H1140V${y1 + 34}Q540 ${y1 + 58} -60 ${y1 + 34}Z" fill="${PE.E.vig}" opacity="${a * 0.6}"/>`; };
export function door(st = {}) {
  const t = st.t ?? 0, B = st.house === "B", turn = st.turn ?? -1, R = HO.room(B ? "DOOR_B" : "DOOR_A", { t, ...(st.room ?? {}) }), X = st.extra ?? {}, C = { amt: 0.05, at: [450, 1000], ...(st.cam ?? {}) };
  const her = st.her === false ? null : BO.body(B ? "stand3" : "door", { t, ...(B ? {} : { turn }), ...(st.her ?? {}) }, st.herHead ?? {});
  const g = st.girl === false ? "" : PG.girl("crouchHush", { t, view: B ? "DOOR_B" : "DOOR_A", state: B ? "new" : "home", light: B ? 1 : -1, shake: 2, ...(st.girl ?? {}) }).all, hs = her ? her.floor + her.svg : "";
  let s;
  if (!B) s = R.out + R.back + R.glow + hs + (X.behind ?? "") + (X.between ?? "") + R.mid + tableDark(st.dim ?? 0.6) + g + R.front;
  else {
    const mh = V.DOOR_B.heads.mum, m = st.mum === false ? null : PH.mum("sweepDoor", { t, turn, ...(st.mum ?? {}), head: { x: mh.x - 5, y: mh.y + 40, k: mh.k * 0.92, ...(st.mum?.head ?? {}) } }), b = m ? TL.broom(m.at.broom, { t, ...(st.broom ?? {}) }).svg : "";
    const f = st.feet === false ? "" : PH.boy("danglingFeet", { t, ...(st.feet?.boy ?? {}) }).back + PH.tot("danglingFeet", { t, dx: 62, dy: -70, ...(st.feet?.tot ?? {}) }).back;
    s = R.out + hs + (X.behind ?? "") + R.back + R.glow + (m ? m.back + b + m.hands : "") + f + (X.between ?? "") + R.mid + tableDark((st.dim ?? 0.6) * 0.75) + g + R.front;
  }
  return cam(st.push ?? 0, C.at, C.amt, s + (X.top ?? "") + R.light);
}

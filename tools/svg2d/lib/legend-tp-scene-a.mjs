// Tailypo: THE FILM, part A, shots 1-8 (composer SA, 23 Dec 2026). One function per framing: plain STATE in, whole frame body out (without grade / vignette / grain: the board does those).
// ============================== USAGE ==============================
//   import * as A from "../../../../tools/svg2d/lib/legend-tp-scene-a.mjs";      TP.resetIds(); TP.mood(..) FIRST (the board does it)
//   A.draw(shot, t, x)      the motion of shots 1-8 (t = board seconds, x = the kit of CLIP/board.mjs)
//   A.bed(st) -> svg        THE BED FRAME of shots 1 AND 26, same camera. Every number optional; all things it draws are switches:
//     t (s, idle life: breath, plaits, fire, snow) | shot 1 | 26 (defaults of the cabin: 26 = little fire, door wide open)
//     cam (string of PL.cam; default none = FRAME 0's camera exactly; 26: move it the same way) | dent [x, y]
//     it: null | { look [x, y], jolt px, slide px, head { any number of itHead } }      default: there in shot 1, null in 26
//     dog: null | { act, ...numbers of DG.calico, laid over PL.VIEWS.BED.dogs.calico }      default: growls in shot 1, null in 26
//     door 0..1 (default 1) | fire 0..1 (default of the shot)
//     strip: null | { tipLift 0..1, wag deg, tight 0..1 }      default: null in shot 1, there in 26: the furry strip where the arm lay, from under the turned-back sheet to its tip on the quilt, her hand on it
//     ada: { hug 0..1, pat 0..1, expr, look, head {..}, ... any st of PP.ada("hugArm") }      26: expr "gold", arm = the line of the strip under her hand
//   26 in one line:  A.bed({ shot: 26, t: t - x.t0, cam: PL.cam(1 + 0.05 * x.u, [540, 1100]), strip: { tipLift: k }, ada: { head: { roll: 9 } } })
// ===================================================================
import * as TP from "./legend-tp-look.mjs";
import * as PL from "./legend-tp-plan.mjs";
import * as CB from "./legend-tp-cabin.mjs";
import * as PR from "./legend-tp-props.mjs";
import * as IT from "./folklore/cast/tailypo.mjs";
import * as TB from "./folklore/cast/tailypo-body.mjs";
import * as TT from "./folklore/cast/tailypo-tail.mjs";
import * as PP from "./folklore/cast/tp-people.mjs";
import * as DG from "./folklore/cast/tp-dogs.mjs";
import { embers, castShadow } from "./folklore/finish.mjs";
const V = PL.VIEWS;
const wrap = (cam, s) => (cam ? `<g transform="${cam}">${s}</g>` : s);
const clipTo = (d, s) => { const id = TP.uid("cl"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };

// ---------------------------------------------------------------- 1, 26: THE BED
export function bed(st = {}) {
  const shot = st.shot ?? 1, gold = shot === 26, t = st.t ?? 0;
  const o = { it: gold ? null : {}, dog: gold ? null : {}, strip: gold ? {} : null, ada: {}, dent: [550, 1086], ...st };
  const R = CB.set("BED", { t, shot, dent: o.dent, ...(o.door != null ? { door: o.door } : {}), ...(o.fire != null ? { fire: o.fire } : {}) });
  const dog = o.dog ? DG.calico({ act: "growl", t, ...V.BED.dogs.calico, ...o.dog }).svg : "";
  const i = o.it ? IT.it("behind", { t, jolt: o.it.jolt ?? 0, slide: o.it.slide ?? 0 }, { look: o.it.look ?? [0, 0.9], ...(o.it.head ?? {}) }) : { back: "", front: "", hands: "" };
  const a = PP.ada("hugArm", { t, hug: 0.6, ...(gold ? { expr: "gold", arm: [[770, 1440], [640, 1470]] } : {}), ...o.ada });
  const T = o.strip ? TT.tail({ mode: "strip", pts: V.BED.strip.path, w: V.BED.strip.w, t, ...o.strip }) : null;
  return wrap(o.cam, R.back + R.glow + dog + i.back + R.mid + i.front + a.back + R.front + (T ? clipTo(R.at.foldClip, T.shadow + T.svg) : "") + i.hands + a.front + a.hands + R.vig);
}

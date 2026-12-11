// Kuchisake-onna, board slice p2a = shots 13-15 (SHOT-SPEC-P2 lines 18-72, SHOT-SPEC-P1 rules, 10 Dec 2026). Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, LK.defs(), captions.
// Frame order (street): S.back -> people / creature -> S.mid -> S.front -> S.light -> LK.grade() -> LK.vignette() -> LK.grain(frame).
// 13 A-TWO two-shot (woman bent over the girl, side view); 14 A-TALL F 1300 (she towers, head rolled); 15 A-UNMASK close (confused face).
// The woman is placed by her HEAD CENTRE (KC.atForHead) on the projected head point of the plan (spot she10, h 186 = 7.3 hh): the anchor `she10`
// k is the feet k (a billboard at the feet would be 1461 px/hh), so the head's own k (px per cm of the camera at the head) sizes her.
import * as LK from "../../../../tools/svg2d/lib/legend-kuchi-look.mjs";
import * as KW from "../../../../tools/svg2d/lib/legend-kuchi-world.mjs";
import * as KS from "../../../../tools/svg2d/lib/legend-kuchi-street.mjs";
import * as KP from "../../../../tools/svg2d/lib/legend-kuchi-props.mjs";
import * as KC from "../../../../tools/svg2d/lib/legend-kuchi-creature.mjs";
import { torso } from "../../../../tools/svg2d/lib/kit/skeleton.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

const her = KC.kuchi();
const girlL = preset("girl-school", { owner: "girl", cheek: "left" });
const GSTAND = actor(girlL, { dir: -1 }).stand(2.4);
let LIGHT = null;
const TILT_REF = KC.tilt(her, 1.0, { side: -1, yaw: 0, carry: "low", open: 30 });   // the settled tilt (head on the anchor); shots 14 + 15 plant her body from it

// head centre of a draw (px, k) from the head log; the log of the caller (armcheck) stays intact
function probeHead(fn, owner) {
  const prev = globalThis.__HEADLOG; globalThis.__HEADLOG = [];
  fn(); const h = globalThis.__HEADLOG.find((q) => q.owner === owner); globalThis.__HEADLOG = prev; return h;
}
const frameStart = (x, t, n) => { resetIds(); LK.resetIds(); KP.resetIds(); const th = LK.shotThreat(n, (t - x.t0) / (x.t1 - x.t0)); LK.mood(th); LIGHT ??= KW.light(x.T); return th; };
const frameEnd = (S, t) => S.mid + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30));
// the woman's head centre (7.3 hh up on the plan at she10) in a view: { x, y, k }
const she10Head = (view) => { const q = KW.camera(view).project([5000, -47, 7.3 * 25.5]); return { x: q.x, y: q.y, k: q.s * 25.5 }; };

// ---------------------------------------------------------------- shot 13: two-shot, "average"
function draw13(t, x) {
  const th = frameStart(x, t, 13), view = KW.view("A-TWO");
  const S = KS.street(null, t, { view, shot: 13, threat: th, lights: LIGHT });
  // woman: bend held (u 1), yaw 90, head centre on mask8 (513, 1007 - 0.12 k)
  const kw = S.at.she?.k ?? 138, s = KC.bend(her, 9 + x.u, { dir: 1, u: 1, carry: "low" });
  // FIX-1 Sol 14: the first frames start from the shears withdrawn to her near side, hip height, close in front of her (not behind her back), then 0.3 s out to the held low carry
  const wd = 1 - ease(x.u / 0.3), hnd = s.pose.hands[s.st.shears.hand], rt = torso(s.pose, her.fig.P).root, mix3 = (a, b, w) => a.map((v, i) => v + (b[i] - v) * w);
  if (wd > 0) { hnd.at = mix3(hnd.at, mix3(rt, hnd.at, 0.3), wd); hnd.elbow = mix3(hnd.elbow, mix3(rt, hnd.elbow, 0.55), wd); }
  const st = { ...s.st, face: 3, mask: 1, shears: { ...s.st.shears, open: 55, dir: s.st.shears.dir + (90 - s.st.shears.dir) * wd } };
  const at = KC.atForHead(her, s.pose, { k: kw, yaw: s.yaw, on: "floor" }, [513, 1007 - 0.12 * kw]);
  // girl: stand idle, profile facing screen left, looks up (nod -8, iris up); mouth from L09
  const G = S.at.girl8, gp = play(t, GSTAND), tk = x.talk("L09", t);
  const pose = { ...gp.pose, head: { ...(gp.pose.head ?? {}), nod: -8 }, expr: tk > 0.03 ? { state: "talk", talk: tk, up: 1 } : { state: "fear", up: 1 } };
  const gat = { x: G.x, y: G.y, k: G.k, yaw: -90, on: "floor" };
  const gh = probeHead(() => drawLayered(girlL, pose, gat), "girl");
  const bag = gh ? KP.prop("candyBag", gh.head[0] - 0.275 * G.k, gh.head[1] + 1.05 * G.k, G.k / 25.5, { state: "strap", n: 9 }, t) : "";
  let svg = S.back;
  svg += drawLayered(girlL, pose, gat) + bag;
  svg += KC.draw(her, s.pose, at, st);
  const wh = KC.last.head;
  x.face(wh[0], wh[1], 0.4 * kw); if (gh) x.face(gh.head[0], gh.head[1], 0.4 * G.k);
  return svg + frameEnd(S, t);
}

// ---------------------------------------------------------------- shot 14: the freeze, head rolled
function draw14(t, x) {
  const th = frameStart(x, t, 14), view = KW.view("A-TALL", { F: 1300 });
  const S = KS.street(null, t, { view, shot: 14, threat: th, lights: LIGHT });
  const s = KC.tilt(her, t - 28.16, { side: -1, yaw: 0, carry: "low", open: 30 }), st = { ...s.st, face: 3, mask: 1 };
  const h = she10Head(view), at = KC.atForHead(her, TILT_REF.pose, { k: h.k, yaw: s.yaw, on: "floor" }, [h.x, h.y]);   // body planted from the settled pose: the head rolls onto the anchor (placing per frame would slide the body)
  const svg = S.back + KC.draw(her, s.pose, at, st);
  const wh = KC.last.head; x.face(wh[0], wh[1], 0.4 * h.k);
  return svg + frameEnd(S, t);
}

// ---------------------------------------------------------------- shot 15: "Average...?"
function draw15(t, x) {
  const th = frameStart(x, t, 15), view = KW.view("A-UNMASK", { F: 2800, cy: 1075 });
  const S = KS.street(null, t, { view, shot: 15, threat: th, lights: LIGHT });
  const s = KC.tilt(her, t - 28.16, { side: -1, yaw: 0, carry: "low", open: 30 });
  // "Average...?": the slit closed -> two distinct mouth shapes over the word (jaw 0.3 x the voice envelope, its two syllable peaks) -> closed
  const tk = (u) => x.talk("L11", t + u), near = Math.max(tk(-0.1), tk(-0.05), tk(0), tk(0.05), tk(0.1));
  const st = { ...s.st, face: 5, mask: 1, jaw: 0.3 * tk(0), conf: clamp(1.6 * near), look: 0.3 * ease((t - 31.0) / 0.15) };
  const h = she10Head(view), at = KC.atForHead(her, TILT_REF.pose, { k: h.k, yaw: s.yaw, on: "floor" }, [h.x, h.y]);   // body planted from the settled pose: the head rolls onto the anchor (placing per frame would slide the body)
  const svg = S.back + KC.draw(her, s.pose, at, st);
  const wh = KC.last.head; x.face(wh[0], wh[1], 0.4 * h.k);
  return svg + frameEnd(S, t);
}

export const shots = [{ shot: 13, draw: draw13 }, { shot: 14, draw: draw14 }, { shot: 15, draw: draw15 }];

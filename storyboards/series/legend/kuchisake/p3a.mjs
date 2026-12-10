// Kuchisake-onna, board slice p3a = shots 25-27 (SHOT-SPEC-P3 lines 20-75, SHOT-SPEC-P1 rules, SLICES "Director answers" 4; 10 Dec 2026).
// Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, LK.defs(), captions.
// 25 H-OUT lane: the girl runs to the lit door, it opens, grandma in the doorway, she runs in (KB.lane o.homeDoor).
// 26 H-DOOR inside: the slam on "Eight" (KH o.slam), grandma drops the bar.   27 H-WIDE: the calm beat, a hand on her shoulder.
// Frame order: lane = S.back -> people -> S.mid -> S.glass -> S.front -> S.light -> grade; home = S.back -> S.paper -> people -> S.mid -> S.front -> S.light -> grade.
import * as LK from "../../../../tools/svg2d/lib/legend-kuchi-look.mjs";
import * as KW from "../../../../tools/svg2d/lib/legend-kuchi-world.mjs";
import * as KB from "../../../../tools/svg2d/lib/legend-kuchi-box.mjs";
import * as KH from "../../../../tools/svg2d/lib/legend-kuchi-home.mjs";
import * as KP from "../../../../tools/svg2d/lib/legend-kuchi-props.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;

const girlL = preset("girl-school", { owner: "girl", cheek: "left" });
const gran = preset("granny-kappogi", { owner: "gran" });
const GA = actor(girlL, { dir: 1 }), GA_RUN = GA.run(4), GA_STAND = GA.stand(2.4), GA_REACH = GA.reach(2.6);
const NA_R = actor(gran, { dir: 1 }), NA_L = actor(gran, { dir: -1 });
const NR_STAND = NA_R.stand(2.4), NR_REACH = NA_R.reach(2.6), NL_STAND = NA_L.stand(2.4), NL_REACH = NA_L.reach(2.6), NL_REACH27 = NA_L.reach(3.2);   // 27: reach 3.2 s (2.6 lets the hand sink from 68.25; the spec wants it held to the cut)
let LIGHT = null;

const frameStart = (x, t, n) => { resetIds(); LK.resetIds(); KP.resetIds(); const th = LK.shotThreat(n, (t - x.t0) / (x.t1 - x.t0)); LK.mood(th); LIGHT ??= KW.light(x.T); return th; };
const frameEnd = (S, t) => (S.mid ?? "") + (S.glass ?? "") + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30));
// a plan point -> { x, y, k } through the set's camera
const at3 = (S, X, Y, H = 0) => { const q = S.cam.project([X, Y, H]); return { x: q.x, y: q.y, k: 25.5 * q.s, s: q.s }; };
// draw a person and probe the hand log (wrist px etc.) without disturbing the caller's logs
function drawProbe(person, pose, at) {
  const prev = globalThis.__HANDLOG; globalThis.__HANDLOG = [];
  const prevH = globalThis.__HEADLOG; globalThis.__HEADLOG = [];
  const svg = drawLayered(person, pose, at);
  const hands = globalThis.__HANDLOG, heads = globalThis.__HEADLOG;
  globalThis.__HANDLOG = prev; globalThis.__HEADLOG = prevH;
  if (prev) for (const h of hands) prev.push(h);
  if (prevH) for (const h of heads) prevH.push(h);
  return { svg, hands, head: heads.find((q) => q.owner === person.owner) };
}
export const probe = { last: null };

// ---------------------------------------------------------------- shot 25: the lit door, "Inside! Quick!"
const T25 = { run: 62.5, open: 63.55, openDur: 0.35, stop: 63.9, reach: 64.12, inEnd: 64.85 };
function draw25(t, x) {
  const th = frameStart(x, t, 25);
  const hd = ease((t - T25.open) / T25.openDur);
  const S = KB.lane(null, t, { view: "H-OUT", threat: th, light: LIGHT, homeDoor: hd });
  let svg = S.back;
  const items = [];
  // girl: jogs from the dark lane through the opening; back to camera; gone behind the leaf by 64.85
  if (t >= T25.run && t < T25.inEnd + 0.001) {
    const gy = 4205 + 125 * (t - T25.run);
    const gx = t < 64.2 ? lerp(7600, 7620, ease((t - 63.2) / 1.0)) : lerp(7620, 7560, ease((t - 64.2) / 0.65));
    const a = at3(S, gx, gy), tc = t - T25.run, gp = play(tc, GA_RUN);
    const inside = gy > 4400;
    let g = drawLayered(girlL, gp.pose, { x: a.x, y: a.y, k: a.k, yaw: 180, on: "floor" });
    if (inside && hd > 0.5) {   // past the sill: only the part inside the opening shows (the leaf edge at x 7600 hides her as she turns away)
      const q = [[7600, 4400, 0], [7690, 4400, 0], [7690, 4400, 178], [7600, 4400, 178]].map((p) => S.cam.project(p));
      const id = LK.uid("op");
      g = `<clipPath id="${id}"><path d="M${q.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join("L")}Z"/></clipPath><g clip-path="url(#${id})">${g}</g>`;
    }
    items.push({ y: gy, svg: g });
  }
  // grandmother: in the doorway from 63.55, reaches toward the girl on "Quick."
  if (t >= T25.open) {
    const a = at3(S, 7668, 4440);   // 23 cm east of the opening centre 7645 so the girl passes on her west side
    const tk = x.talk("L19", t);
    const tc = t - T25.reach, gp = tc >= 0 ? play(tc, NR_REACH) : play(t - T25.open, NR_STAND);
    const pose = { ...gp.pose, expr: tk > 0.03 ? { state: "talk", talk: tk } : gp.pose.expr };
    const r = drawProbe(gran, pose, { x: a.x, y: a.y, k: a.k, yaw: 0, on: "floor" });
    items.push({ y: 4440, svg: r.svg });
    if (r.head) x.face(r.head.head[0], r.head.head[1], 0.4 * a.k);
  }
  items.sort((p, q) => q.y - p.y);   // far first
  for (const it of items) svg += it.svg;
  return svg + frameEnd(S, t);
}

// ---------------------------------------------------------------- shot 26: inside, the slam, the bar
function draw26(t, x) {
  const th = frameStart(x, t, 26);
  const bar = ease((t - 65.40) / 0.50);
  const S = KH.home(null, t, { view: "H-DOOR", threat: th, pendant: 1, bar, slam: t - 65.05 });
  let svg = S.back + S.paper;
  // girl: back to camera, facing the door, panting
  const ga = S.at.girl, gp = play(t, GA_STAND);
  const gpose = { ...gp.pose, breath: 1, breathAmp: 0.06, expr: "fear" };
  svg += drawLayered(girlL, gpose, { x: ga.x, y: ga.y, k: ga.khh, yaw: 180, on: "floor" });
  // grandmother at the genkan (7690,4520), 3/4 to screen left, hand to the bar
  const na = at3(S, 7690, 4520), tc = t - 65.20;
  na.x -= 7.5; na.y += 0.5;   // contact nudge (px, measured): the reach wrist lands on the bar's right hands point (595, 1026) <= 1 px
  const np = tc >= 0 ? play(tc, NL_REACH) : play(t, NL_STAND);
  const r = drawProbe(gran, np.pose, { x: na.x, y: na.y, k: na.k, yaw: -35, on: "floor" });
  probe.last = { hands: r.hands, bar: S.at.bar, na };
  svg += r.svg;
  return svg + S.mid + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30));
}

// ---------------------------------------------------------------- shot 27: the calm beat
function draw27(t, x) {
  const th = frameStart(x, t, 27);
  const S = KH.home(null, t, { view: "H-WIDE", threat: th, pendant: 1, bar: 1 });
  let svg = S.back + S.paper;
  const ga = S.at.girl, tcg = t - 66.55;
  const gp = play(tcg, GA_STAND), bz = lerp(1.5, 1, ease((t - 66.55) / 1.45));
  const nod = 8 * ease((t - 66.9) / 0.3);
  const gpose = { ...gp.pose, breath: 1, breathAmp: 0.05 * bz, head: { ...(gp.pose.head ?? {}), nod }, expr: "calm" };
  svg += drawLayered(girlL, gpose, { x: ga.x, y: ga.y, k: ga.khh, on: "floor" });
  const na = at3(S, 7690, 4520), np = play(t - 66.60, NL_REACH27);
  na.x -= 16.3; na.y += 12.0;   // contact nudge (px, measured held 67.8-68.7): the reach wrist lands on the girl's near (screen-right) shoulder joint
  const r = drawProbe(gran, np.pose, { x: na.x, y: na.y, k: na.k, on: "floor" });
  probe.last = { hands: r.hands, girl: ga, na };
  svg += r.svg;
  return svg + S.mid + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30));
}

export const shots = [{ shot: 25, draw: draw25 }, { shot: 26, draw: draw26 }, { shot: 27, draw: draw27 }];

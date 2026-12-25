// "Who is crying?" (The Unquiet Grave, redo, 25 Dec 2026): ALL 24 PICTURES. Opus 5.6. Story = videos/folklore-legend/unquiet-grave-redo/STORY.md v5.
// ============================== USAGE ==============================
//   import * as SC from "./legend-ugr-scenes.mjs";      the board does UG.resetIds() + UG.mood() first
//   SC.draw(shot, t, x) -> svg body (the board adds grade, vignette, grain, captions).   x = the board's kit: { s, d, t0, u, framing, f0, f1, talk(id, t), word(id, n), voEnd(id), at(id) }
//   One frame function per place (over, big, face ...) takes a plain state object; the S table below says how each shot moves it. Times: seconds since the shot's start or words of the line.
//   STATE: Rose stage 2 in the bedroom (1-11), stage 3 from the kitchen on (13-24). Tom's eyes are dry in every shot. Nell never looks at him before 23.
// Pure functions of t. No random, no clock.
// ===================================================================
import * as UG from "./legend-ug-look.mjs";
import * as UP from "./legend-ug-plan.mjs";
import * as UH from "./legend-ug-home.mjs";
import * as PR from "./legend-ug-props.mjs";
import { yard } from "./legend-ug-yard.mjs";
import * as K from "./legend-ugr-kit.mjs";
import * as RC from "./folklore/cast/rose-clay.mjs";
import * as CU from "./folklore/cast/ug-closeups.mjs";
import { handAt } from "./folklore/cast/ug-hands.mjs";
import { roseHead } from "./folklore/cast/rose-head.mjs";
import { tomHead, nellHead } from "./folklore/cast/ug-heads.mjs";
import { HIDE } from "./legend-ugr-hide.mjs";      // the longer film: under the table, the night with the onion (it uses the exported people functions of this file)
const { M, E, clamp, lerp, hash, mix } = UG, { tom, nell, rose, lit, all, prop, cam, r1, ease, lin, seg, go, tk, ex, slow, blinkAt, curve } = K;
export const MOON = { dir: 1, sh: 16, col: E.moonRim, rim: 0.7, amt: 0.3 };
export const flip = (s) => `<g transform="translate(1080 0) scale(-1 1)">${s}</g>`;
export const dark = (a, c = "#0b0820") => (a > 0.005 ? `<rect x="-200" y="-200" width="1480" height="2320" fill="${c}" opacity="${r1(a * 100) / 100}"/>` : "");

// ============================================================ THE BED, from the side of the pillows: 1, 4, 5, 9A, 11, 12, 22
function over(q, t) {
  const c = q.candle ?? 1; if (c < 1) UH.dimPeople((1 - c) * (q.dawn ? 0.45 : 1)); UH.setDawn(q.dawn ?? 0); const H = UH.home("BEDSIDE", t, { candle: c, wind: 1, knees: q.knees ?? 1 }); UH.setDawn(0);
  const T = q.T ? tom("bedSit", { x: 285, y: 1010, k: 450, yaw: 26, roll: -20, pitch: -8, ...q.T }, { t, clap: 0, breath: 1.4, ...q.tb }, q.th) : null;
  const R = q.R ? rose(q.R.pose ?? "bedReach", { x: 590, y: 690, k: 450, ...q.R }, { t, stage: 2, rim: null, handHole: q.stage === 3 ? 1 : 0, ...q.rb, ...(q.onMouth ? { far: { mouth: [T.head.mouth[0] + (q.onMouth[0] ?? 0), T.head.mouth[1] + (q.onMouth[1] ?? 0)], ang: q.handAng } } : {}) }, q.rh) : null;
  const up = q.lift ?? 0, box = { box: [-120, 100, 1320, 1900] };
  const N = q.N ? q.N(T, R) : null;
  return cam(q.cam, H.back + (R ? lit(R.under, { ...MOON, ...box }) : "") + (q.behind ?? "") + (T ? lit(T.under, { ...MOON, ...box, sh: 18 }) : "") + (N?.under ?? "") + (q.light ? q.light(T, R) : "") + (q.handsOver ? "" : R ? lit(R.handsUnder + R.hands, { ...MOON, ...box, sh: 10, rim: 0.5 }) : "") +
    `<g transform="translate(0 ${up})">${H.mid}</g>` + (T && !q.noHand ? T.handsUnder + T.hands : "") + (N?.over ?? "") + (q.handsOver && R ? lit(R.handsUnder + R.hands, { ...MOON, ...box, sh: 10, rim: 0.5 }) : "") + (q.front ? q.front(T, R) : "") + K.bedStool(t, { candle: c, lean: q.lean, smoke: q.smoke, glint: q.glint, empty: q.dawn }) + H.over + (q.dawn ? dawnLight(q.dawn) : ""));
}
// grey morning: pale air and one shaft of light from the window (upper right)
export const dawnLight = (u) => { const id = UG.uid("dw"); return `<linearGradient id="${id}" x1="1080" y1="100" x2="240" y2="1500" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#f3e4d8" stop-opacity="${r1(5.5 * u) / 10}"/><stop offset="1" stop-color="#dfe6f2" stop-opacity="0"/></linearGradient><rect x="-200" y="-200" width="1480" height="2320" fill="#b4c0d4" opacity="${r1(16 * u) / 100}"/>${[0, 70, 140].map((q) => `<path d="M${820 + q} -200H1280V${700 - q}L${620 - q} 1900H${-60 + q}Z" fill="url(#${id})" opacity=".36"/>`).join("")}`; };
// a fresh hole in her clay at the drip: opens in 8 f with a thread of steam. p in hh from the head
const fresh = (u, p, r, k) => u <= 0 ? "" : RC.hole(p[0], p[1], r * k, { k, u, seed: 6, squash: 0.9 }) + (u > 0.3 ? "" : "");

const S = {
  // 1 ------------------------------------------------ her hand is already closing
  1(t, x) { const s = x.s, w = clamp(0.62 + s / 0.55), wake = lin(s, 0.42, 0.52);
    return over({ T: {}, R: { x: lerp(596, 560, seg(s, 0, 2.4)), y: lerp(700, 722, seg(s, 0, 2.4)) }, rb: { hand: 1, lit: 0 }, onMouth: [lerp(150, 0, ease(w)), lerp(110, 0, ease(w))], th: { expr: wake <= 0 ? "sleep" : { from: "sleep", to: { name: "fright", mo: 0 }, u: wake }, look: [0.7, -0.6], dr: -5 * go(s, 0.45, 0.7), dp: 0 }, rh: { yaw: -38, roll: lerp(-24, -31, seg(s, 0, 2.2)), pitch: 14, expr: "tender", look: [-0.75, 0.7], talk: x.talk("L01", t), hair: { len: 1.7 } }, tb: { sh: 0.5 * wake }, cam: [lerp(1.12, 1.24, seg(s, 0, x.d)), [430, 900], 20, 40] }, t); },
  // 4 ------------------------------------------------ the rule seen happening: a tear falls on a grave, soaks down to the sleeper (A), the grass opens and she wakes (B)
  4(t, x) { const s = x.s; if (x.framing === "B") return wakes(t - x.f0, 0, (x.word("L03", 6) ?? x.f0 + 0.6) - x.f0 - 0.12, x.f1 - x.f0, t); return buried(s, (x.word("L03", 4) ?? x.t0 + 0.75) - x.t0, x.f1 - x.f0, t); },
  // 5 ------------------------------------------------ the sob behind the wall: her head snaps round, his hand goes to his chest
  5(t, x) { const s = x.s, nr = seg(s, 0.15, 1.15), sob = x.sob - x.t0, wk = (x.word("L04", 6) ?? x.t0 + 1.2) - x.t0, sn = lin(s, sob + 0.12, sob + 0.22), ch = seg(s, sob + 0.1, sob + 0.42), hh = lin(s, sob, sob + 8 / 30);
    return over({ T: { roll: -8, pitch: -4, y: 900 }, noHand: true, R: { pose: "bedTurn", x: 640, y: 690, k: 450 }, rb: { u: 1, dx: lerp(lerp(40, -45, nr), 30, sn), dy: lerp(lerp(-150, 5, nr), -110, sn) }, rh: { yaw: lerp(lerp(-32, -52, nr), 62, sn), roll: lerp(lerp(-10, -26, nr), 13, sn), pitch: 6, expr: sn > 0.5 ? "listen" : "serious", look: [lerp(-0.7, 0.9, sn), 0.1], hair: { len: 2.2 } },
      tb: { near: { hide: true }, far: { hide: true } }, th: { expr: ex(s, [[0, "blank"], [sob + 0.06, { name: "fright", mo: 0.018 }, 0.1]]), look: [tk(s, [[wk - 0.15, 0.7], [wk + 0.05, -0.9], [sob + 0.2, -0.9], [sob + 0.32, 1]]), tk(s, [[wk - 0.15, -0.4], [wk + 0.05, 0.3], [sob + 0.25, 0]])], dy: 14 * seg(s, sob + 0.1, sob + 0.4) },
      light: () => { const g = [lerp(330, 352, ch), lerp(1600, 1166, ch) + 7 * Math.sin(s * 34) * (ch > 0.95 ? Math.exp(-4 * (s - sob - 0.42)) : 0)], Hd = handAt("tom", "rest", { by: "palm", grip: g, ang: -152, side: -1, k: 450, fdir: -132, owner: "tom" }), sv = CU.sleeve({ from: [600, 1560], via: [560, 1360], to: Hd.at.wrist, k: 450, who: "tom" }).svg; return ch > 0.02 ? sv + Hd.under + Hd.over : ""; }, front: (T, R) => { const b = R.body.neck, p = [b[0] - 40, b[1] + 150]; return (s > sob - 0.36 && s < sob ? RC.tear({ from: [p[0], p[1] - 900], to: p, u: lin(s, sob - 0.36, sob), k: 450, size: 62, t }) : "") + fresh(hh, p, 0.07, 450) + (hh >= 1 ? RC.steam(p, { u: clamp((s - sob - 0.27) / 1), k: 450, seed: 3 }) : ""); }, cam: [lerp(1.12, 1.27, seg(s, 0, x.d)), [480, 900], 0, 60] }, t); },
  // 11 ----------------------------------------------- she strokes his dry eye and smiles
  11(t, x) { const s = x.s, rb = 26 * Math.sin(s * 3.4), sm = seg(s, 0.1, 0.7);
    return over({ T: { roll: -6, pitch: 0, y: 1000, x: 300 }, R: { x: 640, y: 730 }, rb: { hand: 1 }, onMouth: [-60 + rb * 0.4, 30 + rb * 0.3], handAng: -128 + rb * 0.12, th: { expr: { name: "blank", red: 0.9, open: 1.05 }, look: [0.8, -0.35], blink: 0, redEyes: 1 }, rh: { yaw: -40, roll: -18 + 5 * sm, pitch: 8, expr: { from: "sad", to: "lieSmile", u: sm }, look: [-0.85, 0.4], talk: x.talk("L10", t), hair: { len: 1.7 } }, cam: [lerp(1.2, 1.32, seg(s, 0, x.d)), [450, 880], 20, 50] }, t); },
  // 2 ------------------------------------------------ eyes wide and quite dry
  2(t, x) { const s = x.s, dn = go(s, -0.1, 0.42, 0.04); return lips({ away: [lerp(0, 24, dn), lerp(20, 330, dn)], lift: [0.25 * dn, 0.2 * dn, 0.1 * dn, 0], th: { expr: ex(s, [[0, { name: "hush", wet: 0 }], [0.2, { name: "worried", wet: 0, open: 1.12 }]], 0.25), look: [0.75, -0.25], talk: x.talk("L02", t), blink: s > 0.75 && s < 1 ? 0.9 * Math.sin(Math.PI * lin(s, 0.75, 0.95)) : 0 }, cam: [lerp(1, 1.06, x.u), [420, 940]] }, t); },
  // 3 ------------------------------------------------ a hole sinks into her cheek
  3(t, x) { const s = x.s, L = 0.36, u = lin(s, L, L + 8 / 30), hurt = seg(s, L + 0.02, L + 0.16) * (1 - seg(s, L + 0.5, L + 0.75)), up = seg(s, L + 0.42, L + 0.62);
    return faceR({ stage: 2, a: { x: 500, y: 960, k: 940 }, rh: { yaw: -8, roll: tk(s, [[L, -6], [L + 0.16, 4], [L + 0.8, -3]]), pitch: lerp(4, -4, up), cheek: u, expr: s < L ? "calm" : { from: "betrayed", to: "sad", u: hurt }, look: [lerp(-0.2, 0.35, up), lerp(0.3, -1, up)], hurt: 0.65 * hurt }, drop: lin(s, -0.06, L), steam: u, st: s - L - 0.1, hit: s - L, cam: [lerp(1.0, 1.1, x.u), [640, 1080]] }, t); },
  // 6 ------------------------------------------------ her mouth at his ear
  6(t, x) { const s = x.s; return ear({ near: seg(s, -0.2, 0.7), talk: x.talk("L05", t), look: tk(s, [[0, 0.1], [0.35, 1]]), cam: [lerp(1.12, 1.25, x.u), [640, 960]] }, t); },
  // 7 ------------------------------------------------ the moth: one kiss kills
  7(t, x) { const s = x.s; if (x.framing === "A") {
      const land = (x.word("L06", 4) ?? x.t0 + 1.1) - x.t0 - 0.1, fl = lin(s, 0, land), p = s < land ? [lerp(60, 560, fl) + 90 * Math.sin(fl * 9) * (1 - fl), lerp(1700, 1010, ease(fl)) + 70 * Math.cos(fl * 13) * (1 - fl)] : [560, 1010], fold = seg(s, land + 0.12, land + 0.5);
      const drop = lin(s, land + 0.62, x.f1 - x.t0 + 0.06); return mouthBig({ talk: x.talk("L06", t), moth: { x: p[0] + 30 * drop, y: p[1] + 1150 * drop * drop, w: 620, open: s < land ? 0.35 + 0.65 * Math.abs(Math.sin(t * 24)) : lerp(1, 0.12, fold), ang: s < land ? 40 - 40 * fl + 14 * Math.sin(t * 11) : 8 * fold + 120 * drop, dead: fold }, cam: [lerp(1, 1.07, x.u), [560, 1000]] }, t); }
    const q = t - x.f0, l = lin(q, 0, 0.16); return mothHand({ y: lerp(-420, 0, l * l), b: q > 0.16 ? Math.exp(-9 * (q - 0.16)) * Math.sin((q - 0.16) * 34) : 0, ash: seg(q, 0.22, 0.5), crumb: lin(q, 0.5, x.f1 - x.f0 + 0.22), cam: [lerp(1.0, 1.08, seg(q, 0.1, x.f1 - x.f0)), [540, 1000]] }, t); },
  // 8 ------------------------------------------------ at the door, far too tall
  8(t, x) { const s = x.s; return doorR({ reach: go(s, -0.1, 0.5, 0.03), look: seg(s, 0.4, 0.6), slip: 0.35 * seg(s, 0.5, x.d), cam: [lerp(1.0, 1.08, x.u), [560, 760]] }, t); },
  // 9 ------------------------------------------------ "It was me!" "Then cry."
  9(t, x) { const s = x.s; if (x.framing === "A") { const tg = seg(s, 0, 0.2); return sleeveHold({ tug: tg, back: seg(s, 0.55, 0.8), talk: x.talk("L07", t), cam: [lerp(1.05, 1.12, lin(s, 0, x.f1 - x.t0)), [430, 860]] }, t); }
    const q = t - x.f0; return waitMouth({ u: go(q, -0.05, 0.55, 0.03), talk: x.talk("L08", t), open: seg(q, 0.8, 1.2), q, cam: [lerp(1.0, 1.12, seg(q, 0.4, x.f1 - x.f0)), [480, 1030]] }, t); },
  // 10 ----------------------------------------------- the onion
  10(t, x) { if (x.framing === "A") { const c = (x.cut ?? x.f1) - x.f0, q = t - x.f0; return onionCut({ chop: tk(q, [[0, 0.04], [c - 0.2, 0.28], [c, 0.45], [c + 0.42, 0.95]]), spray: lin(q, c, c + 0.62), hit: q - c, cam: [lerp(1.12, 1.24, x.u), [470, 1090]] }, t); }
    const q = t - x.f0; return dryEye({ press: go(q, -0.1, 0.25, 0.04), q, talk: x.talk("L10", t), cam: [lerp(1.0, 1.08, lin(q, 0, x.f1 - x.f0)), [430, 900]] }, t); },
  // 12 ----------------------------------------------- out goes the candle; she is gone; the door is open
  12(t, x) { const s = x.s; if (x.framing === "A") return over({ T: { roll: 0, pitch: 0, y: 960 }, candle: 1 - lin(s, 0.32, 0.4), lean: tk(s, [[0, 0], [0.2, -0.9], [0.32, -1]]), smoke: lin(s, 0.4, 0.8), th: { expr: { name: "fright", mo: 0.012 }, look: [tk(s, [[0.1, 0.7], [0.3, 1]]), 0], dy: 26 * seg(s, 0.05, 0.35) }, front: () => dark(0.6 * lin(s, 0.36, 0.42)), cam: [1.1, [480, 900], 0, 40] }, t);
    const q = t - x.f0; return openDoor({ a: go(q, -0.25, 0.8, 0.02), who: 0, cold: 1, walk: lin(q, 0, x.f1 - x.f0), hair: lin(q, 0, 1.1), cam: [lerp(1.12, 1.24, lin(q, 0, x.f1 - x.f0)), [560, 1240]] }, t); },
  // 13 ----------------------------------------------- the kitchen: her lips on their way to Nell's cheek
  13(t, x) { const s = x.s; return kitchen({ v: 0.25 + 0.62 * ease(lin(s, 0.1, x.d + 0.35)), sobs: 1, cam: [lerp(1.0, 1.13, seg(s, 0, x.d)), [500, 1010]] }, t); },
  // 14 ----------------------------------------------- his hand between lips and cheek
  14(t, x) { const s = x.s; return between({ u: go(s, 0.0, 0.26, 0.05), talk: x.talk("L11", t), cam: [lerp(1.06, 1.16, seg(s, 0, x.d)), [560, 960], s < 0.5 ? 10 * Math.sin(s * 50) * Math.exp(-9 * s) : 0, 0] }, t); },
  // 15 ----------------------------------------------- "I'm not crying for Rose."
  15(t, x) { const s = x.s; return nellBig({ talk: x.talk("L12", t), fill: 1, tear: lin(s, x.d - 0.95, x.d + 0.05), look: [0, 1], pitch: 20, expr: "crying", cam: [lerp(1.0, 1.09, x.u), [540, 1000]] }, t); },
  // 16 ----------------------------------------------- one tear, two holes
  16(t, x) { const s = x.s; return twoHoles({ fall: lin(s, -0.04, 0.26), u: lin(s, 0.26, 0.26 + 8 / 30), pull: go(s, 0.95, 1.4, 0.03), s, cam: [lerp(1.0, 1.1, seg(s, 0.1, x.d)), [540, 1060], 0, s > 0.26 ? 9 * Math.exp(-12 * (s - 0.26)) * Math.cos((s - 0.26) * 60) : 0] }, t); },
  // 17 ----------------------------------------------- as Nell sees it: nobody
  17(t, x) { if (x.framing === "B") return cam([lerp(1.0, 1.15, lin(t, x.f0, x.f1)), [540, 1040]], alone(t, x.s)); const q = t - x.f0, d = x.f1 - x.f0, w = -Math.cos(lin(q, 0, 0.95) * 2.5 * Math.PI), stop = [598, 1108]; return through({ x: stop[0] + 270 * w, y: stop[1] + 40 * Math.abs(w), ang: 10 + 24 * w, ex: ex(q, [[0, "worried"], [0.95, { name: "fright", mo: 0.02 }, 0.2]]), cam: [lerp(1.0, 1.07, lin(q, 0, d)), [560, 900]] }, t); },
  // 18 ----------------------------------------------- his chest
  18(t, x) { if (x.framing === "B" || x.framing === "D") { const b = x.at("L20") - 0.12, m = (x.word("L20", 8) ?? b + 1.7) - 0.08 - b; return buriedTwo(t - b, 0.3, m, x.t0 + x.d - b, t, x.framing === "D"); } if (x.framing === "C") return closing(t - x.f0, x.f1 - x.f0, t); const s = x.s, r = 0.7; return chestShot({ open: go(s, -0.05, 0.42, 0.05), light: seg(s, 0.3, 0.6), look: tk(s, [[0, [0, 0.4]], [0.15, [0, 1]], [r - 0.1, [0, 1]], [r + 0.35, [0.1, 0]]]), s, r, cam: [lerp(1.2, 1.32, seg(s, 0.2, x.d)), [540, 780]] }, t); },
  // 19 ----------------------------------------------- the grey runs down from his lips; then she is at his ear, both look at Nell
  19(t, x) { const s = x.s, q = t - x.f0, d = x.f1 - x.f0; if (x.framing === "A") return greyTom({ u: lin(s, 0.02, d - 0.1), q: s, cam: [lerp(1.0, 1.08, seg(s, 0, d)), [540, 1050]] }, t);
    return whisper({ talk: x.talk("L15", t), wipe: q, turn: seg(q, 0.1, 0.5), cam: [lerp(1.0, 1.08, lin(q, 0, d)), [420, 900]] }, t); },
  // 21 ----------------------------------------------- the bed sinks left, then right
  21(t, x) { const s = x.s, a = (x.word("L16", 0) ?? x.t0) - x.t0, b = (x.word("L16", 8) ?? x.t0 + 2) - x.t0; return trio({ L: seg(s, a + 0.12, a + 1.05), R: seg(s, b - 0.05, b + 0.85), s, b, cam: [lerp(1.02, 1.14, x.u), [400, 860]] }, t); },
  // 22 ----------------------------------------------- picture 1 again, Nell in the middle
  22(t, x) { const s = x.s; return three({ near: seg(s, 0, x.d), talk: x.talk("L17", t), hand: go(s, 0.0, 0.6, 0.03), s, cam: [lerp(1.06, 1.18, seg(s, 0, x.d)), [520, 930], 0, 30] }, t); },
  // 23 ----------------------------------------------- "Tom?"
  23(t, x) { const s = x.s, w = x.at("L18") - x.t0; return nellEyes({ dawn: 1, open: 1, look: [lerp(-0.45, -0.5, 0), lerp(0.75, -0.1, seg(s, w - 0.22, w - 0.04))], smile: seg(s, w + 0.15, w + 0.75), fill: seg(s, w + 0.1, w + 1.1), well: lin(s, w + 0.55, x.d), talk: x.talk("L18", t), cam: [lerp(1.0, 1.14, seg(s, 0, x.d)), [560, 960]] }, t); },
  // 24 ----------------------------------------------- tear, hand, lips
  24(t, x) { return x.framing === "A" ? under(t - x.f0, x.f1 - x.f0, t) : last(t - x.f0, x.f1 - x.f0, t); },
};

// ============================================================ CLOSE-UPS
// 2: his face with her hand sliding down to the chin
function lips(q, t) {
  const A = UP.VIEWS.LIPS.at, H = UH.home("LIPS", t), T = tom("bedSit", { ...A.t, y: A.t.y - 40, yaw: 50 }, { t, breath: 1.6, near: { hide: true }, far: { hide: true }, clap: 0 }, { redEyes: 0.1, ...q.th }), L = CU.lips({ t, lift: q.lift, away: q.away, hole: 0 });
  return cam(q.cam, H.back + T.under + L.svg + H.mid + H.front + H.over);
}
// 3: Rose's face alone
function faceR(q, t) {
  const H = UH.home("LIPS", t), R = rose("bedTurn", q.a, { t, stage: q.stage, u: 1, rim: null, dx: q.a.x - 560, dy: q.a.y - 760 }, q.rh), k = q.a.k;
  // bedTurn is typed at the plan's size: the whole person is enlarged about her head
  const z = k / 365, X = 560 + (q.a.x - 560), Y = 760 + (q.a.y - 760), p = R.head.cheekL;
  return cam(q.cam, H.back + `<g transform="translate(${r1(X)} ${r1(Y)}) scale(${z}) translate(${r1(-X)} ${r1(-Y)})">` + lit(R.under, { ...MOON, sh: 9, ink: 3 }) + (q.steam > 0.3 ? [[0, 0, 3, 560], [-16, 4, 5, 460], [15, 2, 8, 500]].map(([a, b, sd, kk], i) => RC.steam([p[0] + a, p[1] + b], { u: clamp((q.st - i * 0.05) / 1.05), k: kk, seed: sd })).join("") : "") + (q.drop < 1 ? RC.tear({ from: [p[0] + 6, p[1] - 560], to: p, u: q.drop, k: 365, size: 64, t }) : q.hit < 0.2 ? RC.tear({ mode: "land", from: p, to: p, u: clamp(q.hit / 0.2), k: 365, size: 60, t, seed: 5 }) : "") + (q.hit > 0 && q.hit < 0.4 ? Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * 6.28 + hash(i), v = q.hit / 0.4, d = 14 + 50 * v * (0.6 + 0.6 * hash(i * 3)); return `<circle cx="${r1(p[0] + Math.cos(a) * d)}" cy="${r1(p[1] + Math.sin(a) * d * 0.8 + 40 * v * v)}" r="${r1((3 + 3 * hash(i * 5)) * (1 - v))}" fill="${M.clayD}"/>`; }).join("") : "") + "</g>" + H.over);
}
// 4A: the grave cut open from the side, the same cut as 18B: a tear out of the night, down through the earth, through a dark shape nobody explains yet, onto her sleeping face. land = when it hits the grass
const hollow = (g, col) => `<path d="${curve([[-60, 850 - g], [400, 838 - g], [820, 846 - g], [960 + g, 900 - g], [968 + g, 1060], [900 + g, 1150 + g], [600, 1170 + g], [200, 1160 + g], [-60, 1150 + g]])}" fill="${col}"/>`;
const above = (X, ry, t) => { const k = 190, C = [X, 1000]; return { C, T: tom("lieCut", { x: C[0] + 1.42 * k, y: C[1] - 0.36 * k, k }, { t, clay: 1, stroke: 0, breath: 0, near: { target: [X + 170, ry - 150] } }, { expr: "clayLook", shut: 1, blink: 1, roll: 30 }) }; };
function buried(s, land, d, t) {
  const A = UP.VIEWS.CUT.at.r15, X = A.x - 40, Y = yard("CUT", t, { closed: 1 }), rx = A.x - 34, ry = A.y + 400, pit = mix(M.soil2, M.soilD, 0.8), { C, T } = above(X, ry, t), F = [X, ry - 74];
  const R = rose("asleep", { ...A, x: rx, y: ry }, { t, stage: 2 }, { expr: "asleepSmile", shut: 1, cheek: 1, hair: { mode: "sun" } }), sp = s - land, q = lin(s, land, d - 0.06), y = q < 0.4 ? lerp(778, C[1] - 60, ease(q / 0.4)) : lerp(C[1] + 60, F[1], clamp((q - 0.5) / 0.5) ** 1.6);
  const way = q > 0 && (q < 0.4 || q > 0.5) ? (q < 0.4 ? `<path d="M${X} 780V${r1(y - 16)}" stroke="${E.tear}" stroke-width="5" stroke-linecap="round" opacity=".6"/>` : "") + RC.tear({ from: [X, y - 40], to: [X, y], u: 1, k: 300, size: 48, t }) : "";
  const drop0 = s < land ? RC.tear({ from: [X, 160], to: [X, 778], u: lin(s, land - 0.62, land), k: 420, size: 60, t }) : sp < 0.22 ? RC.tear({ mode: "land", from: [X, 778], to: [X, 778], u: sp / 0.22, k: 420, size: 60, t, seed: 5 }) : "";
  const shade = `<filter id="ugrShade" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0.03 0 0 0 0.065  0 0.03 0 0 0.03  0 0 0.03 0 0.095  0 0 0 1 0"/></filter>`;
  return cam([lerp(1.36, 1.56, seg(s, 0, d)), [X, lerp(1080, 1130, seg(s, 0, d))], 540 - X, -70], Y.back + hollow(12, mix(pit, M.soil2, 0.4)) + hollow(0, pit) + shade + lit(all(R), { ...MOON, sh: 8 }) + `<g filter="url(#ugrShade)">${all(T)}</g>` + way + Y.front + Y.over + drop0);
}
// 18C: while he looks at himself, she is at Nell's cheek again, and the next tear is already swelling
function closing(s, d, t) {
  const S0 = kset(t, 2.0, [700, 1290]), u = lin(s, 0, d), N = nellCry({ x: 380, y: 1130, k: 640 }, t, { sobs: 0, open: 0.45, look: [-0.2, 0.9] }), e = [N.head.lash?.[0] ?? 470, N.head.lash?.[1] ?? 1110];
  const hd = { k: 640, yaw: -72, roll: lerp(-14, -4, u), stage: 3 }, m0 = roseHead({ x: 0, y: 0, ...hd, t }).at.mouth, h = roseHead({ x: lerp(840, 690, ease(u)) - m0[0], y: lerp(1130, 1190, ease(u)) - m0[1], ...hd, expr: { name: "hungry", mo: lerp(0.05, 0.09, u), mw: 1.1 }, look: [-0.9, 0.3], t, hair: { len: 2.6 } });
  return cam([lerp(1.0, 1.1, u), [560, 1130]], S0.back + lit(N.svg, { dir: 1, sh: 18, amt: 0.25 }) + lit(h.back + h.front, { dir: -1, sh: 20, amt: 0.35 }) + RC.tear({ mode: "hang", from: [e[0], e[1] - 10], to: e, u: lerp(0.3, 1, u), k: 700, size: lerp(60, 110, u), t }) + S0.over);
}
// 18B: the same cut through the grave as 4A, a week later: he lies on top of her; the tear for him goes in at his back, out of the hole in his chest and onto her
function buriedTwo(s, land, m, d, t, near) {
  const A = UP.VIEWS.CUT.at.r15, X = A.x - 40, Y = yard("CUT", t, { closed: 1 }), rx = A.x - 34, ry = A.y + 400, pit = mix(M.soil2, M.soilD, 0.8), { C, T } = above(X, ry, t);
  const hit = lerp(m, d, 0.42), wk = lin(s, hit + 0.06, hit + 0.16), R = rose("asleep", { ...A, x: rx, y: ry }, { t, stage: 3 }, { expr: wk <= 0 ? "asleepSmile" : { from: "asleepSmile", to: "hungry", u: wk }, shut: 1 - wk, look: [0, -0.6], cheek: 1, hair: { mode: "sun" } }), F = [X, ry - 74];
  // the drop: down to the grass, in at his back, out of the hole, onto her
  const q = s < m ? 0.62 * lin(s, land, m) : 0.7 + 0.2 * lin(s, m, hit) + 0.1 * lin(s, hit, hit + 0.2), y1 = lerp(778, C[1], ease(clamp(q / 0.45))), y2 = lerp(C[1], F[1], clamp((q - 0.45) / 0.45) ** 2), sp = s - land, tr = (p, sz) => RC.tear({ from: [p[0], p[1] - 40], to: p, u: 1, k: 300, size: sz, t });
  const way = q > 0 && q < 0.45 ? `<path d="M${X} 780V${r1(y1 - 16)}" stroke="${E.tear}" stroke-width="5" stroke-linecap="round" opacity=".6"/>` + tr([X, y1], 46) : q >= 0.45 && q < 0.9 ? tr([X, y2], 50) : q >= 0.9 ? RC.tear({ mode: "land", from: F, to: F, u: clamp((q - 0.9) / 0.1), k: 420, size: 54, t, seed: 5 }) : "";
  const drop0 = s < land ? RC.tear({ from: [X, 160], to: [X, 778], u: lin(s, land - 0.55, land), k: 420, size: 60, t }) : sp < 0.22 ? RC.tear({ mode: "land", from: [X, 778], to: [X, 778], u: sp / 0.22, k: 420, size: 60, t, seed: 5 }) : "";
  return cam(near ? [lerp(3.0, 3.5, lin(s, m, d)), [rx - 6, ry], 546 - rx, 960 - ry + 40] : [lerp(1.24, 1.34, seg(s, 0, d)), [X, 1120], 540 - X, -70], Y.back + hollow(12, mix(pit, M.soil2, 0.4)) + hollow(0, pit) + lit(all(R), { ...MOON, sh: 8 }) + lit(all(T), { ...MOON, sh: 8 }) + RC.hole(C[0], C[1], 30, { k: 420, seed: 6, squash: 0.92 }) + way + Y.front + Y.over + drop0);
}
// 4B: a tear falls into the grass; the grass opens; her eyes open
function wakes(s, land, eyes, d, t) {
  const L = 0.14, op = seg(s, L, L + 0.26), wk = lin(s, eyes + 0.1, eyes + 0.2), sk = lerp(1, 0.12, op), Y = yard("SINK", t, { sink: sk, fingers: { x: -900, y: 900 } }), A = UP.VIEWS.SINK.at.r;
  const h = roseHead({ ...A, y: A.y + 24 * (1 - op), k: 470, roll: 6 * (1 - op), t, stage: 2, expr: wk <= 0 ? "asleepSmile" : { from: "asleepSmile", to: "hungry", u: wk }, shut: 1 - wk, look: [0, 0], hair: { mode: "hang", len: 1.4 } }), P = [A.x - 20, A.y - 30], sp = s - L;
  const ring = sp > 0 && sp < 0.3 ? `<ellipse cx="${P[0]}" cy="${P[1]}" rx="${r1(30 + 300 * sp)}" ry="${r1(18 + 170 * sp)}" fill="none" stroke="${E.tearL}" stroke-width="${r1(10 * (1 - sp * 3.3))}" opacity=".7"/>` : "";
  return cam([lerp(1.5, 1.8, seg(s, 0, d)) + 0.4 * seg(s, eyes + 0.1, d), [A.x, A.y], 540 - A.x, 0], Y.back + `<g clip-path="${Y.sink.clip}">${h.back + h.front}</g>` + Y.mid + Y.front + (Y.over ?? "") + (s < L ? RC.tear({ from: [P[0], P[1] - 640], to: P, u: lerp(0.55, 1, lin(s, 0, L)), k: 700, size: 84, t }) : sp < 0.22 ? RC.tear({ mode: "land", from: P, to: P, u: sp / 0.22, k: 700, size: 84, t, seed: 5 }) : "") + ring);
}
// 6: her lips at his ear
function ear(q, t) {
  const H = UH.home("LIPS", t, { candle: 1 }), T = tom("faceBust", { x: 380, y: 980, k: 820, yaw: -26, roll: 4 }, { t, breath: 1.2, shirtOnly: true }, { expr: { name: "fright", mo: 0.01 }, look: [q.look, 0.05], redEyes: 0.1 });
  const h = roseHead({ x: lerp(1130, 1062, q.near), y: 890, k: 800, yaw: -88, roll: 5, stage: 2, expr: "hungry", look: [-1, 0.2], talk: q.talk, t, hair: { len: 2.4 }, warm: 1 });
  return cam(q.cam, H.back + lit(T.under, { ...MOON, sh: 24 }) + lit(h.back + h.front, { ...MOON, sh: 24 }) + H.over);
}
// 7A: her mouth fills the picture, a moth lands on it
function mouthBig(q, t) {
  const k = 3500, h0 = roseHead({ x: 0, y: 0, k, yaw: -14, roll: -4, stage: 2, t }), m = h0.at.mouth, H = UH.home("LIPS", t); UG.resetIds();
  const h = roseHead({ x: 550 - m[0], y: 1040 - m[1], k, yaw: -14, roll: -4, stage: 2, expr: { name: "tender", mw: 1.25 }, look: [0, 0.4], talk: q.talk, t, hair: { len: 1.4 } });
  return cam(q.cam, H.back + h.back + h.front + K.moth(q.moth));
}
// 7B: it falls dead onto his hand
// a grey thing falls to dust: flakes that let go one after the other and slide down over the hand. u 0..1
export const ash = (u, [x, y], R) => u <= 0 ? "" : Array.from({ length: 80 }, (_, i) => { const a = hash(i * 1.7) * 6.283, q = Math.sqrt(hash(i * 3.1 + 2)) * R, w = clamp((u - 0.45 * hash(i * 5.3)) / 0.55), px = x + Math.cos(a) * q * (1 + 0.12 * w), py = y + Math.sin(a) * q * 0.55 + 210 * w * w, r = (9 + 20 * hash(i * 7.9)) * (1 - 0.35 * w); return w <= 0 ? "" : `<path d="${curve([[px - r, py], [px - r * 0.2, py - r * 0.8], [px + r, py - r * 0.2], [px + r * 0.3, py + r * 0.7]])}" fill="${i % 3 ? M.clay : M.clayD}" stroke="${E.ink}" stroke-width="3" opacity="${r1((1 - seg(w, 0.75, 1)) * 100) / 100}"/>`; }).join("");
function mothHand(q, t) {
  const H = UH.home("HANDS", t, { dent: 0 }), T = handAt("tom", "rest", { by: "palm", grip: [540, 1060], ang: -20, side: 1, k: 1500, fdir: -10, owner: "tom" }), W = T.at.wrist, sv = CU.sleeve({ from: [W[0] - 760, W[1] + 330], via: [W[0] - 380, W[1] + 150], to: W, k: 1500 }).svg;
  return cam(q.cam, H.back + T.shadow + T.svg + sv + `<ellipse cx="560" cy="1050" rx="250" ry="70" fill="${E.ink}" opacity="${r1(35 * (1 - seg(q.crumb, 0.4, 0.75))) / 100}"/>` + K.moth({ x: 560, y: 960 + q.y - 26 * Math.abs(q.b), w: 800, open: 0.62 + 0.1 * q.b, ang: 158 + 8 * q.b, dead: 1, flat: lerp(0.8, 0.3, seg(q.crumb, 0.2, 0.8)), ash: q.ash }).replace(/^<g /, `<g opacity="${r1((1 - seg(q.crumb, 0.5, 0.78)) * 100) / 100}" `) + ash(q.crumb, [560, 960 + q.y], 330) + H.over);
}
// 9B: her open mouth right under his eye
function waitMouth(q, t) {
  const H = UH.home("LIPS", t), T = tom("bedSit", { x: 330, y: 800, k: 760, yaw: 40, roll: -4 }, { t, breath: 1.8, near: { hide: true }, far: { hide: true }, clap: 0 }, { expr: { name: "hush", wet: 0 }, look: [0.6, lerp(-0.2, 1, q.u)], redEyes: 0.1, blink: 0 });
  const h = roseHead({ x: lerp(1040, 862, q.u), y: lerp(560, 1120, q.u), k: 720, yaw: -76, roll: lerp(-20, 46, q.u), stage: 2, expr: { name: "hungry", mo: 0.034 + 0.06 * q.open, mw: 1.1 }, look: [-0.6, -0.8], talk: q.talk, t, hair: { len: 2.4 } });
  return cam(q.cam, H.back + lit(T.under, { ...MOON, sh: 22 }) + lit(h.back + h.front, { ...MOON, sh: 20 }) + H.over);
}
// 9A: he holds her by the sleeve
function sleeveHold(q, t) {
  const H = UH.home("BEDSIDE", t, { candle: 1 }), R = rose("bedTurn", {}, { t, stage: 2, rim: null, u: 0.0, dx: 90, dy: -250 }, { yaw: lerp(150, 25, q.back), roll: lerp(0, -12, q.back), pitch: 10 * q.back, expr: "serious", look: [-0.9, 0.9], hair: { len: 2.6 } });
  const T = tom("bedSit", { x: 270, y: 830, k: 430, yaw: 46, roll: 4, pitch: -8 }, { t, clap: 0, breath: 2.4, near: { hide: true }, far: { hide: true } }, { expr: { name: "fright" }, look: [0.8, -0.6], talk: q.talk, redEyes: 0.1 });
  const g = [lerp(640, 690, q.tug), lerp(1190, 1050, q.tug)], h = handAt("tom", "grip", { by: "grip", grip: g, ang: -14, side: 1, k: 520, fdir: -30, cover: "sleeve", owner: "tom" }), sv = CU.sleeve({ from: [250, 1330], via: [420, 1290], to: h.at.wrist, k: 430, who: "tom" }).svg;
  const W = [g[0] - 8, g[1] + 26], rh = K.handR("hang", { x: W[0], y: W[1], ang: 118, k: 440, side: 1, fdir: 140 }), f = CU.forearm({ from: [930, 880], via: [860, 1000], to: W, k: 440, t }), cl = lit(f.svg + rh, { ...MOON, sh: 10, rim: 0.5 });
  return cam(q.cam, H.back + `<g transform="translate(760 700) scale(1.18) translate(-760 -700)">` + lit(R.under + R.handsUnder + R.hands, MOON) + "</g>" + lit(T.under, { ...MOON, sh: 18 }) + sv + cl + h.under + h.over + H.mid + H.over);
}
// 8: at the door. The set is mirrored: bolt on the left, she comes from the bed (right)
function doorR(q, t) {
  const H = UH.home("DOOR", t, { bolt: 1 - q.slip, lamp: 0.75 }), k = 285;
  const R = rose("garden", { x: 640, y: 520, k }, { t, stage: 2, noArmR: true, rim: E.moonRim }, { yaw: lerp(-95, -62, q.look), roll: -16, pitch: 6, expr: "hungry", look: [-1, 0.2], hair: { len: 4.2 } });
  const g = [lerp(520, 415, q.reach) - 40 * q.slip, lerp(1060, 742, q.reach)], h = handAt("rose", "curl", { by: "palm", grip: g, ang: -150, side: 1, k: 300, fdir: -128, owner: "rose" }), f = CU.forearm({ from: [628, 1180], via: [lerp(590, 575, q.reach), lerp(1120, 960, q.reach)], to: h.at.wrist, k: 300, t });
  return cam(q.cam, flip(H.back) + lit(all(R), { ...MOON, dir: 1, sh: 14 }) + lit(f.svg + h.under + h.over, { ...MOON, sh: 8, rim: 0.5 }) + flip(H.mid + H.front + H.over));
}
// 10A: the knife goes through the onion, on the stool
function onionCut(q, t) {
  const H = UH.home("LIPS", t), y = UP.VIEWS.STONETOP.at.edge, O = CU.stoneTop({ t, chop: q.chop, spray: q.spray });
  const wood = `<path d="M-90 ${y}Q540 ${y - 14} 1170 ${y}V${y + 150}Q540 ${y + 190} -90 ${y + 150}Z" fill="${M.table}" stroke="${E.ink}" stroke-width="8"/><path d="M-90 ${y + 150}Q540 ${y + 190} 1170 ${y + 150}V2010H-90Z" fill="${M.tableD}" stroke="${E.ink}" stroke-width="8"/>` + [28, 62, 104].map((d, i) => `<path d="M-90 ${y + d}Q${300 + i * 160} ${y + d - 16} 1170 ${y + d + 6}" fill="none" stroke="${i % 2 ? M.tableL : M.tableD}" stroke-width="5" opacity=".6"/>`).join("") + [150, 420, 700, 960].map((v, i) => `<path d="M${v} ${y + 190}q${14 - i * 9} 300 4 640" fill="none" stroke="${E.ink}" stroke-width="5" opacity=".45"/>`).join("");
  return cam(q.cam, H.back + wood + O.svg + H.over);
}
// 10B: his eye fills the picture, the onion pressed to it, red and dry; her lips wait under it
function dryEye(q, t) {
  const k = 1500, H = UH.home("LIPS", t), T0 = tomHead({ x: 0, y: 0, k, yaw: 30, t }), e = T0.at.eyeL; UG.resetIds();
  const T = tomHead({ x: 720 - e[0], y: 780 - e[1], k, yaw: 30, roll: 0, expr: { name: "onion", wet: 0, open: 1.0, low: 0.2, sq: 0, lash: 0 }, look: [0.35, 0.5 * Math.sin(q.q * 5) * 0.2 + 0.4], redEyes: 1, t, blink: Math.max(0, Math.sin(q.q * 9)) ** 6 * 0.55 });
  const ox = lerp(-160, 250, q.press) + 6 * slow(t, 4), oy = lerp(1330, 1090, q.press), c0 = UG.uid("on"), O = `<clipPath id="${c0}"><rect x="${r1(ox - 262)}" y="-400" width="2400" height="2700"/></clipPath><g clip-path="url(#${c0})">${PR.onion({ x: ox - 262, y: oy, w: 470, cut: 1, wet: 1 }).svg}</g>`, h2 = handAt("tom", "put", { by: "palm", grip: [ox - 150, oy + 90], ang: -32, side: 1, k: 760, fdir: -46, cover: "sleeve", touch: { id: "tom", at: [430, 900] }, owner: "tom" }), sv = CU.sleeve({ from: [-60, 2000], via: [-40, 1660], to: h2.at.wrist, k: 760, who: "tom" }).svg;
  const hd = { k: 1050, yaw: -76, roll: 40, stage: 2 }, m0 = roseHead({ x: 0, y: 0, ...hd, t }), lp = [lerp(800, 742, q.press), lerp(1350, 1235, q.press)], h = roseHead({ x: lp[0] - m0.at.mouth[0], y: lp[1] - m0.at.mouth[1], ...hd, expr: { name: "hungry", mo: 0.03, mw: 1.1 }, talk: q.talk, look: [-0.6, -0.9], t, hair: { len: 1.6 } });
  return cam(q.cam, H.back + T.back + lit(T.front, { ...MOON, sh: 26, box: [-1200, -1200, 3200, 4000] }) + sv + h2.under + O + h2.over + h.back + lit(h.front, { ...MOON, sh: 24, box: [-400, 300, 2800, 2800] }));
}
// 12B: the door of the bedroom stands open: warm light from the kitchen on the boards
export function openDoor(q, t) {
  const tableF = `<path d="M320 1078H590V1116H320ZM548 1116h26V1330h-26Z" fill="${M.tableD}" stroke="${E.ink}" stroke-width="6"/>`;
  const a = clamp(q.a), W = mix(M.plasterD, M.night, 0.5), x0 = 330, x1 = 780, y0 = 330, y1 = 1390, lx = lerp(x1 - 20, x0 + 60, a), G = q.cold ? "#8fb4ff" : "#ffb45a", id = UG.uid("od"); let s = `<rect x="-90" y="-90" width="1260" height="2100" fill="${W}"/>` + UG.patches([-90, -90, 1170, 1400], [mix(W, "#000000", 0.12), mix(W, M.plaster, 0.18)], 9, 5, 0.5);
  s += `<rect x="-90" y="${y1}" width="1260" height="700" fill="${mix(M.floorD, M.night, 0.45)}"/>` + Array.from({ length: 12 }, (_, i) => `<path d="M${(i - 1) * 110} ${y1}L${540 + ((i - 1) * 110 - 540) * 1.9} 2010" stroke="${E.ink}" stroke-width="5" opacity=".7"/>`).join("") + `<path d="M-90 ${y1}H1170" stroke="${E.ink}" stroke-width="8"/>`;
  // the gap: the kitchen, bright; the wall lamp's glow, a corner of the table
  s += `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${q.cold ? `<stop offset="0" stop-color="#2c3b78"/><stop offset=".6" stop-color="#5570b8"/><stop offset="1" stop-color="#34437c"/>` : `<stop offset="0" stop-color="#e88b3c"/><stop offset=".6" stop-color="#ffc56e"/><stop offset="1" stop-color="#d9803e"/>`}</linearGradient><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="url(#${id})"/>`;
  s += `<path d="M${x1 - 210} ${y1 - 330}H${x1}V${y1 - 290}H${x1 - 210}ZM${x1 - 180} ${y1 - 290}h26V${y1}h-26Z" fill="${M.tableD}" stroke="${E.ink}" stroke-width="6"/>`;
  s += `<path d="M${x0} ${y1 - 120}H${x1}V${y1}H${x0}Z" fill="${q.cold ? "#3a4a80" : "#b8683a"}"/><path d="M${x0} ${y1 - 120}H${x1}" stroke="${E.ink}" stroke-width="6"/><path d="M${x1 - 210} ${y1 - 330}H${x1}V${y1 - 290}H${x1 - 210}ZM${x1 - 180} ${y1 - 290}h26V${y1 - 60}h-26Z" fill="${M.tableD}" stroke="${E.ink}" stroke-width="6"/>`;
  // through the gap: Nell small at the table with her back to nobody, and Rose already on her way, too tall for the door
  if (q.who > 0) { const N = nellCry({ x: x0 + 118, y: y1 - 415, k: 122 }, t, { sobs: 1 }), v = clamp(q.walk ?? 0), R = rose("garden", { x: lerp(x1 - 118, x1 - 150, v), y: lerp(y0 + 190, y0 + 222, v) + 6 * Math.sin(v * 9), k: 200 }, { t, stage: 2, rim: null }, { yaw: lerp(-70, -84, v), roll: lerp(-14, -24, v), pitch: 8, expr: "hungry", look: [-0.9, 0.5], hair: { len: 4.2 } });
    s += `<clipPath id="${id}w"><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}"/></clipPath><g clip-path="url(#${id}w)">${lit(N.svg, { dir: 1, sh: 5, amt: 0.25 })}${tableF}${lit(all(R), { dir: -1, sh: 10, amt: 0.45, rim: 0.7 })}</g>`; }
  // the leaf, opened toward us on the left
  const lf = [[x0, y0], [lx - (x1 - x0) * 0.98 * a, y0 - 60 * a], [lx - (x1 - x0) * 0.98 * a, y1 + 120 * a], [x0, y1]]; if (a > 0.05) s += `<path d="M${lf.map((p) => p.map(r1).join(" ")).join("L")}Z" fill="${mix(M.door, M.night, 0.12)}" stroke="${E.ink}" stroke-width="9"/>` + [0.3, 0.62].map((u) => `<path d="M${r1(lerp(lf[0][0], lf[1][0], u))} ${r1(lerp(y0, lf[1][1], u))}L${r1(lerp(lf[0][0], lf[1][0], u))} ${r1(lerp(y1, lf[2][1], u))}" stroke="${E.ink}" stroke-width="5" opacity=".6"/>`).join("");
  s += `<path d="M${x0 - 34} ${y1}V${y0 - 34}H${x1 + 34}V${y1}H${x1}V${y0}H${x0}V${y1}Z" fill="${mix(M.beam, M.night, 0.35)}" stroke="${E.ink}" stroke-width="7" fill-rule="evenodd"/>`;
  // light on the boards, and her wet hair that slides out over the threshold
  s += `<linearGradient id="${id}g" x1="0" y1="${y1}" x2="0" y2="1950" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${G}" stop-opacity=".75"/><stop offset="1" stop-color="${G}" stop-opacity="0"/></linearGradient><path d="M${x0} ${y1}H${x1}L${x1 + 180} 1960H${x0 - 240}Z" fill="url(#${id}g)" style="mix-blend-mode:screen"/>`;
  const hx = 0.72 * lin(q.hair, 0.05, 1), hr = [0, 1, 2, 3, 4, 5].map((i) => { const pull = 470 * hx, wv = 9 * Math.sin(q.hair * 5 + i * 1.3), P = [[x1 + 60, y1 - 52 + i * 5], [x1 - 60, y1 - 30 + i * 7], [x1 - 150 - i * 12 + pull * 0.12, y1 + 40 + i * 16 - pull * 0.05], [x1 - 260 - i * 34 + pull * 0.45 + wv, y1 + 130 + i * 30 - pull * 0.2], [x1 - 400 - i * 44 + pull * 0.75 - wv, y1 + 190 + (i % 3) * 66 - pull * 0.34], [x1 - 560 - i * 38 + pull + wv, y1 + 300 + ((i * 2) % 5) * 40 - pull * 0.5]], w = 54 - i * 4; return [UG.taper(P, w + 14, 0.9), UG.taper(P, w, 0.9), UG.taper(P.map(([a, b]) => [a + 4, b - w * 0.22]), w * 0.3, 0.9), i]; });
  s += `<clipPath id="${id}h"><path d="M${x0} ${y1 - 118}H${x1}V${y1}H1170V2010H-90V${y1}H${x0}Z"/></clipPath><g clip-path="url(#${id}h)">` + hr.map((h) => `<path d="${h[0]}" fill="${E.ink}"/>`).join("") + hr.map((h) => `<path d="${h[1]}" fill="${h[3] % 2 ? M.rhair : M.rhairD}"/><path d="${h[2]}" fill="${M.rhairL}" opacity=".7"/>`).join("") + "</g>";
  // the foot of the bed in front: the empty half, quilt thrown back
  s += `<path d="${curve([[-120, 1690], [120, 1650], [420, 1700], [640, 1680], [820, 1760], [1200, 1730], [1200, 2050], [-120, 2050]])}" fill="${mix(M.qplum, M.night, 0.2)}" stroke="${E.ink}" stroke-width="8"/>` + [[60, M.qred], [260, M.qblue], [470, M.qgreen], [700, M.qgold], [930, M.qred]].map(([u, c], i) => `<path d="${curve([[u, 1716 + (i % 2) * 26, 1], [u + 150, 1722 + (i % 2) * 20, 1], [u + 170, 1880, 1], [u + 12, 1874, 1]])}" fill="${mix(c, M.night, 0.22)}" stroke="${mix(M.qcream, M.night, 0.4)}" stroke-width="4" stroke-dasharray="12 9"/>`).join("");
  return cam(q.cam, s);
}

// ============================================================ THE KITCHEN
export const kset = (t, z, at, o = {}) => { const H = UH.home("SUPPER", t, { night: 1, lamp: o.lamp ?? 0.92, oneBowl: true, ...o }), g = (s) => `<g transform="${UP.push(z, at)}">${s}</g>`; return { back: g(H.back), front: g(H.front), over: H.over, at: H.at, P: ([x, y]) => [at[0] + (x - at[0]) * z, at[1] + (y - at[1]) * z] }; };
// Nell at the table, her face in his waistcoat. yaw -58 = the supper pose
export function nellCry(a, t, o = {}) {
  const sob = o.sobs ? Math.max(0, Math.sin(t * 7.2)) ** 3 : 0, A = { ...a, y: a.y - 10 * sob }, k = a.k;
  const N = nell("supper", A, { t, breath: 1.6, sh: 0.3 + 0.7 * sob, near: { target: [A.x - 0.02 * k, A.y + 0.62 * k], pose: "onMouth", by: "palm", ang: o.nang ?? -150 }, far: { target: [A.x - 0.42 * k, A.y + 0.55 * k], pose: "onMouth", by: "palm", ang: o.fang ?? -30 } }, { yaw: o.yaw ?? -46, pitch: o.pitch ?? 16, roll: (o.roll ?? 6) + 2 * sob, expr: { name: "crying", open: o.open ?? 0, arc: -0.6 }, look: o.look ?? [-0.4, 0.9], tears: 0.55 + 0.4 * ((t * 0.55) % 1), fill: 1, blink: 0, plait: { side: "back", shoulder: "right" } });
  const X = A.x, Y = A.y, V = K.vest([[X - 0.62 * k, Y + 0.42 * k], [X - 0.42 * k, Y + 0.2 * k], [X - 0.18 * k, Y + 0.28 * k], [X + 0.08 * k, Y + 0.3 * k], [X + 0.24 * k, Y + 0.52 * k], [X + 0.3 * k, Y + 0.95 * k], [X + 0.2 * k, Y + 1.5 * k], [X - 0.3 * k, Y + 1.6 * k], [X - 0.72 * k, Y + 1.35 * k], [X - 0.74 * k, Y + 0.8 * k]], { buttons: [[X - 0.36 * k, Y + 0.95 * k], [X - 0.33 * k, Y + 1.16 * k]], br: 0.03 * k, lapel: [[X - 0.4 * k, Y + 0.45 * k], [X - 0.3 * k, Y + 0.75 * k], [X - 0.4 * k, Y + 1.4 * k]] });
  return { ...N, svg: N.under + N.handsUnder + V + N.hands };
}
function kitchen(q, t) {
  const S0 = kset(t, 1.5, [700, 1290]), N = nellCry({ x: 330, y: 1060, k: 370 }, t, { sobs: q.sobs });
  const R = rose("bend", {}, { t, v: q.v, rim: null, to: { x: 598, y: 925, k: 400 } }, { expr: "tender", look: [-0.9, 0.5], hair: { len: 2.6 } });
  return cam(q.cam, S0.back + lit(all(R), { dir: -1, sh: 18, amt: 0.4, rim: 0.7 }) + lit(N.svg, { dir: 1, sh: 14, amt: 0.25 }) + S0.front + S0.over);
}
function between(q, t) {
  const S0 = kset(t, 1.7, [700, 1290]), N = nellCry({ x: 360, y: 1130, k: 430 }, t, { sobs: 1, roll: 4 }), h = roseHead({ x: 860, y: 940, k: 480, yaw: -74, roll: -20, stage: 3, expr: "tender", look: [-0.8, 0.4], t, hair: { len: 3 } });
  const T = tom("faceBust", { x: 330, y: 660, k: 330, yaw: 46, roll: 10 }, { t, breath: 2.2 }, { expr: "fright", look: [1, 0.4], talk: q.talk, redEyes: 0.1 });
  const m = h.at.mouth, tg = [lerp(610, m[0] - 60, q.u), lerp(1420, m[1] + 30, q.u)], Hd = handAt("tom", "push", { by: "palm", grip: tg, ang: -92, side: -1, k: 480, fdir: -88, cover: "sleeve", touch: { id: "rose", at: m }, owner: "tom" }), sv = CU.sleeve({ from: [560, 1900], via: [600, 1560], to: Hd.at.wrist, k: 430, who: "tom" }).svg;
  return cam(q.cam, S0.back + lit(T.under, { dir: 1, sh: 14, amt: 0.3 }) + lit(h.back + h.front, { dir: -1, sh: 16, amt: 0.35 }) + lit(N.svg, { dir: 1, sh: 14, amt: 0.25 }) + sv + Hd.under + Hd.over + S0.front + S0.over);
}
// Nell from the front, very big, the waistcoat in her fists
export function nellFront(q, t) {
  const sob = Math.max(0, Math.sin(t * 6.4)) ** 4, A = { x: 540, y: 930 - 9 * sob, k: 760, yaw: -8, pitch: q.pitch ?? 8, roll: 3 };
  const N = nell("faceHand", A, { t, shawl: false, near: { hide: true }, breath: 1.8 }, { expr: q.expr, fill: q.fill, look: q.look, talk: q.talk, tears: 0.35 + 0.6 * q.tear, tearSide: "both", blink: q.noBlink ? 0 : blinkAt(t, 4), dr: 1.5 * sob });
  const V = K.vest([[70, 1560], [210, 1420], [400, 1400], [560, 1440], [720, 1390], [900, 1440], [1020, 1580], [1080, 2060], [0, 2060]], { fw: 30, w: 10, buttons: [[560, 1620], [574, 1790]], br: 22, lapel: [[410, 1420], [520, 1600], [500, 1960]] });
  const H = [["nell", [250, 1530], -58, 1], ["nell", [850, 1520], -122, -1]].map(([w, g, a, sd]) => handAt(w, "fist", { by: "grip", grip: g, ang: a, side: sd, k: 700, owner: null })), sl = H.map((h, i) => CU.sleeve({ from: [i ? 1190 : -110, 2060], via: [i ? 1040 : 70, 1800], to: h.at.wrist, k: 640, who: "nell" }).svg);
  return lit(N.under, { dir: 1, sh: 26, rim: 0.7, amt: 0.3 }) + V + H.map((h, i) => sl[i] + h.under + h.over).join("");
}
function nellBig(q, t) { const S0 = kset(t, 2.2, [860, 900]); return cam(q.cam, S0.back + dark(0.18) + nellFront(q, t) + S0.over); }
// 16: from above on the table: his hand over hers; the tear goes through both
function twoHoles(q, t) {
  const H = UH.home("BOARDS", t, { drop: 0, knock: 0, lamp: 0.95 }), k = 1050, C = [540, 1050], off = [lerp(0, -330, q.pull), lerp(0, -70, q.pull)];
  const r = handAt("rose", "flat", { by: "palm", grip: [C[0] + 40, C[1] + 20], ang: 200, side: -1, k: 1000, fdir: 196, owner: "rose" }), RW = r.at.wrist, f = CU.forearm({ from: [RW[0] + 700, RW[1] + 330], via: [RW[0] + 330, RW[1] + 120], to: RW, k: 1000, t });
  const m = handAt("tom", "rest", { by: "palm", grip: [C[0] - 10 + off[0], C[1] + off[1]], ang: 24, side: 1, k, fdir: 30, cover: "sleeve", owner: "tom" }), TW = m.at.wrist, sv = CU.sleeve({ from: [TW[0] - 620, TW[1] - 420], via: [TW[0] - 300, TW[1] - 190], to: TW, k, who: "tom" }).svg, h1 = [C[0] + 30 + off[0], C[1] + 4 + off[1]], h2 = [C[0] + 30, C[1] + 4];
  const big = (p, u, seed) => RC.hole(p[0], p[1], 70, { k, u, seed, squash: 0.95 });
  return cam(q.cam, H.back + r.shadow + f.svg + r.svg + (q.u > 0.4 ? big(h2, lin(q.u, 0.4, 1), 5) : "") + `<g transform="translate(16 26)" opacity=".3">${""}</g>` + m.svg + sv + (q.u > 0 ? big(h1, q.u, 4) : "") + (q.fall < 1 ? RC.tear({ from: [h1[0] + 10, -260], to: h1, u: q.fall, k, size: 150, t }) : "") + (q.u > 0 && q.u < 1 ? RC.tear({ mode: "land", from: h1, to: h1, u: q.u, k, size: 130, t, seed: 5 }) : "") + (q.u >= 1 ? RC.steam(h1, { u: clamp((q.s - 0.45) / 1.2), k: 1000, seed: 3 }) : "") + H.over);
}
// 17B: the same table, his side of it: he waves the hand with the hole right in front of her face; she looks through him
function through(q, t) {
  const S0 = kset(t, 1.7, [700, 1290]), N = nellFront({ expr: { name: "crying", open: 0.95, arc: -0.3, mo: 0 }, fill: 1, look: [0, 0.1], tear: 0.4, noBlink: 1 }, t);
  const T = tom("faceBust", { x: 200, y: 560, k: 400, yaw: 54, roll: 12 }, { t, breath: 1.6 }, { expr: q.ex, look: [0.9, 0.6], redEyes: 0.1, blink: 0 });
  const P = K.palm([q.x, q.y], 430, { ang: q.ang, r: 72, clay: 0, curl: 0.12 }), a = (q.ang + 90) * Math.PI / 180, W = [q.x + Math.cos(a) * 240, q.y + Math.sin(a) * 240], sv = CU.sleeve({ from: [40, 1900], via: [lerp(W[0], 40, 0.45), W[1] + 260], to: W, k: 520, who: "tom" }).svg;
  return cam(q.cam, S0.back + lit(T.under, { dir: 1, sh: 14, amt: 0.3 }) + `<g transform="translate(290 330) scale(.78)">${N}</g>` + sv + P.svg + S0.over + dark(0.08, "#1a2250"));
}
// 17: the still picture: Nell, one bowl, an empty chair with a black band
export function alone(t, s, lamp = 0.8) {
  const H = UH.home("SUPPER", t, { night: 1, lamp, oneBowl: true, bread: 1 }), N = nellCry({ x: 835, y: 1010, k: 215 }, t * 0.5, { sobs: 0, roll: 4 });
  // his chair: pulled out a little, the band tied over its back
  const c = (p, q, x0, y0, x1, y1) => `<path d="M${x0} ${y0}H${x1}V${y1}H${x0}Z" fill="${p}" stroke="${E.ink}" stroke-width="7"/>`, X = 250; let ch = c(M.tableD, 0, X - 112, 930, X - 82, 1330) + c(M.tableD, 0, X + 82, 930, X + 112, 1330) + `<circle cx="${X - 97}" cy="920" r="19" fill="${M.table}" stroke="${E.ink}" stroke-width="6"/><circle cx="${X + 97}" cy="920" r="19" fill="${M.table}" stroke="${E.ink}" stroke-width="6"/>` + [975, 1085, 1195].map((y) => `<path d="${curve([[X - 84, y, 1], [X, y - 14], [X + 84, y, 1], [X + 84, y + 40, 1], [X, y + 28], [X - 84, y + 40, 1]])}" fill="${M.table}" stroke="${E.ink}" stroke-width="7"/><path d="M${X - 60} ${y + 8}Q${X} ${y - 4} ${X + 60} ${y + 8}" fill="none" stroke="${M.tableL}" stroke-width="5" opacity=".7"/>`).join("");
  const B = M.band, sw = 3 * slow(t, 0.3); ch += `<path d="${curve([[X - 66, 948], [X + 30, 940], [X + 74, 958], [X + 64, 1034], [X - 10, 1050], [X - 70, 1030]])}" fill="${B}" stroke="${E.ink}" stroke-width="7"/><path d="${curve([[X + 8, 1030, 1], [X + 62, 1020, 1], [X + 70 + sw, 1150], [X + 86 + sw, 1238, 1], [X + 44 + sw, 1218, 1], [X + 14 + sw, 1246, 1], [X + 20, 1130]])}" fill="${B}" stroke="${E.ink}" stroke-width="7"/><path d="M${X - 50} 968Q${X + 10} 958 ${X + 56} 974M${X + 36} 1050Q${X + 44} 1120 ${X + 54 + sw} 1196" fill="none" stroke="${mix(B, M.stoneL, 0.5)}" stroke-width="6" stroke-linecap="round"/>`;
  return H.back + ch + lit(N.svg, { dir: -1, sh: 9, amt: 0.25 }) + H.front + dark(0.1, "#1a2250") + H.over;
}
// 18: his shirt open: the lamp shines through him
function chestShot(q, t) {
  const S0 = kset(t, 1.9, [560, 600]), A = { x: 540, y: 690, k: 400, yaw: 4 }, c = [540, 1060], C = K.chest(c, 400, q.open, q.light, t);
  const T = tom("faceBust", A, { t, breath: 0, sh: 0.2 }, { expr: ex(q.s, [[0, "blank"], [0.7, { name: "fright", mo: 0.03 }], [q.r + 0.1, { name: "blank", bi: 0.05 }, 0.3]]), look: q.look, dp: 14 * seg(q.s, 0.2, 0.5) * (1 - seg(q.s, q.r, q.r + 0.4)), redEyes: 0.1, blink: 0 });
  const hs = [0, 1].map((i) => { const g = C.pull[i], h = handAt("tom", "grip", { by: "grip", grip: [g[0], g[1] + 10], ang: i ? 206 : -26, side: i ? -1 : 1, k: 400, fdir: i ? 222 : -42, owner: null }); return CU.sleeve({ from: [i ? 1010 : 70, 1960], via: [i ? 1010 : 70, 1600], to: h.at.wrist, k: 400, who: "tom" }).svg + h.under + h.over; });
  return cam(q.cam, S0.back + lit(T.under, { dir: 1, sh: 16, amt: 0.35 }) + C.svg + lit(T.headOnly, { dir: 1, sh: 16, amt: 0.35 }) + hs.join("") + K.rays(C.holes, [540, 1150], q.light, t, 620) + S0.over);
}
// 19A: a week ago
function coffin(q, t) {
  const W = "#8f9ab8"; let s = `<rect x="-90" y="-90" width="1260" height="2100" fill="#59658c"/>` + UG.patches([-90, -90, 1170, 1300], ["#66739c", "#4d587e"], 6, 5, 0.5) + `<path d="M690 -90H1010V640H690Z" fill="#dfe6f2" stroke="${E.ink}" stroke-width="9"/><path d="M850 -90V640M690 250H1010" stroke="#59658c" stroke-width="18"/>`;
  // lid leaning behind; candles
  s += `<path d="M-90 420L170 330L250 1300L-90 1300Z" fill="${M.tableD}" stroke="${E.ink}" stroke-width="9"/><path d="M40 480V1000M-60 640H140" stroke="${E.brass}" stroke-width="16"/>`;
  const line = curve([[-120, 1260], [200, 1210], [520, 1235], [860, 1200], [1200, 1240], [1200, 1560], [-120, 1560]]), box = `<path d="${line}" fill="#eee7dc" stroke="${E.ink}" stroke-width="8"/>` + [60, 240, 430, 640, 830, 1000].map((x, i) => `<path d="M${x} 1235q${20 - i * 6} 120 8 260" stroke="#b9adb0" stroke-width="10" fill="none"/>`).join("");
  UG.mood("tender"); const r = roseHead({ x: 720, y: 1180, k: 440, yaw: -90, roll: 72, stage: 1, expr: "asleepSmile", shut: 1, t: 0, hair: { mode: "lie", ground: 1430, deco: 0 } });
  const e = q.v, T = tom("kissBust", { x: lerp(330, 470, e), y: lerp(640, 905, e), k: 440, yaw: 90, roll: lerp(30, 66, e) }, { t, lean: 1, up: 1, near: { hide: true }, far: { hide: true } }, { expr: "kiss", redEyes: 1, roll: lerp(30, 62, e) });
  const front = `<path d="M-120 1500L1200 1480V1800L-120 1830Z" fill="${M.table}" stroke="${E.ink}" stroke-width="10"/><path d="M-120 1500L1200 1480V1530L-120 1552Z" fill="${M.tableL}" stroke="${E.ink}" stroke-width="7"/>` + [160, 540, 920].map((x) => `<path d="M${x - 60} 1640q60 60 120 0" fill="none" stroke="${E.brass}" stroke-width="18"/><path d="M${x - 60} 1640q60 60 120 0" fill="none" stroke="${E.brassL}" stroke-width="6"/>`).join("") + `<rect x="-90" y="1810" width="1260" height="300" fill="#39426a" stroke="${E.ink}" stroke-width="8"/>`;
  return cam(q.cam, s + box + r.back + r.front + lit(T.under, { dir: 1, sh: 18, amt: 0.3, col: "#e8f0ff" }) + front + `<rect x="-200" y="-200" width="1480" height="2320" fill="#aab8d8" opacity=".12"/>`);
}
// 19B: the grey starts at his lips
function greyTom(q, t) {
  const S0 = kset(t, 2.1, [560, 600]), A = { x: 540, y: 900, k: 700, yaw: 16 }, hd = { expr: ex(q.q, [[0, "blank"], [0.5, { name: "fright", mo: 0.01 }, 0.4]]), look: [0, tk(q.q, [[0.1, 0], [0.4, 1], [1.4, 1], [1.7, 0.2]])], redEyes: 0.1, blink: 0 }, a = tom("faceBust", A, { t, breath: 0, clay: 0 }, hd), b = tom("faceBust", A, { t, breath: 0, clay: 1 }, hd), m = a.head.mouth, id = UG.uid("gr"), u = q.u;
  const blob = Array.from({ length: 22 }, (_, i) => { const g = i / 22 * 6.283, dn = Math.max(0, Math.sin(g)), up = Math.max(0, -Math.sin(g)), r = 40 + 560 * Math.pow(u, 1.25) * (0.55 + 0.75 * dn - 0.18 * up) * (0.82 + 0.36 * hash(i * 3.3)) + (dn > 0.5 ? 420 * u * hash(i * 7.1) : 0); return [m[0] + Math.cos(g) * r * 1.05, m[1] + Math.sin(g) * r]; });
  return cam(q.cam, S0.back + dark(0.12) + a.under + (u > 0 ? `<clipPath id="${id}"><path d="${curve(blob)}"/></clipPath><g clip-path="url(#${id})">${b.under}</g>` : "") + S0.over);
}
// 20: she says it into his ear; both look at Nell
function whisper(q, t) {
  const S0 = kset(t, 1.25, [760, 1290]), N = nellCry({ x: 900, y: 1060, k: 230 }, t, { sobs: 1, open: 0.5 });
  const T = tom("coatGive", { x: 500, y: 890, k: 500, yaw: 66 }, { t, u: 0, breath: 0, clay: 1, near: { hide: true }, far: { hide: true } }, { expr: { name: "clayLook", bi: 0.045, bo: -0.02, ms: -0.5 }, look: [1, 0.35], blink: 0 });
  const h = roseHead({ x: 150, y: 900, k: 500, yaw: lerp(80, 72, q.turn), roll: 6, stage: 3, expr: "tender", look: [1, 0.3], talk: q.talk, t, hair: { len: 3 } });
  return cam(q.cam, S0.back + lit(N.svg, { dir: -1, sh: 9, amt: 0.2 }) + S0.front + dark(0.1) + lit(T.under, { dir: 1, sh: 20, amt: 0.35 }) + lit(h.back + h.front, { dir: 1, sh: 20, amt: 0.35 }) + S0.over);
}

// ============================================================ THE LAST NIGHT
// 21: from above
function trio(q, t) {
  const H = UH.home("BEDTOP", t, { trio: true, sinkL: q.L, sinkR: q.R, candle: 1 - 0.3 * Math.max(0, Math.sin(Math.PI * lin(q.s, q.b, q.b + 0.35))) }), tip = 5 * (q.R - q.L);
  const h = nellHead({ x: 352 + 1.5 * tip, y: 690, k: 196, yaw: 0, roll: -4 + tip, pitch: -6, expr: { name: "calm", open: 0, arc: -0.6 }, blink: 1, t, plait: { side: "front", shoulder: "right" } });
  const V = K.vest([[250, 860], [330, 800], [420, 806], [470, 880], [486, 1010], [440, 1080], [330, 1086], [236, 1030], [224, 930]], { buttons: [[352, 930], [356, 990]], br: 8, fw: 11 }), hd = handAt("nell", "rest", { by: "palm", grip: [372, 950], ang: 160, side: 1, k: 200, owner: null }), sl = CU.sleeve({ from: [500, 1130], via: [520, 1010], to: hd.at.wrist, k: 200, who: "nell" }).svg;
  const neck = `<path d="${curve([[262, 850], [320, 790], [390, 790], [452, 850], [480, 1100], [232, 1100]])}" fill="${M.gown}" stroke="${E.ink}" stroke-width="6"/>`;
  return cam(q.cam, H.back + neck + h.back + h.front + H.mid + V + sl + hd.under + hd.over + H.over);
}
// 22: the first picture again, Nell in the middle
function three(q, t) {
  const u = q.near;
  return over({ stage: 3, T: { x: 150, y: 800, k: 430, yaw: 52, roll: 12, pitch: 8 }, R: { pose: "bedTurn", x: 640, y: 690, k: 430 }, noHand: true, rb: { u: 1, stage: 3, dx: lerp(200, 110, u), dy: lerp(-60, 90, u) }, tb: { clay: 1, breath: 0, near: { hide: true }, far: { hide: true } }, th: { expr: { name: "clayLook", bi: 0.05, bo: -0.025, ms: -0.6 }, look: [0.7, 0.8], talk: q.talk }, rh: { stage: 3, yaw: -58, roll: lerp(-30, -40, u), pitch: 8, expr: { name: "hungry", mo: 0.05 }, look: [-0.8, 0.7], hair: { len: 2.4 } }, candle: 0.3, dawn: 1,
    N: (T) => { const h = nellHead({ x: 545, y: 1075, k: 350, yaw: 6, roll: 8, pitch: -4, expr: { name: "tearHeld", open: 1.02, mo: 0.004 }, look: [-0.45, 0.95], blink: blinkAt(t, 4), fill: 0.7, tears: 0, dy: 2.5 * Math.sin(t * 27) * Math.max(0, Math.sin(t * 3)), t, plait: { side: "back", shoulder: "left" } }), g = `<path d="${curve([[380, 1390], [440, 1300], [545, 1270], [660, 1300], [730, 1400], [740, 1560], [360, 1560]])}" fill="${M.gown}" stroke="${E.ink}" stroke-width="7"/>`;
      const p = [lerp(300, 405, q.hand), lerp(1480, 1330, q.hand)], sq = 0.62, P = K.palmEdge(p, 330, { ang: 62, clay: 1 }), a = (62 + 90) * Math.PI / 180, W = [p[0] + Math.cos(a) * 330 * 0.55, p[1] + Math.sin(a) * 330 * 0.55], sv = CU.sleeve({ from: [-60, 1330], via: [40, 1420], to: W, k: 430, who: "tom" }).svg;
      return { under: g + h.back + lit(h.front, { ...MOON, sh: 14 }), over: sv + P.svg }; }, cam: q.cam }, t);
}
// 24A: the same bed: Nell awake, Tom's hand under her eye, Rose's open lips under his hand
function under(s, d, t) {
  const u = seg(s, 0, d);
  return over({ candle: 0.3, dawn: 1, stage: 3, T: { x: 190, y: 770, k: 430, yaw: 52, roll: 12, pitch: 8 }, noHand: true, tb: { clay: 1, breath: 0, near: { hide: true }, far: { hide: true } }, th: { expr: { name: "clayLook", bi: 0.05, bo: -0.025, ms: -0.6 }, look: [0.7, 0.9] },
    N: () => { const n = nellHead({ x: 560, y: 860, k: 380, yaw: -34, roll: 10, pitch: 2, expr: { name: "calm", open: 1.05, ms: 0.9, wet: 1, red: 0.6 }, look: [-0.8, -0.1], fill: 1, tears: 0, t, plait: { side: "back", shoulder: "left" } }), g = `<path d="${curve([[400, 1190], [460, 1090], [560, 1060], [680, 1090], [750, 1200], [760, 1460], [380, 1460]])}" fill="${M.gown}" stroke="${E.ink}" stroke-width="7"/>`, e = n.at.lash, p = [e[0] + 6, e[1] + 240];
      const P = K.palmEdge(p, 380, { ang: 70, clay: 1 }), a = 160 * Math.PI / 180, W = [p[0] + Math.cos(a) * 209, p[1] + Math.sin(a) * 209], sv = CU.sleeve({ from: [-60, 1290], via: [90, 1330], to: W, k: 430, who: "tom" }).svg;
      const hd = { k: 500, yaw: 56, roll: -52, pitch: 0, stage: 3 }, m0 = roseHead({ x: 0, y: 0, ...hd, t }).at.mouth, R = roseHead({ x: p[0] + 10 - m0[0], y: p[1] + lerp(368, 352, u) - m0[1], ...hd, expr: { name: "hungry", mo: 0.09, mw: 1.1 }, look: [-0.3, -1], t, hair: { len: 2.4 } });
      return { under: g + n.back + lit(n.front, { ...MOON, sh: 14 }), over: `<g>${R.back + lit(R.front, { ...MOON, sh: 16, box: [-120, 300, 1320, 2200] })}</g>` + sv + P.svg + RC.tear({ mode: "hang", from: [e[0], e[1] - 6], to: e, u: 0.5 + 0.3 * u, k: 430, size: 54, t }) }; }, cam: [lerp(1.04, 1.16, u), [520, 1080]] }, t);
}
// 23: Nell's eyes
export function nellEyes(q, t) {
  UH.setDawn(q.dawn ?? 0); const H = UH.home("LIPS", t); UH.setDawn(0); const k = 1240, e = q.open;
  const pil = `<path d="${curve([[-140, 520], [200, 380], [640, 340], [1000, 420], [1240, 560], [1240, 2060], [-140, 2060]])}" fill="${M.pillow}" stroke="${E.ink}" stroke-width="10"/><path d="${curve([[-140, 1500], [300, 1640], [800, 1620], [1240, 1460], [1240, 2060], [-140, 2060]])}" fill="${M.pillowD}" opacity=".7"/>`;
  const h = nellHead({ x: 540, y: 1010, k, yaw: -6, roll: 8, pitch: 0, expr: { from: { name: "tearHeld", open: e, mo: q.mo ?? 0 }, to: q.asleep ? { name: "calm", open: 0, arc: -0.6, ms: 0.95, bi: 0.03, bo: -0.01, mw: 1.05, bl: 0.7 } : { name: "calm", open: 1.1, ms: 0.9, bi: 0.05, bo: -0.01, wet: 1, red: 0.6, mw: 1.05, bl: 0.7 }, u: q.smile }, look: q.look ?? [tk(e, [[0, 0], [1, -0.5]]), -0.1], fill: q.fill, talk: q.talk, blink: 1 - e, t, plait: { none: true, side: "back" } });
  const p = h.at.lash; return cam(q.cam, H.back + pil + h.back + lit(h.front, { ...MOON, sh: 26 }) + `<path d="${curve([[-140, 1720], [120, 1660], [420, 1700], [700, 1672], [1000, 1712], [1240, 1668], [1240, 2100], [-140, 2100]])}" fill="${M.qplum}" stroke="${E.ink}" stroke-width="11"/><path d="M-90 1752Q420 1770 700 1740T1170 1744" fill="none" stroke="${M.qcream}" stroke-width="7" stroke-dasharray="22 16"/>` + [[-60, M.qgold], [190, M.qblue], [440, M.qred], [690, M.qgreen], [940, M.qgold]].map(([a, c], i) => `<path d="M${a} ${1800 + (i % 2) * 10}h222v320h-222Z" fill="${c}" stroke="${M.qcream}" stroke-width="6" stroke-dasharray="18 12"/>`).join("") + (q.well > 0 ? RC.tear({ mode: "hang", from: [p[0], p[1] - 14], to: p, u: q.well, k: 900, size: lerp(40, 130, ease(q.well)), t }) : "") + (q.dawn ? dawnLight(q.dawn * 0.8) : ""));
}
// 24: one line from top to bottom: tear, hand, lips. The hand waits on its edge; it turns its palm up to catch the falling tear, and only then the hole is seen
function last(s, d, t) {
  const X = 560, yE = 330, yH = 850, yL = 1440, let_ = d - 1.5, f = lin(s, let_, let_ + 0.86), close = seg(s, let_ + 0.72, d - 0.12), H = (UH.setDawn(1), UH.home("LIPS", t, { candle: 0.75 })); UH.setDawn(0);
  const m0 = roseHead({ x: 0, y: 0, k: 900, yaw: 74, roll: -74, stage: 3, t }), n0 = nellHead({ x: 0, y: 0, k: 1000, yaw: -40, roll: 60, t }); const lp = n0.at.lash;
  const R = roseHead({ x: X - m0.at.mouth[0], y: yL - m0.at.mouth[1], k: 900, yaw: 74, roll: -74, stage: 3, expr: { name: "hungry", mo: lerp(0.1, 0.02, close), mw: 1.1 }, look: [-0.9, -0.3], t, hair: { len: 1.8 } });
  const N = nellHead({ x: X - lp[0], y: yE - lp[1], k: 1000, yaw: -40, roll: 60, expr: { name: "calm", open: 1.0, ms: 0.6, wet: 1, red: 0.6 }, look: [-0.4, 0.3], fill: 1, t, plait: { none: true, side: "back" } });
  const hv = 5 * slow(t, 0.5), up = seg(s, let_ - 0.02, let_ + 0.36), edge = up < 0.12, P = edge ? K.palmEdge([X, yH + hv], 640, { ang: 92, clay: 1 }) : K.palm([X, yH + hv], 640, { ang: 78, r: 74, clay: 1, curl: 0.3 }), a = ((edge ? 92 : 78) + 90) * Math.PI / 180, W = [X + Math.cos(a) * 640 * 0.55, yH + hv + Math.sin(a) * 640 * 0.55], sv = CU.sleeve({ from: [W[0] - 420, W[1] + (edge ? 130 : 190)], via: [W[0] - 200, W[1] + (edge ? 60 : 90)], to: W, k: 830, who: "tom" }).svg;
  const y0 = yE + 70, y = lerp(y0, yL + 6, f * f), tr = s < let_ ? RC.tear({ mode: "hang", from: [X, yE + 10], to: [X, yE + 20], u: 0.6 + 0.4 * lin(s, 0, let_), k: 900, size: lerp(112, 134, lin(s, 0, let_)), t }) : f < 1 ? RC.tear({ mode: "fall", from: [X, y0], to: [X, yL + 6], u: f, k: 900, size: 120, t }) : "";
  const flat = (g) => `<g transform="translate(0 ${r1(yH + hv)}) scale(1 ${edge ? 1 : r1(lerp(0.32, 0.58, up) * 100) / 100}) translate(0 ${r1(-yH - hv)})">${g}</g>`;   // the hand lies level in the air, seen a little from above
  const pan = tk(s, [[0, 330], [1.2, 0]]), z = lerp(1.18, 1.0, seg(s, 0, 1.4));
  const under = y > yH - 10 && s >= let_;      // the drop is behind the hand once it is in the hole: seen through it, then under it
  return `<rect x="-90" y="-90" width="1260" height="2100" fill="${mix(M.night, "#2a2466", 0.5)}"/>` + cam([z, [X, 900], 0, pan], H.back + R.back + lit(R.front, { ...MOON, sh: 24, box: [-120, -400, 1320, 2700] }) + (edge ? "" : flat(`<circle cx="${X}" cy="${r1(yH + hv)}" r="104" fill="#140c2c" opacity=".88"/>`)) + (under ? tr : "") + flat(sv + P.svg) + N.back + lit(N.front, { ...MOON, sh: 22, box: [-120, -900, 1320, 2700] }) + (under ? "" : tr)) + dawnLight(0.8) + dark(lin(s, d - 0.1, d - 0.02), "#000000");
}

export const HAS = [...Object.keys(S), ...Object.keys(HIDE)].map(Number);
export function draw(shot, t, x) { return (HIDE[shot] ?? S[shot])?.(t, x) ?? ""; }

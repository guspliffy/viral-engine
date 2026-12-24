// One drop, one coin (the Toyol): SCENES A (SA, 23 Dec 2026): shots 1, 2, 3, 5, 8, 9, 11, 13, 14, 34 = the monster and the foot. Spec: CLIP/SHOT-SPEC.md part A; times: CLIP/timing.json.
// ============================== USAGE ==============================
//   import * as A from "./legend-toy-scene-a.mjs";      A.draw(shot, t, x) -> svg of the whole frame body; t = board time, x = the kit of CLIP/board.mjs (colours and mood are set by the board).
//   One function per framing, a plain state in, a frame out:  bed(s) 1, 9, 11, 34   face(s) 2   floor(s) 3   side(s) 5   hand(s) 8   wall(s) 13   foot(s) 14.   Every number in s has a default; the moves of the shots are typed in DRAW below.
// Pure functions of (t, numbers).
import * as TY from "./legend-toy-look.mjs";
import * as TP from "./legend-toy-plan.mjs";
import * as TH from "./legend-toy-house.mjs";
import * as PR from "./legend-toy-props.mjs";
import * as T from "./folklore/cast/toyol.mjs";
import * as TK from "./folklore/cast/toyol-kit.mjs";
import * as TM from "./folklore/cast/toyol-moves.mjs";
import * as FT from "./folklore/cast/ty-feet.mjs";
import { mamaLying } from "./folklore/cast/ty-mama.mjs";
import { adiAt } from "./folklore/cast/ty-adi.mjs";
const { E, lerp, clamp } = TY, V = TP.VIEWS, f1 = (v) => Math.round(v * 10) / 10;
const lin = (t, a, b) => clamp((t - a) / (b - a)), sm = (t, a, b) => { const u = lin(t, a, b); return u * u * (3 - 2 * u); };
const over = (t, a, b, k = .08) => { const u = lin(t, a, b); return u >= 1 ? 1 : 1 - (1 - u) ** 3 * (1 - u * (1 + k * 20)); };   // settles with one small overshoot
const snap = (t, a, f = 4) => lin(t, a, a + f / 30);                                                                              // IT: no ease, dead stop
const swing = (t, a, w = 8, d = 2.6) => (t < a ? 0 : Math.sin((t - a) * w) * Math.exp(-(t - a) * d));                            // what hangs, after a stop
const cam = (o, inner) => `<g transform="${TP.cam(o?.z ?? 1, o?.at ?? [540, 960], o?.d ?? [0, 0], o?.rot ?? 0)}">${inner}</g>`;
export const shotIds = ["1", "2", "2b", "3", "5", "8", "9", "11", "13", "14", "34"];

// ---------------------------------------------------------------- BED: 1, 9, 11, 34
export function bed(s) {
  const t = s.t, B = V.BED, last = !!s.last, H = TH.room("BED", t, s.room ?? {}), F0 = { ...(last ? B.footMomLast : B.footMom0), ...(s.footAt ?? {}) };
  const f = FT.foot(last ? "heldLast" : "held", FT.spot(F0, { t, rim: { a: .8 }, glow: .7, ...s.foot })), fa = s.footAdi ? FT.foot("heldLast", FT.spot({ ...B.footAdiLast, ...(s.footAdiAt ?? {}) }, { who: "adi", t, rim: { a: .8 }, glow: .7, seed: 4, ...s.footAdi })) : null;
  const it = T.toyolFront({ ...(last ? B.toyLast : B.toyFrame0), t, coat: .55, ...s.toy });
  const m = mamaLying("bed", { ...B.heads.mom, yaw: undefined, t, rim: { side: 1, a: .7 }, turn: last, ...s.mom }), cm = PR.cover("BED", "mom", { from: 228, breath: Math.sin(t * 1.9) * .5, ...s.cover });
  const aP = last ? "turned" : "inBed", A0 = { ...(last ? { x: 116, y: 1034, k: 150 } : { x: 112, y: 1096, k: 185 }), ...s.adiAt }, a = adiAt(aP, t, (q) => ({ ...A0, t: q, seed: 2, rim: { side: -1, a: .7 }, ...s.adi }), s.adiHead ?? (() => ({}))), ca = PR.cover("BED", "adi", { from: last ? 228 : 246, breath: Math.sin(t * 2.2 + 1) * .5, ...s.coverAdi });
  // frame 0: the hem he holds over his nose, a piece of the same patchwork that runs down into the blanket on his legs; nothing of him shows below it
  const ne = last ? null : PR.noseEdge(A0.x + 8, A0.y + .17 * A0.k, 1.72 * A0.k, { h: 1.02 * A0.k, grips: [a.at.handL?.[0] ?? A0.x - 80, a.at.handR?.[0] ?? A0.x + 80].map((v) => (Array.isArray(v) ? v[0] : v)), wide: 1.12, t }), cid = TY.uid("a"), boy = `<clipPath id="${cid}"><path d="M-400 0H${last ? 420 : 400}V${f1(A0.y + (last ? 1.6 : .6) * A0.k)}H-400Z"/></clipPath><g clip-path="url(#${cid})">${a.back + a.front}</g>`;
  const L = s.lamp ?? {}, lm = PR.lamp(L.x ?? B.lamp.x, L.y ?? B.lamp.y, L.h ?? B.lamp.h, { t, flame: 1, ...L }), Bw = s.bowl ?? {}, bw = PR.bowl("mom", Bw.x ?? B.bowl.x, Bw.y ?? B.bowl.y, Bw.w ?? B.bowl.w, { coins: 0, t, ...Bw }), dr = (s.drops ?? []).map((d) => PR.coinDrop({ ...d, bowl: bw, t }));
  const feet = s.hideFoot ? "" : f.foot + (fa ? fa.foot : "") + (s.marksUnder ? f.marks : ""), arms = it.armsFront + it.under;
  const inner = H.out + H.back + it.back + it.armsBehind + it.head + H.mid
    + boy + ca.back + (last ? "" : ca.front) + (ne ? ne.front + a.hands : "") + m.back + m.front
    + (s.armsUnderCloth ? "" : arms) + cm.back + (s.armsUnderCloth ? arms : "") + feet + (last ? ca.front + a.hands : "") + cm.front + m.hands + it.over + (s.marksUnder ? "" : f.marks) + (fa ? fa.marks : "")
    + (s.top ?? "") + lm.svg + bw.back + dr.map((d) => d.svg).join("") + bw.front + dr.map((d) => d.over).join("") + H.front + H.light;
  return cam(s.cam, inner);
}
// ---------------------------------------------------------------- FACE: 2
export function face(s) {
  const t = s.t, W = V.FACE, H = TH.room("FACE", t, s.room ?? {}), it = T.toyolFace({ ...W.heads.toy, t, coat: .55, ...s.toy }), Bw = { ...W.bowl, ...s.bowl }, bw = PR.bowl("mom", Bw.x, Bw.y + Bw.w * .2, Bw.w, { coins: 0, t, ...s.bowl }), d = s.drop ? s.drop(it, bw) : null;
  return cam(s.cam, H.out + H.back + H.mid + it.svg + bw.back + (d?.svg ?? "") + bw.front + (d?.over ?? "") + H.front + H.light);
}
// ---------------------------------------------------------------- FLOOR: 3
export function floor(s) {
  const t = s.t, H = TH.room("FLOOR", t, s.room ?? {}), W = V.FLOOR, G = { x: 762, y: 942, len: 215, from: [1160, 935], ...s.footAt }, k = s.toy?.k ?? W.heads.toy.k, X = W.heads.toy.x, Y = W.heads.toy.y;
  const f = FT.foot("held", FT.spot(G, { t, glow: .6, rim: { a: .7 }, ...s.foot }));
  const it = T.toyolFront({ ...W.heads.toy, t, coat: .55, cloth: false, bodyDark: .72, footL: [X - .5 * k, Y + 1.02 * k], footR: [X + .56 * k, Y + 1.02 * k], kneeL: [X - 1.0 * k, Y - .92 * k], kneeR: [X + 1.02 * k, Y - .92 * k], armL: { to: [G.x - 10, G.y + 68], hand: "hold", turn: 8, elbow: .9, holds: true }, armR: { to: [G.x + 122, G.y + 84], hand: "hold", turn: 154, elbow: .7, holds: true }, ...s.toy });
  const hand = s.adiArm ? adiAt("reach", t, () => ({ k: 230, t, rim: { side: -1, a: .7 }, ...s.adiArm })).svg : "";
  return cam(s.cam, H.out + H.back + PR.contact(X, 1222, 250, 30, .9) + it.back + it.armsBehind + it.head + H.mid + it.armsFront + it.under + f.foot + it.over + f.marks + hand + (s.marble ? PR.marble(s.marble.x, s.marble.y, s.marble.r, { ...s.marble, t }) : "") + H.front + H.light);
}
// ---------------------------------------------------------------- SIDE: 5
export function side(s) {
  const t = s.t, H = TH.room("SIDE", t, s.room ?? {}), it = TM.toyolSide({ pose: "foot", x: 835, y: 835, k: 270, t, coat: .55, ...s.toy });
  const m = mamaLying("side", { ...V.SIDE.heads.mom, yaw: undefined, t, rim: { side: -1, a: .7 }, ...s.mom }), f = FT.foot("side", { ...FT.SPOTS.side, len: 172, y: 1096, t, glow: .9, rim: { a: .8 }, ...s.foot }), c = PR.cover("SIDE", "mom", { from: 236, to: 292, ...s.cover });
  return cam(s.cam, H.out + H.back + it.behind + H.mid + m.back + m.front + c.back + it.body + it.hands.farUnder + it.hands.under + f.svg + c.front + it.hands.farOver + it.front + it.hands.over + m.hands + H.front + H.light);
}
// ---------------------------------------------------------------- HAND: 8
export function hand(s) {
  const t = s.t, H = TH.room("HAND", t, s.room ?? {}), lm = PR.lamp(s.lampAt?.[0] ?? 760, s.lampAt?.[1] ?? 1690, s.lampH ?? 1300, { t, ...s.lamp }), h = T.toyolHead({ x: 275, y: 520, k: 500, yaw: 10, dark: .86, glint: 1, jaw: .2, t, ear: false, ...s.toy }), hd = T.toyolHand({ x: 540, y: 1400, h: 800, t, ...s.hand });
  return cam(s.cam, H.out + H.back + H.mid + `<rect width="1080" height="1920" x="0" y="0" fill="${E.ink}" opacity="${s.night ?? .45}"/>` + h.back + h.front + lm.svg + hd.svg + H.front + H.light);
}
// ---------------------------------------------------------------- WALL: 13
export function wall(s) {
  const t = s.t, W = V.WALL, H = TH.room("WALL", t, s.room ?? {}), sh = TM.toyolShadow({ x: 430, y: 1560, ceilingY: W.ceiling, t, ...s.shadow }), id = TY.uid("w"), w = s.window ?? [770, 1030, 1070, 1370];
  const a = adiAt("sideSleep", t, (q) => ({ x: 1080 - 575, y: 1478, k: W.heads.adi.k, t: q, seed: 2, ...s.adi }), s.adiHead ?? (() => ({}))), c = PR.cover("WALL", "adi", { ...s.cover }), j = PR.jar(W.jar.x, W.jar.y, W.jar.w, { h: W.jar.h, ...s.jar });
  const mir = (q) => `<g transform="translate(1080 0) scale(-1 1)">${q}</g>`;
  const r = s.arm ? TK.reach({ k: 210, coat: .8, t, ...s.arm }) : null;
  return cam(s.cam, H.out + H.back + `<clipPath id="${id}"><path clip-rule="evenodd" d="${H.wallClip}M${w[0]} ${w[1]}H${w[2]}V${w[3]}H${w[0]}Z"/></clipPath><g clip-path="url(#${id})">${sh.svg}</g>` + H.mid + mir(a.back + a.front) + c.back + c.front + mir(a.hands) + j.back + (r ? r.arm + r.hand.under : "") + j.front + (r ? r.hand.over : "") + H.front + H.light);
}
// ---------------------------------------------------------------- FOOT: 14
export function foot(s) {
  const t = s.t, W = V.FOOT, H = TH.room("FOOT", t, s.room ?? {}), f = FT.foot("front", { ...FT.SPOTS.front, t, rim: { a: .8 }, glow: .5, ...s.foot }), Bw = { ...W.bowl, ...s.bowl }, bw = PR.bowl("mom", Bw.x, Bw.y, Bw.w, { t, ...s.bowl }), dr = (s.drops ?? []).map((d) => PR.coinDrop({ ...d, bowl: bw, t }));
  const hs = (s.hands ?? []).map((q) => TK.reach({ k: 470, coat: .9, t, ...(typeof q === "function" ? q(f) : q) })), c = PR.cover("FOOT", "mom", { ...s.cover });
  return cam(s.cam, H.out + H.back + H.mid + hs.map((h) => h.arm + h.hand.under).join("") + f.foot + hs.map((h) => h.hand.over).join("") + f.marks + bw.back + dr.map((d) => d.svg).join("") + bw.front + dr.map((d) => d.over).join("") + H.front + H.light);
}

// ================================================================ the moves, shot by shot
const F0 = V.BED.footMom0, FM = V.BED.footMomLast, FA = V.BED.footAdiLast;
const HOLD_L = { to: [F0.x - 5, F0.y + 95], hand: "hold", turn: 8, elbow: 1, len: 1.46, holds: true }, HOLD_R = { to: [F0.x + 175, F0.y + 125], hand: "hold", turn: 172, elbow: .35, holds: true };
const DRAW = {
  1(t, x) {
    return bed({ t, cam: { z: 1 + .05 * sm(t, 0, x.t1 + .4), at: [F0.x, F0.y] },
      toy: { k: 430, coat: .55, glint: .7, spit: .35 + .65 * lin(t, .25, 1.5), chinY: lerp(1128, 1212, sm(t, .25, 1.55)), look: [-.25, 1], knees: [sm(t, .3, .8), sm(t, .75, 1.3)], armL: HOLD_L, armR: HOLD_R },
      footAt: { from: [880, 1305] }, foot: { drop: 1, tremble: .5 + .5 * sm(t, .4, 1.4) }, mom: { state: 0, expr: "asleep" },
      adiHead: (q) => ({ look: [lerp(.75, .85, sm(q, .75, .85)), lerp(.25, -.75, sm(q, .75, .85))], yaw: 34 }) });
  },
  "2b"(t, x) { return DRAW[2](t, x, { z: 1.5 + .05 * lin(t, x.t0, x.t1), at: [540, 1290], d: [0, -170] }); },      // the coin falls: jaw, coin, bowl fill the frame
  2(t, x, near = null) {
    const c = x.cues.coin1, jw = x.word("L02", 1), up = x.word("L02", 2), tip = c - .42 - .3;
    return face({ t, cam: near ?? { z: 1 + .04 * lin(t, x.t0, x.t1), at: [540, 900] },
      toy: { jaw: .2 * snap(t, jw, 5) - .06 * snap(t, c + .1, 5), coins: t < c - .42 ? 1 : 0, coinUp: t < up ? 0 : sm(t, up, up + .25), coinTip: lin(t, tip, tip + .3), glint: .35 + .65 * Math.max(sm(t, up + .2, up + .4) * (1 - sm(t, up + .8, up + 1.1)), sm(t, tip - .1, tip)), cheek: swing(t, x.t0, 9, 3) * .9 + swing(t, c - .4, 9, 3) * .6, look: [0, .3 + .7 * snap(t, tip + .2, 3)], spit: .25 },
      drop: (it, b) => { const o = { from: [540, 1190], bowl: b, slot: 0, t, t0: c - .42, dur: .42, settle: .68, shine: .8 }, d = PR.coinDrop(o); if (t < c - .42 || t >= c) return d;      // it lets go nearly on its edge and turns: edge, face, edge, face, edge
        const u = (t - c + .42) / .42; return { svg: "", over: TK.coin(d.x, d.y, b.w * PR.COIN_R, { turn: .44 + 2.02 * u, tilt: lerp(62, 100, u), shine: .3 + .6 * Math.abs(Math.cos((.44 + 2.02 * u) * Math.PI)) }) }; } });
  },
  3(t, x) {
    const K = x.cues.toks3, stop = x.t0 + 1.5, W = { points: [[150, 1010, 34], [300, 1240, 60], [470, 1480, 84], [560, 1592, 95]], t0: K[0] - .13, drop0: .13, first: K[1] - K[0], dur: stop - K[0] + .13, bounces: 3 }, m = PR.marbleRoll({ ...W, t });
    const at = (q) => { const p = PR.marbleRoll({ ...W, t: q }); return lerp(lerp(62, clamp((p.x - 560) / 9, -42, 0), snap(q, K[1], 4)), -24, snap(q, x.cues.look3 + .3, 5)); }, sn = snap(t, K[1], 4), eye = snap(t, x.cues.look3, 3);
    return floor({ t, cam: { z: 1.05 + .09 * lin(t, x.t0, x.t1), at: [560, 960] }, toy: { yaw: at(t), yawAt: at, pitch: lerp(lerp(20, 14, sn), 0, snap(t, x.cues.look3 + .3, 5)), jaw: .06, look: [lerp(lerp(.6, .1, sn), -1, eye), lerp(.8, -.45, eye)], glint: .5 }, marble: m,
      adiArm: { from: [-150, 900], to: [118, 930], hand: "fist", handTo: "open", u: sm(t, x.t0, x.t0 + .12), aim: 30 } });
  },
  5(t, x) {
    const b = Math.sin(Math.PI * sm(t, x.t0 + .1, x.t1 + .3));
    return side({ t, cam: { z: 1.22 + .06 * lin(t, x.t0, x.t1), at: [640, 1010], d: [-18, 216] }, toy: { x: 800, y: 772, k: 330, pitch: 22, jaw: .34, glint: .5, spit: .5, knees: [sm(t, x.t0 + .2, x.t0 + .5), sm(t, x.t0 + .8, x.t0 + 1.1)], armN: { to: [806, 1130], hand: "hold", ang: 190, bend: -.4, up: [1.02, 1.1] }, armF: { to: [640, 1140], hand: "flat", ang: 100, bend: .8 } }, mom: { expr: "calmEyesOpen", look: [0, -.4], breath: .4 + 1.8 * b, arm: "rest" }, cover: { breath: b, to: 280 }, foot: { x: 756, y: 1072, len: 215, from: [590, 1150], dots: 1 } });
  },
  8(t, x) {
    const a = snap(t, x.cues.f1, 5), b = snap(t, x.cues.f2, 5), duck = Math.exp(-Math.max(0, t - x.cues.f1) * 6) * (t >= x.cues.f1) + Math.exp(-Math.max(0, t - x.cues.f2) * 5) * (t >= x.cues.f2);
    return hand({ t, cam: { z: 1 + .05 * lin(t, x.t0, x.t1), at: [520, 900] }, lamp: { flicker: .35, flame: 1 - .42 * duck, lean: .07 * duck }, hand: { count: a + b } });
  },
  9(t, x) {
    const q = x.cues.three, n = q.filter((c) => t >= c).length, u = n ? snap(t, q[n - 1], 4) : 0;
    return bed({ t, cam: { z: 1.01 + .04 * lin(t, x.t0, x.t1), at: [620, 1150] }, room: { lamp: .5 }, lamp: { flame: .6 },
      toy: { k: 455, coat: .65, bodyDark: .5, glint: .6, jaw: .02 + .14 * snap(t, x.cues.coins9[0] - .5, 5), look: [-.1, .6], armL: { to: [196, 696], hand: n ? "count" + n : "count0", u, turn: -82, elbowAt: [252, 1128], side: 1, size: 1.4 }, armR: HOLD_R },
      foot: { dots: 3, state: 1 }, mom: { state: 1, yaw: 34, expr: "calmEyesOpen", look: [.6, 0] }, adiHead: () => ({ look: [.8, -.6], yaw: 34 }),
      bowl: { coins: 0 }, drops: x.cues.coins9.map((c, i) => ({ from: [536 + (i - 1) * 26, 1040], slot: i, t0: c - .4, dur: .4, settle: .6, seed: i + 1, shine: .8 })) });
  },
  11(t, x) {
    const C = x.cues, back = sm(t, x.t0 + .02, x.t0 + .5), W = lin(t, C.it, C.it + .5), into = sm(t, C.it + .48, C.pull - .04), pl = sm(t, C.pull, C.pull + 1), out = t < C.pull ? 1 - back : pl;
    const step = Math.abs(Math.sin(W * Math.PI * 3)) * (W < 1), hx = lerp(lerp(F0.x + 175, 765, W), 870, into), hy = lerp(F0.y + 125, 1335, W) - 38 * step - 25 * into, sl = (1 - out) * (F0.len * 1.25 + 150);
    // its left hand: still open where the foot was; rises as a closed hand while the other one pulls; then click click click click
    const up = sm(t, C.pull + .1, C.four - .06), n = clamp(Math.floor((t - C.four) / .1) + 1, 0, 4), u = clamp((t - C.four - (n - 1) * .1) / .1), L = { to: [lerp(F0.x - 5, 196, up), lerp(F0.y + 95, 696, up)], turn: lerp(8, -82, up), elbowAt: [lerp(236, 252, up), lerp(1070, 1128, up)], side: 1, size: lerp(1, 1.4, up) };
    return bed({ t, cam: { z: 1.01 + .05 * lin(t, x.t0, x.t1), at: [760, 1180] }, room: { lamp: .5 }, lamp: { flame: .5 }, marksUnder: true, armsUnderCloth: true, hideFoot: out < .03,
      toy: { k: 470, coat: .75, bodyDark: .55, glint: .5, jaw: .02, look: [lerp(-.1, .6, snap(t, C.it - .12, 3)), .7], armL: n > 0 ? { ...L, hand: "count" + n, u: n === 4 && t > C.four + .4 ? 1 : u } : { ...L, hand: "hold", poseTo: "count0", u: sm(t, C.pull + .1, C.pull + .45) },
        armR: t < C.pull ? { to: [hx, hy], hand: "hold", poseTo: "flat", u: snap(t, C.it - .1, 4), turn: lerp(lerp(148, 58, snap(t, C.it - .1, 5)), 26, into), elbow: .3, len: 1.5 } : { to: [F0.x + 175 + Math.min(230, sl), F0.y + 125], hand: "hold", turn: lerp(118, 148, sm(pl, .35, 1)), elbow: lerp(.05, .3, pl), len: 1.5 } },
      footAt: { x: F0.x + 150 * (1 - out), y: F0.y - 18 * (1 - out), from: [880 + 150 * (1 - out), 1305 - 18 * (1 - out)] }, foot: { dots: 3 + sm(t, x.t1 - .4, x.t1 - .25), state: 1, out, curl: .6 * (1 - out) }, cover: { lump: { u: into * (1 - sm(t, C.pull, C.pull + .5)), h: 13, far: 48 } },
      mom: { state: 1, yaw: 40 * sm(t, C.pull + .25, C.pull + .9), expr: { from: "calmEyesOpen", to: "shutTight", u: sm(t, C.pull + .5, C.pull + 1) }, look: [sm(t, C.pull + .1, C.pull + .25), lerp(0, .8, sm(t, C.it, C.it + .1) * (1 - sm(t, C.pull, C.pull + .2)))] }, bowl: { coins: 3 }, adiHead: () => ({ look: [.9, -.2], yaw: 34 }) });
  },
  13(t, x) {
    return wall({ t, cam: { z: 1.17 + .05 * lin(t, x.t0, x.t1), at: [560, 1800] }, shadow: { grow: lin(t, x.t0 + .05, x.t0 + 2.2), flecks: 1, a: .74 }, room: { lamp: .95 }, arm: { from: [1230, 1420], to: [935, 1632], pose: "rest", ang: 178, bend: -.6, side: -1, k: 250 } });
  },
  14(t, x) {
    const C = x.cues, go = sm(t, C.fifth + .02, C.fifth + 1.25), go2 = sm(t, C.fifth + .35, C.fifth + 1.6);
    return foot({ t, cam: { z: 1 + .1 * lin(t, x.t0, x.t1), at: [540, 1050] }, room: { dawn: .55 * sm(t, C.fifth, x.t1), lamp: lerp(.5, .2, sm(t, C.fifth, x.t1)) }, foot: { state: 2, dots: 4 + snap(t, C.fifth, 4) }, bowl: { coins: 4 }, drops: [{ from: [780, 300], slot: 4, t0: C.coin5 - .42, dur: .42, settle: .6, shine: 1 }],
      hands: [{ from: [-160, 1500], to: [lerp(480, -300, go2), lerp(1330, 1500, go2)], pose: "hold", ang: 0, bend: -.5 }, (f) => ({ from: [1210, 150], to: [lerp(f.at.toes[4][0] + 6, 1290, go), lerp(f.at.toes[4][1] - 12, 560, go)], pose: "poke", ang: 135, bend: 1, side: -1 })] });
  },
  34(t, x) {      // his foot fills the lower left of the close picture; the camera falls back: two feet, two drops, under the jaw. Both feet are frame 0's drawing, sole to us
    const C = x.cues, p = sm(t, C.pull34[0], C.pull34[1]), each = x.word("L29", 1), z = lerp(1.9 + .05 * lin(t, x.t0, C.pull34[0] + .1), 1, p) + .03 * lin(t, C.pull34[1] - .2, x.t1), at = [lerp(415, 540, p), lerp(1130, 960, p)], hold = sm(t, each, each + .12), A = { x: 378, y: 1368, len: 318 }, mx = 118 * (1 - sm(t, C.pull34[0], C.pull34[0] + 1.2)), O = { x: 702 + mx, y: 1368, len: 330 };      // hers stays out of the close picture until the camera falls back
    return bed({ t, last: true, cam: { z, at, d: [540 - at[0], 960 - at[1] + 45 * (1 - p)] },
      toy: { coat: 1, ears: 1, ceil: V.BED.beamY, jaw: .4 + .09 * snap(t, C.jaw34, 6), coins: 2, glint: .9, look: [lerp(-.6, 0, p), .8], bodyDark: .5, armL: { to: [A.x - 20, A.y + 104], hand: "hold", turn: 20, elbow: .5, len: 1.5, holds: true }, armR: { to: [O.x + 20, O.y + 104], hand: "hold", turn: 160 - mx * .1, elbow: .5, len: 1.5, holds: true } },
      footAt: { ...O, from: [955 + mx, 1310] }, footAdiAt: { ...A, from: [125, 1310] }, lamp: { y: 1800 }, bowl: { y: 1735 }, foot: { drop: 1, state: 1, glow: 1 }, footAdi: { drop: 1, glow: 1 }, mom: { x: 958, state: 1, hold, swallow: sm(t, each - .7, each - .3) * (1 - sm(t, each - .3, each)) }, adi: { breath: 1 - hold, grip: .4 + .6 * hold } });
  },
};
export const draw = (shot, t, x) => { const f = DRAW[shot]; if (!f) throw new Error(`scene a: no shot "${shot}"`); return f(t, x); };

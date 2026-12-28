// "La Cegua", shots 16-28. Opus 5.6, 29 Dec 2026. draw(shot, t, x), see scene a.
import * as CE from "./legend-ce-look.mjs";
import * as SE from "./legend-ce-set.mjs";
import * as MA from "./folklore/cast/ce-mare.mjs";
import * as HD from "./folklore/cast/ce-heads.mjs";
import * as PE from "./folklore/cast/ce-people.mjs";
import * as CG from "./folklore/cast/ce-cegua.mjs";
import { ride, girlAt, bigMare, mareEars, over, rp, FX, FY, FK } from "./legend-ce-scene-a.mjs";
const { C, L, INK, cv, brush, brushD, fillP, line, oval, clipTo, mix, lerp, clamp, hash, R1, ss, sm, glow, rect, cam, grp, K, hit, shake, L2, st, pen, g } = CE;
export const HAS = [16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28];
const D = {};
const HOLD = { claspAt: [.05, 1.62], L: { w: [-.52, 2.42], e: [-1.36, 1.95], pose: "hold", a: 14 }, R: { w: [.62, 2.46], e: [1.4, 2.0], pose: "hold", a: 166 } };
D[16] = (t, x) => {
  if (x.framing === "A") { const c = over(t, x.cue.close16[1], .3), k0 = rp(t, ...x.cue.close16); return ride(t, { gal: .12, run: t * 1.2, far: { x: 180, s: 1.6 }, z: lerp(1.0, 1.05, x.fu), ...HOLD, claspAt: [.05, lerp(1.72, 1.62, c)], hold: k0 > .3 ? 1 : 0, head: { expr: { from: "guilt", to: "tired", u: .4 }, yaw: 10, look: [.4, .7], pitch: 6 }, luz: { x: FX + 1.02 * FK, y: FY + .28 * FK, head: { expr: "small", tear: .5, look: [-.3, .3], blink: rp(t, x.t0 + 1.0, x.t0 + 1.3) } }, mare: { state: "calm" } }); }
  // the mare turns her head, smells the small foot and breathes softly
  const k = 330, br = Math.sin(clamp((t - x.cue.breath16) / 1.1) * Math.PI), tn = rp(t, x.f0 - .3, x.f0 + .7), b = SE.side({ t, dx: 300, fg: 0, wind: .2 }), ft = [330, 1190 + 6 * Math.sin(t * 1.7)];
  const sw = 7 * Math.sin(t * 1.7), sk = cv([[-200, 260], [470, 240], [560, 560], [575, 860], [540, 1010], [420, 1030], [300, 1000], [120, 1030], [-200, 1010]], [3, 4]), leg = brushD([[440, 960], [430 + sw * .5, 1110], [392 + sw, 1262]], [128, 108, 74]), fo = cv([[352 + sw, 1236], [430 + sw, 1240], [446 + sw, 1290], [520 + sw, 1318], [560 + sw, 1346], [548 + sw, 1372], [430 + sw, 1374], [360 + sw, 1350], [336 + sw, 1296]]);
  const foot = { body: line(leg + fo, 12) + fillP(fo, C.kid) + fillP(leg, C.kid) + clipTo(leg + fo, brush([[400, 960], [388 + sw * .5, 1110], [350 + sw, 1300]], [46, 40, 40], C.kidS) + brush([[360 + sw, 1366], [540 + sw, 1370]], [30, 20], C.kidS)) + [0, 1, 2, 3].map((q) => pen([[520 + sw - q * 17, 1322 - q * 3], [512 + sw - q * 17, 1346 - q * 2]], 5)).join("") + line(sk, 13) + fillP(sk, C.dress) + clipTo(sk, fillP(cv([[-200, 700], [300, 800], [440, 760], [600, 600], [640, 1100], [-200, 1100]]), C.dressS, .75) + pen([[200, 300], [240, 640], [180, 1000]], 12, C.dressS) + pen([[420, 300], [440, 640], [400, 1000]], 12, C.dressS) + brush([[500, 300], [540, 600], [545, 860]], [10, 24, 10], C.dressL, .8)) + pen([[-150, 985], [130, 1002], [300, 975], [420, 1002], [530, 985]], 5, C.stitch) }, hp = [lerp(1130, 1050, tn), lerp(760, 830, tn) + 5 * Math.sin(t * 1.6)];
  const H = MA.mareHead({ x: hp[0], y: hp[1], s: 720, a: lerp(20, 42, tn) + 2 * br, flip: true, state: { name: "calm", lid: lerp(.2, .75, tn), nos: .3 + .7 * br, ear: .7 }, t, bridle: true });
  const body = cv([[-200, 860], [200, 800], [620, 830], [900, 700], [1300, 560], [1300, 1900], [900, 1960], [300, 2000], [-200, 1980]]);
  return cam(540, 960, lerp(1.0, 1.06, x.fu), cam(540, 960, 1.4, b.back) + line(body, 14) + fillP(body, C.horse) + clipTo(body, fillP(cv([[-200, 1500], [300, 1560], [760, 1520], [1300, 1320], [1300, 2100], [-200, 2100]]), C.horseS) + brush([[-100, 900], [260, 850], [620, 880]], [16, 40, 10], C.horseL, .6)) + line(cv([[-200, 770], [420, 740], [500, 800], [470, 1130], [-200, 1150]], [1, 2, 3]), 12) + fillP(cv([[-200, 770], [420, 740], [500, 800], [470, 1130], [-200, 1150]], [1, 2, 3]), C.blanket ?? "#6e1f2e") + foot.body + H + grp(br * .55, oval(610, 1400, 100 * br, 44 * br, C.fogC) + oval(500, 1450, 66 * br, 30 * br, C.fogC)));
};
const winFig = (t, o = {}) => (q) => { const k = q.h * .34, x = q.x + (o.dx ?? 0) * q.w, y = q.y; const w = Math.sin(t * 6.5) * .16, A = (s) => brush([[x + s * k * .3, y - k * .9], [x + s * k * (.72 + w * s), y - k * 1.35], [x + s * k * (.62 + 1.6 * w * s), y - k * 1.95]], [k * .13, k * .11, k * .13], "#3a1c18"); return brush([[x, y + 2], [x, y - k * .6], [x, y - k * 1.05]], [k * .46, k * .4, k * .2], "#6b4310") + A(-1) + A(1) + oval(x, y - k * 1.42, k * .42, k * .46, "#2a1414") + oval(x - k * .4, y - k * 1.1, k * .1, k * .22, "#2a1414") + oval(x + k * .4, y - k * 1.1, k * .1, k * .22, "#2a1414"); };
const pov = (t, u, z, o = {}) => { const w = SE.way({ t, u, run: t * 1.2, inner: o.inner }); return cam(o.x ?? 540, o.y ?? 960, z, w.back) + mareEars(t, 6 * Math.sin(t * 3), o.ear ?? .8, { y: 1800 }); };
D[17] = (t, x) => {
  if (x.framing === "A") return ride(t, { gal: .12, run: t * 1.2, z: lerp(1.52, 1.6, x.fu), at: [600, 700], ...HOLD, head: { expr: { from: "tired", to: "asks2", u: rp(t, x.voEnd("L16") - .3, x.voEnd("L16") + .1) }, yaw: 16, pitch: 4, look: [lerp(.2, .85, rp(t, x.at("L16") + .3, x.at("L16") + .7)), .1] }, faceOver: true, luz: { x: FX + .92 * FK, y: FY + .24 * FK, k: 240, head: { expr: "begs", talk: x.talk("L16", t), roll: -18, yaw: -20, look: [-.6, -.1] } }, mare: { state: "calm" } });
  return pov(t, lerp(.36, .42, x.fu), lerp(1.0, 1.06, x.fu));
};
D[18] = (t, x) => {
  if (x.framing === "A") return pov(t, lerp(.62, .68, x.fu), lerp(1.05, 1.22, x.fu), { inner: winFig(t), x: 480, y: 940, ear: lerp(.8, .3, x.fu) });
  return ride(t, { gal: .1, run: t, z: lerp(2.0, 2.1, x.fu), at: [640, 660], ...HOLD, head: { expr: "dread", yaw: 14, look: [.5, 0] }, faceOver: true, luz: { x: FX + .92 * FK, y: FY + .24 * FK, k: 240, head: { expr: { name: "begs", open: 1.3 }, talk: x.talk("L18", t), roll: -16, yaw: -14, look: [-.35, 0] } }, mare: { state: "refuse" } });
};
D[19] = (t, x) => {
  const dn = rp(t, x.cue.down19, x.cue.down19 + .5);
  if (x.framing === "A") return ride(t, { gal: 0, z: lerp(1.5, 1.62, x.fu), at: [470, 640], ...HOLD, head: { expr: "dread", yaw: -4, look: [-.1, -.1], pitch: -3 }, luz: { x: FX + 1.0 * FK, y: FY + .3 * FK, head: { expr: "begs", look: [-.4, .1] } }, mare: { state: "refuse" } });
  return ride(t, { gal: 0, z: lerp(1.62, 2.25, dn), at: [lerp(470, 450, dn), lerp(640, 1010, dn)], ...HOLD, L: { w: [-1.0, 1.95], e: [-1.45, 2.1], pose: "hold", a: 20 }, R: { w: [1.1, 2.05], e: [1.48, 2.2], pose: "hold", a: 160 }, head: { expr: "dread", yaw: -2, pitch: lerp(-3, 24, dn), look: [0, lerp(-.1, .9, dn)] }, luz: { x: FX + 1.0 * FK, y: FY + .3 * FK, head: { expr: "small" } }, mare: { state: "refuse", ...{} } });
};
D[20] = (t, x) => {
  const c = x.cue, n = { A: 0, B: 1, C: 2 }[x.framing];
  if (n !== undefined) { const u = rp(t, c.open20[n], c.open20[n] + .5); const o = c.open20.map((v) => rp(t, v, v + .5)), tr = .008 * Math.sin(t * 23), q = [o[0], o[1], o[2]];   // A his left hand opens her one hand, B the other, C both are open and slide away
    const Lw = [lerp(-.62, -.5, o[0]) - .42 * o[2], lerp(1.98, 1.9, o[0]) + .1 * o[2] + tr], Rw = [lerp(1.02, .78, o[1]) + .4 * o[2], lerp(2.05, 1.96, o[1]) + .08 * o[2] - tr];
    return ride(t, { gal: 0, z: [3.3, 3.3, 2.3][n] * lerp(1, 1.05, x.fu), at: [[400, 1085], [500, 1095], [450, 1060]][n], claspAt: [.05, 1.62], luzU: [o[1], o[0]], luzApart: o[2], L: { w: Lw, e: [-1.45, 2.3], pose: "claw", a: -34 }, R: { w: Rw, e: [1.5, 2.35], pose: "claw", a: 214 }, head: { expr: "guilt", pitch: 24 }, luz: { x: FX + 1.0 * FK, y: FY + .3 * FK, head: { expr: "small" } }, noMare: true }); }
  // she stands on the road and looks up at him. She didn't fight him
  const b = SE.side({ t, dx: 700, fg: .2, wind: .2 }), k = 150, m = MA.mareSide({ x: 470, y: 960, k, t, gait: "stand", state: "listen", back: .0 }), q = m.at.seat, dn = rp(t, c.set20, c.set20 + .9), p = PE.tomasSide({ seat: q, k, lean: -24, t, hat: false, near: { w: [q[0] + lerp(200, 150, dn), q[1] + lerp(70, -60, dn)], pose: "hold" }, head: { expr: "guilt", yaw: 78, pitch: 20, look: [.4, .8] } });
  return cam(lerp(560, 600, x.fu), 1010, lerp(1.1, 1.17, x.fu), b.back + m.back + p.svg + m.front + glow(720, 1330, 330, L.win, .22) + SE.flies({ x: 760, y: 1200, rx: 250, ry: 300, n: 9, t }) + PE.luzStand({ x: 700, y: 1660, k: 118, yaw: -38, t, shiver: .3, armL: "hang", armR: "hang", head: { expr: "small", yaw: -40, pitch: -18, look: [-.4, -.5] } }).svg + b.front);
};
D[21] = (t, x) => {
  if (x.framing === "A") return cam(550, 1170, lerp(1.24, 1.3, x.fu), girlAt(t, { k: 112, y: 1530, g: { armL: "hang", armR: "hang" }, head: { expr: "small", pitch: -6, talk: x.talk("L21", t) } }));
  const b = SE.bend({ t, fogA: .4 }); return cam(540, 960, lerp(1.0, 1.07, x.fu), cam(560, 1180, 1.9, b.back) + glow(540, 960, 760, L.win, .22) + SE.flies({ x: 540, y: 800, rx: 520, ry: 600, n: 12, t, r: 9 }) + PE.luzStand({ x: 540, y: 900 + 4.15 * 410, k: 410, t, shiver: .9, armL: "hang", armR: "hang", head: { expr: "begs", talk: x.talk("L21", t), pitch: -8, look: [0, -.4] } }).svg);
};
D[22] = (t, x) => {
  const c = x.cue;
  if (x.framing === "A") { const go = Math.max(0, t - c.go22), kk = over(t, c.kick22, .2) * (1 - rp(t, c.kick22 + .3, c.kick22 + .6)), k2 = over(t, c.kick22 + .55, .2) * (1 - rp(t, c.kick22 + .8, c.kick22 + 1.05)), kick = Math.max(kk, k2), dx = 200 + 420 * go * go, b = SE.side({ t, dx, fg: .55, wind: .25 }), k = 112, mv = go > .05, m = MA.mareSide({ x: 700 - 24 * kick, y: 1110, k, t, gait: mv ? "walk" : "brace", ph: go * 1.1, back: mv ? 1 - rp(go, .1, .7) : 1, state: "refuse", trem: .3 }), q = m.at.seat, p = PE.tomasSide({ seat: q, k, lean: -8 - 9 * kick, t, hat: false, kick, near: { w: [q[0] + 130, q[1] - 100], pose: "hold" }, head: { expr: "grit", yaw: 86, pitch: 6 } }), gx = 150 - (dx - 200);
    return cam(540, 1060, lerp(1.08, 1.14, x.fu), b.back + glow(gx, 1300, 260, L.win, .2) + SE.flies({ x: gx, y: 1250, rx: 220, ry: 260, n: 8, t }) + PE.luzStand({ x: gx, y: 1640, k: 88, yaw: 36, t, shiver: .6, armL: "hang", armR: "reach", head: { expr: "begs", yaw: 40, pitch: -10, talk: .4 + .4 * Math.sin(t * 9) } }).svg + m.back + p.svg + m.front + b.front); }
  // he rides, she calls, she gets smaller
  const d = x.fs, z = lerp(2.4, 6.5, clamp(d / 1.5)), k = 330 / z, G = PE.luzStand({ x: 800 - 100 * clamp(d / 1.5), y: 800 + 1250 / z, k, t, shiver: .4, armL: "reach", armR: "reach", head: { expr: "begs", talk: .5 + .5 * Math.sin(t * 8) } });
  return ride(t, { gal: .5, run: t * 3, z: lerp(1.16, 1.22, x.fu), at: [520, 860], behind: SE.flies({ x: 760, y: 1000, rx: 200, ry: 160, n: 9, t }) + G.svg, L: { w: [-.5, 1.95], pose: "hold", a: 10 }, R: { w: [.6, 2.0], pose: "hold", a: 170 }, head: { expr: { from: "guilt", to: "stare", u: .3 }, tear: .3, yaw: 2, pitch: 6, look: [0, .2] }, mare: { state: "refuse", look: [-1, 0] } });
};
const YD = (t, o = {}) => { const b = SE.yard({ t }), h = SE.house(790, 1480, 560, { t, inner: o.inner }), k = o.k ?? 92, m = MA.mareSide({ x: o.x ?? 200, y: 1190, k, t, gait: "brace", state: "panic", trem: 1, ...(o.mare ?? {}) }), q = m.at.seat, p = PE.tomasSide({ seat: q, k, lean: o.lean ?? 8, t, hat: false, near: { w: [q[0] + 120, q[1] - 90], pose: "hold" }, head: { expr: "asks2", yaw: 84, ...(o.head ?? {}) } }); return b.back + h.svg + m.back + p.svg + m.front + b.front; };
D[23] = (t, x) => {
  if (x.framing === "A") { const s = over(t, x.cue.door23, .3), [a] = shake(t, 2); return cam(lerp(545, 565, x.fu) + a, 1090, lerp(1.06, 1.14, x.fu), YD(t, { x: lerp(60, 185, s), lean: lerp(-14, 8, s), mare: { neck: 26, nod: -10 * hit(t, x.cue.door23 + .2, .3) }, inner: winFig(t * .001) })); }
  return cam(540 + shake(t, 3)[0], 960, lerp(1.0, 1.1, x.fu), SE.sky({ hz: 1250, t, seed: 15 }) + rect(-100, 1250, 1300, 900, C.gD) + glow(1100, 900, 1000, L.win, .5) + bigMare(t, { k: 560, at: [330, 640], state: { name: "panic", look: [.9, 0] }, gait: "brace", trem: 1, neck: 24, nod: 3 * Math.sin(t * 17) }) + glow(1120, 760, 700, L.win, .3));
};
// the window, close. h = opts of her head, u = the wrong smile
const BX = 540, BY = 905, BK = 372;
function window_(t, o = {}) {
  const H = HD.head({ who: "luz", x: BX, y: BY, k: BK, t: 0, yaw: 0, ...(o.head ?? {}) }), k = BK, dr = cv([[BX - .3 * k, BY + .36 * k], [BX + .3 * k, BY + .36 * k], [BX + .66 * k, BY + .62 * k], [BX + .8 * k, BY + 1.3 * k], [BX + .8 * k, BY + 2 * k], [BX - .8 * k, BY + 2 * k], [BX - .8 * k, BY + 1.3 * k], [BX - .66 * k, BY + .62 * k]]);
  const inner = H.back + line(dr, 12) + fillP(dr, C.dress) + clipTo(dr, fillP(cv([[BX - 1 * k, BY + .4 * k], [BX - .4 * k, BY + .5 * k], [BX - .5 * k, BY + 2 * k], [BX - 1 * k, BY + 2 * k]]), C.dressS, .8) + pen([[BX - .3 * k, BY + .56 * k], [BX, BY + .72 * k], [BX + .3 * k, BY + .56 * k]], 9, C.stitch)) + H.front + (o.u ? CG.wrongSmile({ at: H.at, k, u: o.u, t, talk: o.talk ?? 0 }) : "");
  const W = SE.wall({ t, green: o.green ?? 0, inner }); return W.back + W.sill + (o.onSill ?? "") + W.pot + W.light;
}
const LATE = { expr: { name: "late", bl: 0 }, blink: 0, look: [0, .1], pitch: 0 };
D[24] = (t, x) => { const pb = rp(t, x.t0 + 1.0, x.t1); return cam(540, lerp(1000, 985, x.u), lerp(1.08, 1.16, x.u), window_(t, { head: { ...LATE, talk: x.talk("L24", t), roll: 3 } })) + mareEars(t, 40 + 90 * pb + 5 * Math.sin(t * 24), .15, { x: 420, y: 1790, s: 1.05 }); };
D[25] = (t, x) => {
  if (x.framing === "A") { const l = Math.sin((t - x.t0) * 9) * 7 * hit(t, x.t0 + .1, .9); return ride(t, { gal: 0, z: lerp(1.42, 1.5, x.fu), at: [455, 700], dy: l, head: { expr: "relief", talk: x.talk("L25", t), roll: -3 + l * .3, yaw: -10, look: [-.4, 0] }, top: glow(-40, 700, 900, L.win, .35), L: { w: [-.5, 1.9], pose: "hold", a: 10 }, R: { w: [.6, 1.95], pose: "hold", a: 170 }, mare: { state: "panic", trem: 1 } }); }
  return cam(590 + shake(t, 1.5)[0], 1130, lerp(1.16, 1.24, x.fu), YD(t, { x: 185, lean: 0, head: { expr: "relief", talk: x.talk("L25", t) }, mare: { neck: 30, nod: 4 * Math.sin(t * 15), state: "panic" }, inner: winFig(0) }));
};
D[26] = (t, x) => {
  const c = x.cue;
  if (x.framing === "B") { const u = rp(t, c.face26, c.face26 + .5), b = SE.yard({ t }), T = PE.tomasFront({ x: 520, y: 800, k: 560, t, hat: false, L: null, R: null, head: { expr: { from: { name: "relief", ms: .5, tear: 0 }, to: "terror", u: .85 * u }, yaw: lerp(-6, -10, u), pitch: 10, look: [-.2, lerp(.6, .95, u)], light: 1 } }); return cam(540, 940, lerp(1.0, 1.08, x.fu), cam(300, 1100, 1.3, b.back) + T.svg + glow(-60, 1000, 1000, L.win, .4)); }
  // the sill from close: a small hand opens, the seeds roll out
  const op = rp(t, c.seeds26[0] - .1, c.seeds26[0] + .35), lamp = L.win, sy = 1120, bk = rect(-100, -100, 1300, 1300, mix("#c87a20", INK, .35)) + glow(860, 420, 900, lamp, .8) + Array.from({ length: 6 }, (_, i) => pen([[60 + i * 200, -50], [66 + i * 200, sy]], 6, mix("#c87a20", INK, .6), .6)).join("");
  const dress = cv([[120, -100], [960, -100], [1040, 420], [1060, sy + 30], [60, sy + 30], [80, 420]]), pl = CE.poly([[-100, sy], [1200, sy], [1200, 1560], [-100, 1560]], mix(C.sillL, lamp, .4), 12) + rect(-100, 1560, 1300, 140, C.sill) + rect(-100, 1556, 1300, 10, INK) + rect(-100, 1700, 1300, 400, C.wall) + rect(-100, 1700, 1300, 60, INK, .35) + [1190, 1300, 1420, 1500].map((y, i) => pen([[-60, y], [300 + 100 * i, y + 14], [1160, y - 6]], 7, C.sillS)).join("");
  const wr = [760, 1130 - 20 * op], sl = brushD([[1010, 120], [1060, 700], [wr[0] + 60, wr[1] - 40]], [330, 330, 250]), cu = brushD([[wr[0] + 116, wr[1] - 76], [wr[0] + 30, wr[1] - 18]], [270, 262]);
  const H = PE.lHand({ x: wr[0], y: wr[1], a: 164, S: 470, pose: "fist", pose2: "open", u: op, flip: true }).svg;
  let sd = ""; for (let i = 0; i < 15; i++) { const s0 = c.seeds26[i % 3] + .1 * hash(i * 1.7), u = clamp((t - s0) / (1.0 + .7 * hash(i * 3.1))); if (u <= 0) continue; const e = 1 - (1 - u) ** 2.2, tx = 90 + 640 * hash(i * 2.3), ty = 1250 + 270 * hash(i * 4.1), px = lerp(470, tx, e), py = lerp(1190, ty, e) - 40 * Math.abs(Math.sin(u * 9)) * (1 - u); sd += oval(px + 8, py + 20, 26, 9, INK, .35) + PE.seed(px, py, 22 + 4 * hash(i)); }
  return cam(540, lerp(1000, 1060, x.fu), lerp(1.0, 1.08, x.fu), bk + line(dress, 14) + fillP(dress, C.dress) + clipTo(dress, fillP(cv([[60, -100], [330, -100], [260, 500], [300, 1200], [0, 1200]]), C.dressS) + pen([[620, -100], [600, 500], [640, 1150]], 9, C.dressS)) + pl + line(sl, 14) + fillP(sl, C.dress) + clipTo(sl, brush([[900, 100], [930, 700], [wr[0], wr[1] - 100]], [120, 130, 90], C.dressS)) + H + line(cu, 14) + fillP(cu, C.dressS) + sd);
};
D[27] = (t, x) => { const c = x.cue, u = K([[c.smile27[0], 0], [c.smile27[0] + .7, .3], [lerp(...c.smile27, .6), .55], [c.smile27[1], 1]], t), z = lerp(1.2, 1.62, ss(x.u)); return cam(lerp(540, 545, x.u), lerp(970, 930, x.u), z, window_(t, { green: ss(x.u * 1.2), u, talk: .6 * x.talk("L27", t), onSill: Array.from({ length: 11 }, (_, i) => PE.seed(330 + 470 * hash(i * 2.3), 1286 + 26 * hash(i * 3.7), 10)).join(""), head: { ...LATE, expr: { name: "late", bl: 0, open: 1.06 + .3 * u, mo: 0, te: 0 }, roll: lerp(3, 15, ss(u)) } })); };
D[28] = (t, x) => cam(560, 1090, lerp(1.2, 1.26, x.u), girlAt(t, { x: 640, y: 1240, k: 40, fogA: .5, flies: 3, fa: .6, g: { armL: "hug", armR: "hug" }, head: { expr: "small", talk: x.talk("L28", t) } }));
export const draw = (n, t, x) => D[n](t, x);

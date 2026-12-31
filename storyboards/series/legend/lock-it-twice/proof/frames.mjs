// Lock it twice: EVERY PICTURE PUT TOGETHER ONCE (task K, 25 Dec 2026): one working call per shot of timing.json, the scene writers' starting point; board.mjs shows these until a shot is built.
//   node storyboards/series/legend/lock-it-twice/proof/frames.mjs <NAMES | ALL | A | B | C> out.jpg [columns 4] [width 290]        prints KB and mean luminance (%) of every frame; env FULL=1 = no labels
// F["S" + shot] = [mood args of LB.mood, () => svg]; second states: S3aB, S7B ... Order inside each call = the layer order that works. Numbers that differ from legend-l2-plan.mjs are better ones: keep them.
import { createRequire } from "node:module";
const R = new URL("../../../../../tools/svg2d/lib/", import.meta.url).href;
const [LB, L2, HS, PR, DG, AD, TW, WO, B, MA, O, I, RM, LK] = await Promise.all(["legend-lb-look", "legend-l2-plan", "legend-lb-house", "legend-lb-props", "legend-l2-dogs", "folklore/cast/l2-adults", "folklore/cast/l2-twin", "folklore/cast/l2-wolf", "folklore/cast/lb-boys", "folklore/cast/lb-mama", "legend-l2-out", "legend-l2-in", "legend-l2-room", "legend-l2-lock"].map((f) => import(R + f + ".mjs")));
export const MODS = { LB, L2, HS, PR, DG, AD, TW, WO, B, MA, O, I, RM, LK };
const { E, M } = LB, V = L2.VIEWS, { out } = O, { inn, bareFeet } = I, { room2 } = RM, { house } = HS, { wolf2 } = WO, { who, pair, keyHand } = AD, T = 1;
const twin = (view, t = T, o = {}) => TW.who("twin", null, t, view, o);
// lights: one rim per person, side = where the light stands
export const moonR = { side: 1, col: E.moonRim, a: 0.7 }, moonL = { side: -1, col: E.moonRim, a: 0.7 }, lampL = { side: -1, col: E.rim, a: 0.7 }, lampR = { side: 1, col: E.rim, a: 0.7 };
export const inMood = (g) => ["cold", "lamp", LB.clamp(g) * 0.9];     // = I.inMood(g), as arguments
const all = (S, mid, over = "") => S.back + S.mid + mid + S.front + over + S.light, lan = (o, burn = 1) => PR.lantern({ ...o, burn, pool: 0 }), near = (z, p, d, s) => `<g transform="${L2.cam(z, p, d)}">${s}</g>`, pt = (p) => (Array.isArray(p) ? p : [p.x, p.y]);

// ================================================================ PART A: outside
const s1 = (push, t = T) => { const S = out("BARN", t), n = twin("BARN", t, { push, rim: moonR }), b = B.who("bruno", null, t, "BARN", { reach: push, rim: moonR, ...(push > 0 ? { grips: { L: [LB.lerp(845, 775, push), LB.lerp(1420, 1100, push)] }, hands: { L: { elbow: [0.2, 1.2, 1.4], z: 0.6 } } } : {}) }); return all(S, b.svg + n.svg); };
const s2 = (take, nod = 0, t = T) => { const S = out("KEYF", t), n = twin("KEYF", t, { take, nod, rim: moonR }); return all(S, n.svg + (take > 0 ? B.takeHand({ take, t }).svg : "")); };
const s3a = (a, dust = 0, t = T) => { const S = out("SWING", t, { a, dust }), n = twin("SWING", t, { sad: 1, rim: moonL }); return S.back + (a > 40 ? n.svg : "") + S.mid + S.front + S.light; };
const s3b = (turn, bolts, t = T) => { const S = out("LOCKB", t, { bolts, key: null }); return all(S, "", keyHand({ who: "bruno", turn, t }).svg); };
const s4a = (cord, t = T) => { const S = out("MAMAKEY", t, { lamp: 1 }), l = lan(V.MAMAKEY.lantern), p = pair("MAMAKEY", t, { cord, rim: moonL }); return S.back + S.mid + l.back + l.front + p.svg + S.front + S.light; };
const s4b = (o, set = {}, t = T) => { const S = out("MAMAC", t, set); return all(S, who("mama", null, t, "MAMAC", { rim: moonL, ...o }).svg); };
const s4c = (o, t = T) => all(out("BRUNOC", t), pair("BRUNOC", t, { rim: moonL, ...o }).svg);
const s7 = (peek, t = T) => { const S = out("VIGIL", t), l = lan(V.VIGIL.lantern), d = DG.dogs2(t, { mode: "sit", at: [{ x: 100, y: 1665, k: 0.95 }, { x: 292, y: 1500, k: 0.78 }] }), b = who("bruno", null, t, "VIGIL", { x: 600, peek, rim: lampR }); return S.back + S.mid + d.svg + b.svg + l.back + l.front + S.front + S.light; };
const s8 = (o, f, t = T) => { const S = out("GAPB", t), l = lan(V.GAPB.lantern), b = who("bruno", null, t, "GAPB", { x: 880, y: 800, k: 345, rim: lampR, ...o }); return S.back + TW.fingersOut({ ...V.GAPB.fingers, x: 275, w: 300, t, ...f }).svg + S.mid + b.svg + l.back + l.front + S.front + S.light; };
const s9 = (o, f, t = T) => { const S = out("BEND", t), l = lan(V.BEND.lantern), b = who("bruno", null, t, "BEND", { rim: lampR, ...o }); return S.back + TW.fingersOut({ ...V.BEND.fingers, w: 300, t, ...f }).svg + S.mid + b.svg + l.back + l.front + S.front + S.light; };
const sArm = (arm, back = "", over = "", t = T) => { const S = out("ARM", t); return S.back + back + arm + S.mid + over + S.front + S.light; };
const s11 = (o, t = T) => { const S = out("KEYCH", t), d = DG.dogsFar(t, S.at("dogs")); return all(S, d.svg + who("bruno", null, t, "KEYCH", { rim: moonR, ...o }).svg); };
const s12 = (d, set = {}, t = T) => { const S = out("DOGS", t, set), D = DG.dogs2(t, { at: [{ x: 575, y: 1590, k: 1.25 }, { x: 800, y: 1435, k: 0.92 }], ...d }), b = who("bruno", null, t, "DOGS", { x: 50, y: 850, rim: moonR }).svg; return S.back + S.mid + D.back + (d.mode === "run" ? b + D.front : D.front + b) + S.front + S.light; };

// ================================================================ PART B: the house, the yard
const s5 = (n, t = T) => { const S = room2("GLIDE", t, { x: L2.bedPan(n) }); return all(S, ""); };
const s6b = (o, t = T) => { const y = who("mama", null, t, "TWINH", { rim: lampR, ...o }), S = room2("TWINH", t, { blanket: y.at.blanket }), n = twin("TWINH", t, { rim: lampL, smile: o.kiss ?? 0 }); return S.back + n.svg + S.mid + y.back + y.hands + S.front + S.light; };
const s13a = (t = T) => { const S = room2("FORE", t), n = twin("FORE", t, { rim: lampR, stripe: false }), m = who("mama", null, t, "FORE", { rim: lampR, wrist: pt(n.at.wrist) }); return S.back + m.back + n.back + S.mid + n.arm + m.front + S.front + S.light; };
const hold = (u, close, cuff, t = T) => { const S = room2("HOLD", t), h = AD.mamaHands(u > 0 ? { x: 445, y: 1080, k: 305, t, tight: u } : { t, stroke: cuff }), w = wolf2("hand", { t, u, close, cuff, k: u > 0 ? 540 : 420, around: h.at.her }); return S.back + h.under + w.back + S.mid + h.over + w.front + w.claws + S.front + S.light; };
const s14a = (t = T) => all(room2("LOOKS", t), who("mama", null, t, "LOOKS", { rim: lampR }).svg);
const s15 = (u, grab, run, t = T) => { const p = pair("RUN", t, { grab, bruno: { run, rim: lampR }, mama: { rim: lampR } }), w = wolf2("unfold", { t, u, hold: pt(p.at.mama.held) }), S = house("RUN", t, { inside: w.back + w.front }); return S.back + S.mid + p.mama + w.claws + S.front + p.bruno + S.light; };
const s16a = (o = {}, w0 = {}, t = T) => { const m = who("mama", null, t, "OVER", { rim: lampR, ...o }), w = wolf2("over", { t, slide: 1, dark: 0.1, sleeve: pt(m.at.sleeve), ...w0 }), S = house("OVER", t, { inside: w.back + w.front }); return S.back + S.mid + w.edge + m.svg + w.claws + S.front + S.light; };
const s16b = (open, pull, tear, t = T) => { const S = room2("GRIP", t), a = AD.sleeveArm({ pull, tear, t, rim: lampR }), w = wolf2("grip", { t, open, band: tear > 0.34 ? 1 : 0, swing: tear > 0.34 ? 15 : 0 }); return S.back + S.mid + w.back + a.under + w.front + a.over + S.front + S.light; };
const s17 = (u, split, w0, p0 = {}, down = 0, t = T) => { const S = out("YARD", t, { split }), w = wolf2("yard", { t, u: 1, ...w0 }), p = pair("YARD", t, { u, rim: moonL, mama: { dx: -60 }, bruno: { dx: 70 }, ...p0 }); return S.back + w.back + S.mid + w.shadow + w.front + `<g transform="translate(0 ${down})">${p.svg}</g>` + w.claws + S.front + S.light; };

// ================================================================ PART C: the barn door and inside
const s18 = (u, o, bolts = [1, 1], t = T) => { const S = out("KEYMISS", t, { bolts, key: null }), e = wolf2("eyesNear", { t, u }), p = pair("KEYMISS", t, { rim: moonR, ...o }); return S.back + S.mid + e.front + p.svg + S.front + S.light; };
const s19a = (gap, o = {}, t = T) => { const S = inn("FALLIN", t, { gap, gold: 0.5 }), b = who("bruno", null, t, "FALLIN", { x: 660, pull: 1.2 - gap, handle: pt(S.at("edge")), rim: lampL }), m = who("mama", null, t, "FALLIN", { rim: lampL }), n = twin("FALLIN", t, { u: 1, rim: lampL, ...o }); const h = PR.strawHeap({ x: 860, y: 1720, w: 520, h: 300, seed: 7 }); return S.back + S.mid + b.svg + h.back + n.back + m.back + n.front + m.front + S.front + S.light; };
const s19b = (o, turn, t = T) => { const S = inn("LOCKIN", t, o), H = V.LOCKIN.hole; return all(S, keyHand({ who: "bruno", turn, x: H.x, y: H.y, k: 360, t }).svg); };
const feet = (o = {}, t = T) => V.GAPIN.feet.map((f) => bareFeet({ ...f, t, ...o }).svg).join("");
const s20a = (w, f = {}, t = T) => { const S = inn("GAPIN", t); return S.back + wolf2("feel", { t, ...w }).front + S.mid + S.front + feet(f, t) + S.light; };
const s21a = (gold, creep, f = {}, t = T) => { const S = inn("GAPIN", t, { gold, creep }); return S.back + S.mid + S.front + feet(f, t) + S.light; };
const hud = (gold, o = {}, n0 = {}, t = T) => { const S = inn("HUDDLE", t, { gold }), rim = gold > 0.3 ? lampL : moonL, n = twin("HUDDLE", t, { rim: { ...rim, side: 1 }, hush: o.hush ?? 0, ...n0 }), p = pair("HUDDLE", t, { rim, mouth: pt(n.at.mouth), ...o }); const h = PR.strawHeap({ x: 560, y: 1690, w: 1180, h: 300, seed: 5 }); return S.back + S.mid + h.back + p.back + n.svg + p.front + S.front + S.light; };
const s22b = (bolts, turn, t = T) => { const S = inn("LOCKIN", t, { gold: 1, bolts }), H = V.LOCKIN.hole; return all(S, keyHand({ who: "mama", turn, x: H.x, y: H.y, k: 360, t }).svg); };
const s23a = (t = T) => all(inn("CRACK", t, { gold: 0.5 }), twin("CRACK", t, { beam: 1, rim: lampL }).svg);
const s23c = (t = T) => { const S = out("LANT", t), l = lan(V.LANT.lantern), w = wolf2("lamp", { t, grip: pt(l.at.grip) }); return S.back + S.mid + l.light + w.back + l.back + l.front + w.front + S.front + S.light; };
const s24 = (gold, t = T) => { const mv = (s) => near(1, [0, 0], [48, 0], s); const S = inn("LASTK", t, { gold, bolts: [0, 1], key: null }), H = V.LASTK.hole; return mv(S.back + S.mid + (gold > 0 ? `<g opacity="${gold}">${WO.lampShadow({ x: 730, y: 590, k: 540, t })}</g>` : "") + keyHand({ who: "mama", turn: 1, x: H.x, y: H.y, k: 430, t }).svg + twin("LASTK", t, { x: 815, y: 1370, rim: lampL }).svg + S.front + S.light); };

export const F = {
  S1: ["night", () => s1(0)], S1B: ["night", () => s1(1)], S2: ["night", () => s2(0)], S2B: ["night", () => s2(0.5, 0.5)],
  S3a: ["night", () => s3a(150)], S3aB: ["night", () => s3a(97)], S3aC: ["night", () => s3a(0, 0.2)], S3b: ["night", () => s3b(1.7, [1, 0.5])],
  S4a: ["night", () => s4a(0.36)], S4aB: ["night", () => s4a(1)], S4b: ["night", () => s4b({ touch: 1 })], S4bB: ["night", () => s4b({ touch: 1, startle: 1 }, { bump: 1, dust: 0.3 })], S4c: ["night", () => s4c({ cheek: 1, fist: 1 })],
  S5: ["moon", () => s5(3)], S5B: ["moon", () => s5(1)], S6a: ["lamp", () => all(inn("TWINB", T, { gold: 0.8 }), twin("TWINB", T, { up: 1, rim: lampL }).svg)], S6b: ["room", () => s6b({ pull: 1 })], S6bB: ["room", () => s6b({ pull: 1, kiss: 1 })], S6b2: ["room", () => near(1.35, [560, 930], [-20, 60], s6b({ pull: 1, kiss: 1 }))],
  S7: ["night", () => s7(0)], S7B: ["night", () => s7(1)], S8: ["night", () => s8({ wide: 1 }, { out: 1 })], S8b: ["night", () => near(1.75, [275, 1475], [180, -330], s8({ wide: 1 }, { out: 1, turn: 1 }))],
  S9a: ["night", () => s9({ expr: "hope" }, { out: 1 })], S9a2: ["night", () => near(1.3, [420, 1300], [10, -130], s9({ expr: "hard" }, { out: 1 }))],
  S9a3: ["night", () => near(1.75, [700, 1060], [-90, 0], s9({ expr: "hard" }, { out: 0.4 }))],
  S10m: ["lamp", () => { const S = inn("TWINB", T, { gold: 0.8 }), one = (x, yaw, o) => TW.who("twin", "stand", T, null, { x, y: 800, k: 400, yaw, rim: lampL, ...o }).svg; return all(S, one(790, -18, { wear: "house", ribbon: false, grips: { L: [650, 1330] }, hands: { L: { z: 0.8 } } }) + one(290, 18, { wear: "barn", ribbon: true, grips: { L: [430, 1330] }, hands: { L: { z: 0.8 } } })); }],
  S9b: ["night", () => { const h = AD.backHand({ u: 0.35, t: T }); return sArm(TW.armOut({ out: 1, ribbon: true, t: T }).svg, h.shadow, h.svg); }],
  S10: ["night", () => sArm(TW.tear({ u: 0.56, t: T }).svg)], S10B: ["night", () => sArm(TW.tear({ u: 1, turn: 1, t: T }).svg)],
  S11: ["night", () => s11({ press: 1 })], S11B: ["night", () => s11({ press: 1, back: 1, turn: 1 })], S12: ["night", () => near(1.12, [1080, 1100], [0, 0], s12({ mode: "stare" }, { pass: 0.36 }))], S12B: ["night", () => s12({ mode: "run", u: 0.5 })],
  S13a: ["room", () => s13a()], S13b: ["room", () => near(1.75, [335, 1080], [120, -90], hold(0, 0, 1))], S14a: ["room", () => s14a()], S14b: ["room", () => near(1.35, [560, 1030], [0, -50], hold(0.5, 0, 1))], S14bB: ["room", () => near(1.35, [560, 1030], [0, -50], hold(1, 1, 1))],
  S15: ["night", () => s15(2, 0, 0.4)], S15B: ["night", () => s15(6, 1, 1)], S16a: ["night", () => s16a({ talk: 0.4 })], S16b: ["night", () => s16b([1, 0], 1, 0)], S16bB: ["night", () => s16b([1, 1], 1, 0.75)],
  S17a: ["night", () => s17(0.15, 0.55, { push: 1 }, {}, 90)], S17b: ["night", () => s17(0.7, 1, { push: 1, step: 0.4 }, { stumble: 0.6 }, 150)], S17bB: ["night", () => s17(1, 1, { push: 1, step: 1 }, {}, 210)],
  S18: ["night", () => s18(0.45, { miss: 0.5, fear: 0.6 })], S18b: ["night", () => s3b(1, [0, 1])], S18c: ["night", () => s18(1, { in: 1, turnKey: 1, fear: 1 }, [0, 0.6])], S18B: ["night", () => s18(1, { in: 1, turnKey: 1, fear: 1 }, [0, 1])],
  S19a: [inMood(0.5), () => s19a(0.8)], S19b: [inMood(1), () => s19b({ gold: 1, bolts: [1, 0.5] }, 1.7)], S19bB: [inMood(0), () => s19b({ gold: 1, bolts: [1, 1], topple: 1 }, 2)],
  S20a: [inMood(0), () => s20a({ reach: 1, x: 0.45 })], S20aB: [inMood(0), () => s20a({ reach: 1, x: 1 }, { pull: 1 })], S20b: [inMood(0), () => hud(0, { hush: 1 })],
  S21a: [inMood(0.5), () => s21a(1, 0.5)], S21aB: [inMood(1), () => s21a(1, 1, { toes: 1, gold: 1 })], S21b: [inMood(1), () => hud(1, { sink: 1 }, { expr: "listen" })],
  S22a: [inMood(1), () => near(1.35, [420, 1000], [80, 0], hud(1, { sink: 1, joy: 0.3 }, { expr: "doubt" }))], S22a2: [inMood(1), () => near(1.75, [390, 1010], [80, 40], hud(1, { sink: 1, joy: 1 }, { expr: "doubt" }))], S22b: [inMood(1), () => s22b([1, 1], 0.2)], S22bB: [inMood(1), () => s22b([0, 1], 1)],
  S23a: [inMood(0.5), () => s23a()], S23b: ["night", () => all(inn("MOON", T), "")], S23c: ["night", () => s23c()], S24: [inMood(1), () => s24(1)], S24B: [inMood(0.1), () => s24(0.12)],
};
const PART = { A: /^S([1-4]|7|8|9|1[0-2])(\D|$)/, B: /^S(5|6|1[3-7])(\D|$)/, C: /^S(18|19|2\d)(\D|$)/, ALL: /./ };
export const frame = (n) => { const [m, f] = F[n]; LB.resetIds(); LB.mood(...[].concat(m)); const s = f(); return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${LB.defs()}${s}${LB.grade()}${LB.vignette()}${LB.grain(3)}</svg>`; };
if (process.argv[1]?.endsWith("lock-it-twice/proof/frames.mjs")) {
  const { chromium } = createRequire(import.meta.url)("playwright"), [, , names = "ALL", file = "/tmp/frames.jpg", cols = "4", w = "290"] = process.argv, N = PART[names] ? Object.keys(F).filter((k) => PART[names].test(k)) : names.split(","), C = Math.min(+cols, N.length), w0 = +w, h0 = Math.round(w0 * 16 / 9), lab = process.env.FULL ? 0 : 18;
  let html = ""; const L = []; for (const n of N) { let s = ""; try { s = frame(n); if (/NaN|undefined/.test(s)) console.log("  !! NaN / undefined in", n); } catch (e) { console.log("  !!", n, e.stack.split("\n").slice(0, 3).join(" ")); } L.push(Math.round(s.length / 1024)); html += `<div style="float:left;width:${w0}px;height:${h0 + lab}px;color:#fff;font:13px sans-serif"><img style="display:block;width:${w0 - (lab ? 4 : 0)}px;height:${h0}px" src="data:image/svg+xml;base64,${Buffer.from(s).toString("base64")}">${lab ? n : ""}</div>`; }
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: C * w0, height: Math.ceil(N.length / C) * (h0 + lab) } }); await p.setContent(`<body style="margin:0;background:#222">${html}`); await p.waitForFunction(() => [...document.images].every((i) => i.complete)); await p.waitForTimeout(300);
  const lum = await p.evaluate(() => [...document.images].map((i) => { const c = document.createElement("canvas"); c.width = 54; c.height = 96; const x = c.getContext("2d"); try { x.drawImage(i, 0, 0, 54, 96); } catch { return -1; } const d = x.getImageData(0, 0, 54, 96).data; let s = 0; for (let k = 0; k < d.length; k += 4) s += 0.2126 * d[k] + 0.7152 * d[k + 1] + 0.0722 * d[k + 2]; return s / (d.length / 4) / 2.55; }));
  await p.screenshot({ path: file, type: "jpeg", quality: 88 }); await b.close(); console.log(N.map((n, i) => `${n} ${L[i]}KB ${lum[i].toFixed(0)}%`).join(" | "));
}

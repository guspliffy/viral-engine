// Count the brothers: EVERY VIEW PUT TOGETHER ONCE from the parts (task K, 24 Dec 2026): one working call per view, the scene writers' starting point.
//   node storyboards/series/legend/lobizon/proof/frames.mjs <VIEWS | ALL> out.jpg [columns 4] [width 290]        prints KB and mean luminance (%) of every frame; env FULL=1 = no labels
// F[NAME] = [mood (or [a, b, u]), () => svg]. Names: the view, + its second states (GLIDE4, HOLD5, RUN3 ...). Order inside each call = the layer order that works.
import { createRequire } from "node:module";
const R = new URL("../../../../../tools/svg2d/lib/", import.meta.url).href;
const [LB, BP, FM, BN, HS, RM, PR, AN, W, B, MA] = await Promise.all(["legend-lb-look", "legend-lb-plan", "legend-lb-farm", "legend-lb-barn", "legend-lb-house", "legend-lb-room", "legend-lb-props", "legend-lb-animals", "folklore/cast/lb-wolf", "folklore/cast/lb-boys", "folklore/cast/lb-mama"].map((f) => import(R + f + ".mjs")));
export const MODS = { LB, BP, FM, BN, HS, RM, PR, AN, W, B, MA };
const { E } = LB, V = BP.VIEWS, { farm } = FM, { barn } = BN, { house } = HS, { room } = RM, { wolf } = W;
// lights: one rim per person, side = where the light stands
const moonR = { side: 1, col: E.moonRim, a: 0.7 }, moonL = { side: -1, col: E.moonRim, a: 0.7 }, lampL = { side: -1, col: E.rim, a: 0.7 }, lampR = { side: 1, col: E.rim, a: 0.7 }, pinkR = { side: 1, col: E.morn, a: 0.7 }, pinkL = { side: -1, col: E.morn, a: 0.7 };
const both = (p) => p.back + p.front, lan = (o) => { const l = PR.lantern(o); return { light: l.light, svg: l.back + l.front }; }, xy = (p) => (Array.isArray(p) ? { x: p[0], y: p[1] } : p);
const wrap = (S, mid, over = "") => S.back + S.mid + mid + S.front + over + S.light;
const flowerN = (S) => { const f = xy(S.at("flower")); return PR.flowerY({ x: f.x - 70, y: f.y, k: 150, laid: true }); };

// ---- shared pictures, u = the state
// the key as THE brightest metal of the picture (colours wait for a row in legend-lb-look.mjs: DESIGN-CHECK; then this helper goes)
const keyB = (o) => { const M = LB.M, s = [M.key, M.keyL, M.keyD]; M.key = "#b9b4c8"; M.keyL = "#fbf6e6"; M.keyD = "#6a6480"; const k = PR.key(o).svg; [M.key, M.keyL, M.keyD] = s; return k; };
// Bruno's elbow must be sent forward (hands.L.elbow), else a bare ball sticks out of the sleeve; the key 250 px long lies over everybody
const barnF = (push, t = 0) => { const S = farm("BARN", t), n = B.who("nico", null, t, "BARN", { push, x: 545, key: false, expr: "calm", rim: moonR }), b = B.who("bruno", null, t, "BARN", { x: 945, reach: push, rim: moonR, ...(push > 0 ? { grips: { L: [LB.lerp(845, 760, push), LB.lerp(1420, 1080, push)] }, hands: { L: { elbow: [0.2, 1.2, 1.4], z: 0.6 } } } : {}) }), q = n.at.key; return wrap(S, b.svg + n.svg + keyB({ x: q.x + 23, y: q.y, ang: q.ang, len: 250 })); };
const strawF = (t, n, b, d, o = {}) => { const S = barn("STRAW", t, { lamp: 1 }), L = lan({ ...V.STRAW.lantern, burn: 1, pool: 0.8 }), D = AN.donkey({ view: "STRAW", t, ...d }), N = B.who("nico", null, t, "STRAW", { rim: lampR, ...n }), U = B.who("bruno", null, t, "STRAW", { rim: lampL, ...b });
  return S.back + S.mid + L.light + D.back + (o.brunoOver ? N.svg + D.front + U.svg : U.svg + N.svg + D.front) + S.front + L.svg + S.light; };
const moonF = (ears, letGo) => { const t = 1, S = barn("MOONF", t, { moon: 1 }), n = B.who("nico", null, t, "MOONF", { rim: moonL }); return S.back + S.mid + AN.earShadow({ ears }) + n.svg + B.moonHand({ letGo, t }, n.at.hand).svg + S.front + S.light; };
const glideF = (x, o = {}) => { const t = 1, sleep = {}; for (let n = 1; n <= 6; n++) { sleep[n] = { under: (b) => MA.sleeper(n, { ...b, ribbon: n === 6 && o.ribbon, eyes: n === 6 ? o.eyes ?? 0 : 0 }).head, over: (b) => { const s = MA.sleeper(n, { ...b, ribbon: n === 6 && o.ribbon }); return s.arm + s.foot + s.over; } }; }
  const S = room("GLIDE", t, { x, sleep, lit: o.lit ?? {} }); return wrap(S, ""); };
// 21: her hands small and at the left, his hand bigger than BP (k 540): the long fingers must be SEEN before they close
const holdF = (u, close, tremble = 0) => { const t = 1, S = room("HOLD", t), h = MA.mamaHands(u > 0 ? { x: 445, y: 1080, k: 305, t, tight: u, tremble } : { t, tremble }), w = wolf("hand", { t, u, k: u > 0 ? 540 : 420, tight: u, tremble, close, around: h.at.her, aroundW: 95, aroundAng: 150 }); return S.back + h.under + w.back + S.mid + h.over + w.front + w.claws + S.front + S.light; };
// Bruno further right and lower than BP (800, 1090): the ribbon on its left wrist (756, 1094) stays free between him and Mama; S.front (stones, grass) lies BEHIND the boys
const runF = (u, howl = 0, o = {}) => { const t = 1, w = wolf("unfold", { t, u, howl, dark: 0 }), S = house("RUN", t, { inside: w.back + w.front }), m = MA.who("mama", "stand", t, "RUN", { rim: lampR, wing: S.at("edge") }), b = B.who("bruno", null, t, "RUN", { x: 905, y: 1210, k: 200, stop: 1, arm: 1, rim: lampL, ...o }), n = B.who("nico", null, t, "RUN", { x: 300, y: 1290, stop: 1, rim: lampR, ...o }); return S.back + S.mid + m.svg + w.claws + S.front + b.svg + n.svg + S.light; };
const overF = (w0, m0) => { const t = 1, w = wolf("over", { t, slide: 1, dark: 0.1, ...w0 }), S = house("OVER", t, { inside: w.back + w.front }), m = MA.who("mama", "over", t, "OVER", { rim: lampR, ...m0 }); return S.back + S.mid + m.svg + w.claws + S.front + S.light; };
const shutF = (shut, line, people, o = {}) => { const t = 1, S = house("SHUT", t, { shut, line, ...o }), b = people ? B.who("bruno", null, t, "SHUT", { x: 665, yaw: -150, turn: 30, hit: 1, rim: moonR }).svg : "", n = people ? B.who("nico", null, t, "SHUT", { x: 400, fists: [0.95, 1.2], rim: moonR }).svg : ""; return S.back + S.mid + (o.over ?? "") + b + n + S.front + S.light; };
// deeper in the flock than BP says (y 1040, k 92): at lift 0 its head is down between the backs
const hillF = (heads, lift) => { const t = 1, S = farm("HILL", t), f = AN.flock("HILL", t, { heads }), w = wolf("far", { t, lift, x: 520, y: 1128, k: 98, ground: 1460 }); return S.back + S.mid + f.back + w.back + w.front + w.claws + f.mid + f.front + S.front + S.light; };

export const F = {
  // -------- the farm
  BARN: ["night", () => barnF(0)], BARN1: ["night", () => barnF(1, 1)],
  KEYF: ["night", () => { const S = farm("KEYF", 1), n = B.who("nico", null, 1, "KEYF", { rim: moonR, take: 0 }); return wrap(S, n.svg); }],
  KEYF2: ["night", () => { const S = farm("KEYF", 1), n = B.who("nico", null, 1, "KEYF", { rim: moonR, take: 0.5, nod: 0.5 }); return wrap(S, n.svg + B.takeHand({ take: 0.5, t: 1 }).svg); }],
  GAP: ["night", () => { const t = 1, S = farm("GAP", t, { shut: 1, lit: 1 }), l = PR.lock({ ...V.GAP.lock, bar: false, key: 1 }); return S.back + AN.hoof({}) + B.fingersUnder({ ...V.GAP.fingers, out: 1, wave: 0.4, who: "nico" }).svg + S.mid + l.back + l.front + S.front + S.light; }],
  DOGS: ["night", () => { const S = farm("DOGS", 0.35), d = AN.dogs(0.35, {}); return S.back + S.mid + d.svg + S.front + S.light; }],
  HILL: ["night", () => hillF(0, 0)], HILL1: ["night", () => hillF(1, 1)],
  LOCK: ["morn", () => { const S = farm("LOCK", 1), b = B.who("bruno", null, 1, "LOCK", { lift: 1, rim: pinkR }), l = PR.lock({ x: b.at.lock.x, y: b.at.lock.y, r: 140, ang: b.at.lock.ang }); return S.back + S.mid + b.back + l.back + l.front + b.front + S.front + S.light; }],
  DEAD: ["morn", () => { const S = farm("DEAD", 1), f = AN.flock("DEAD", 1), b = B.who("bruno", null, 1, "DEAD", { sink: 0.3, rim: pinkR }), l = PR.lock({ x: b.at.lock.x, y: b.at.lock.y, r: b.at.lock.r, ang: b.at.lock.ang }); return S.back + S.mid + f.back + f.mid + f.front + b.svg + l.svg + S.front + S.light; }],
  DOORN: ["morn", () => { const S = farm("DOORN", 1), d = S.at("donkey"), D = AN.donkey({ view: "DOORN", ...(d ? { x: d.x, y: d.y } : {}), t: 1, dark: 0.6 }), n = B.who("nico", null, 1, "DOORN", { turn: 1, part: 0.6, expr: "ask", straw: 1, rim: pinkR }); return wrap(S, D.back + D.front + n.svg); }],
  CROSS: ["day", () => { const S = farm("CROSS", 1), f = S.at("flower"), n = B.who("nico", null, 1, "CROSS", { up: 1, expr: "ask" }), m = MA.who("mama", "lay", 1, "CROSS", { u: 0.95, flower: f ? [f.x, f.y] : undefined, held: { R: (g) => PR.flowerY({ x: g[0], y: g[1], k: 130, ang: -30 }) } }); return wrap(S, n.svg + m.svg); }],
  PATHOUT: ["dusk", () => { const S = farm("PATHOUT", 1); let s = ""; for (const w of ["br2", "br3", "papa", "br4", "br5"]) { const p = B.who(w, null, 1, "PATHOUT", w === "papa" ? { onShoulder: [735, 1050] } : { lamp: true }); s += p.svg + (p.at.lamp && w !== "papa" ? lan({ hook: [xy(p.at.lamp).x, xy(p.at.lamp).y], x: xy(p.at.lamp).x, y: xy(p.at.lamp).y + 50, k: 62, burn: 1 }).svg : ""); } return wrap(S, s); }],
  CROSSN: ["cold", () => { const S = farm("CROSSN", 1, { breath: 0 }); return wrap(S, flowerN(S)); }],
  CROSSN1: ["cold", () => { const S = farm("CROSSN", 1, { breath: 1 }); return wrap(S, flowerN(S) + B.who("nico", null, 1, "CROSSN", { rim: moonL }).svg); }],
  PATHIN: ["morn", () => { const S = farm("PATHIN", 1), f = AN.flock("PATHIN", 1.2); let s = ""; for (const w of ["br4", "br5", "br2", "br3", "papa"]) s += B.who(w, null, 1, "PATHIN", w === "papa" ? { count: 1 } : {}).svg; return S.back + S.mid + f.back + s + f.mid + f.front + S.front + S.light; }],
  // -------- inside the barn
  INSHUT: ["lamp", () => { const S = barn("INSHUT", 1, { gap: 0.5 }), e = S.at("edge"), L = lan({ ...V.INSHUT.lantern, burn: 1 }), l = PR.lock({ ...V.INSHUT.lock, r: 48 }), b = B.who("bruno", null, 1, "INSHUT", { pull: 0.5, hands: { L: { elbow: [0.2, 1.2, 1.4], z: 0.6 } }, rim: lampL }), n = B.who("nico", null, 1, "INSHUT", { rise: 1, out: 1, rim: lampL }); return S.back + S.mid + L.light + l.svg + b.svg + n.svg + L.svg + S.front + S.light; }],
  NECK: ["lamp", () => { const S = barn("NECK", 1); return wrap(S, B.who("bruno", null, 1, "NECK", { hang: 1, pat: 1, rim: lampL }).svg); }],
  STRAW: ["lamp", () => strawF(1, { expr: "mean" }, { offer: 0 }, { over: 0 })],
  STRAW17: ["lamp", () => strawF(1, { asleep: 1, expr: "snore", lash: [0.4, -0.3] }, { wall: 1 }, { over: 1, snort: 1 })],
  STRAW18: ["lamp", () => strawF(1, { expr: "sleepy", jolt: 0.6, straw: 0.6 }, { laugh: 1, shakeHim: 1 }, { over: 0 }, { brunoOver: true })],
  STRAW19: ["lamp", () => strawF(1, { laugh: 1 }, { laugh: 1, rub: 1 }, { over: 0, earL: -20, earR: -20 }, { brunoOver: true })],
  PALMS: ["lamp", () => { const S = barn("PALMS", 1), L = lan({ ...V.PALMS.lantern, burn: 1 }); return S.back + S.mid + L.light + L.svg + B.palms({ in: 1, shut: 0.35, t: 1 }).svg + S.front + S.light; }],
  LAMPL: ["lamp", () => { const S = barn("LAMPL", 1), L = lan({ ...V.LAMPL.lantern, burn: 0.3 }); return S.back + S.mid + L.light + L.svg + AN.moth({ ...AN.mothPath(1, { x: 540, y: 1000, r: 260 }), k: 60, t: 1 }) + S.front + S.light; }],
  MOONF: ["lamp", () => moonF(0, 0)], MOONF1: ["lamp", () => moonF(0.6, 0.5)],
  SLIT: ["lamp", () => { const S = barn("SLIT", 1); return wrap(S, B.who("bruno", null, 1, "SLIT", { expr: "dread", look: [0.9, 0], rim: moonR }).svg + B.who("nico", null, 1, "SLIT", { grip: 1, expr: "freeze", rim: moonR }).svg); }],
  PEEK: ["night", () => { const w = wolf("passBack", { t: 1, u: 0.45, win: [385, 985, 715, 1190] /* top 85 px lower: the knobs stand against the lamp */ }), S = barn("PEEK", 1, { behindBars: w.back + w.front }); return wrap(S, ""); }],
  // -------- the house outside
  BARS: ["dusk", () => { const m = MA.who("mateo", "bed", 1, "BARS", { ribbon: true }), a = MA.who("mama", "sitDown", 1, "BARS", { u: 1, wrist: m.at.wrist }), S = house("BARS", 1, { mateo: m.back + m.arm }); return S.back + a.svg + S.mid + S.front + S.light; }],
  RUN0: ["night", () => runF(0)], RUN3: ["night", () => runF(3)], RUN: ["night", () => runF(6)], RUNH: ["night", () => runF(6, 1)],
  OVER: ["night", () => overF({ breath: 0 }, { reach: 0, smile: 0 })], OVER25: ["night", () => overF({ lean: 1 }, { reach: 1, smile: 1, wing: [150, 1300] /* default 218 leaves a loose elbow */ })],
  BOLTS: ["night", () => { const S = house("BOLTS", 1, { slide: [0, 0] }), w = wolf("clawsEdge", { t: 1, open: 0.5 }); return S.back + S.mid + MA.boltHand({ t: 1, find: 1 }).svg + S.front + w.claws + S.light; }],
  SHUT5: [["night", "cold", 0.5], () => shutF(0.5, 1, false)], SHUT: ["cold", () => shutF(1, 1, true, { over: wolf("feetShadow", { t: 1, u: 0.3 }).front })], SHUT0: ["cold", () => shutF(1, 0, false)],
  EAR: ["cold", () => { const S = house("EAR", 1); return S.back + B.who("nico", null, 1, "EAR", { expr: "wide", look: [0.6, 0], rim: moonL }).svg + S.mid + S.front + S.light; }],
  SIT: ["morn", () => { const S = house("SIT", 1, { sun: 0.7 }); return S.back + S.mid + B.who("bruno", null, 1, "SIT", { round: 1, tired: 1, rim: pinkR }).svg + B.who("nico", null, 1, "SIT", { leanTo: 1, tired: 1, rim: pinkR }).svg + S.front + S.light; }],
  UNDER: ["morn", () => { const S = house("UNDER", 1); return S.back + B.fingersUnder({ ...V.UNDER.fingers, out: 1, who: "mateo", earth: 1, ribbon: (w) => W.ribbon({ x: w.x, y: w.y, w: w.w, ang: w.ang, t: 1 }).svg }).svg + S.mid + B.who("nico", null, 1, "UNDER", { x: 850, y: 770, k: 380, grips: { L: [640, 1010], R: [640, 1010] }, u: 1, rim: pinkR }).svg + S.front + S.light; }],
  WAIT: ["morn", () => { const S = house("WAIT", 1); return S.back + B.who("nico", null, 1, "WAIT", { u: 0, rim: pinkL }).svg + S.mid + S.front + S.light; }],
  // -------- the room
  GLIDE: ["moon", () => glideF(BP.bedPan(1))], GLIDE4: ["moon", () => glideF(BP.bedPan(4))], GLIDE6: ["moon", () => glideF(BP.bedPan(6), { ribbon: true, eyes: 1, lit: { 6: 1 } })], GLIDES: ["moon", () => glideF(-560, { ribbon: true })],
  EMPTY: ["moon", () => wrap(room("EMPTY", 1), "")],
  FORE: ["day", () => { const S = room("FORE", 1), m = MA.who("mateo", "bed", 1, "FORE", { expr: "cold" }), a = MA.who("mama", "forehead", 1, "FORE", { u: 1, brow: m.at.brow }); return S.back + a.back + m.back + S.mid + m.arm + a.hands + S.front + S.light; }],
  FORE10c: ["day", () => { const S = room("FORE", 1), w = MA.who("mateo", "bed", 1, "FORE", {}).at.wrist, a = MA.who("mama", "tie", 1, "FORE", { tie: 0.6, wrist: w }), m = MA.who("mateo", "bed", 1, "FORE", { expr: "asleep", ribbon: a.at.ribbon }); return S.back + a.back + m.back + S.mid + m.arm + a.hands + S.front + S.light; }],
  FOOT: ["day", () => { const f = MA.foot({ t: 1, slip: 1 }), S = room("FOOT", 1, { behind: `<clipPath id="skc"><path d="M-60-60H1140V1300H-60Z"/></clipPath><g clip-path="url(#skc)"><g transform="translate(400 930) scale(2.3) translate(-385 -910)">${f.skirt}</g></g>` /* her skirt ends out of the picture, no lampshade */ }); return S.back + f.sheet + f.foot + f.blanket + S.front + S.light; }],
  HOLD: ["room", () => holdF(0, 0, 0.5)], HOLD5: ["room", () => holdF(0.5, 0)], HOLD9: ["room", () => holdF(1, 0)], HOLD1: ["room", () => holdF(1, 1)],
  LOOKS: ["room", () => { const u = wolf("under", { t: 1, rise: 0.5 }), S = room("LOOKS", 1); return S.back + u.back + u.front + MA.who("mama", "looks", 1, "LOOKS", { expr: "see", light: 1, rim: lampR }).svg + S.front + S.light; }],
  TABLE: ["day", () => { const S = room("TABLE", 1), b = PR.bowls({ view: "TABLE", spoons: false }), n = B.who("nico", null, 1, "TABLE", { expr: "alone" }); return S.back + n.svg + S.mid + b.far + b.near + S.front + S.light; }],
};
export const frame = (n) => { const [m, f] = F[n]; LB.resetIds(); LB.mood(...[].concat(m)); const s = f(); return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${LB.defs()}${s}${LB.grade()}${LB.vignette()}${LB.grain(3)}</svg>`; };
if (process.argv[1]?.endsWith("lobizon/proof/frames.mjs")) {
  const { chromium } = createRequire(import.meta.url)("playwright"), [, , names = "ALL", out = "/tmp/frames.jpg", cols = "4", w = "290"] = process.argv, N = names === "ALL" ? Object.keys(F) : names.split(","), C = Math.min(+cols, N.length), w0 = +w, h0 = Math.round(w0 * 16 / 9), lab = process.env.FULL ? 0 : 18;
  let html = ""; const L = []; for (const n of N) { let s = ""; try { s = frame(n); if (/NaN|undefined/.test(s)) console.log("  !! NaN / undefined in", n); } catch (e) { console.log("  !!", n, e.stack.split("\n").slice(0, 3).join(" ")); } L.push(Math.round(s.length / 1024)); html += `<div style="float:left;width:${w0}px;height:${h0 + lab}px;color:#fff;font:13px sans-serif"><img style="display:block;width:${w0 - (lab ? 4 : 0)}px;height:${h0}px" src="data:image/svg+xml;base64,${Buffer.from(s).toString("base64")}">${lab ? n : ""}</div>`; }
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: C * w0, height: Math.ceil(N.length / C) * (h0 + lab) } }); await p.setContent(`<body style="margin:0;background:#222">${html}`); await p.waitForFunction(() => [...document.images].every((i) => i.complete)); await p.waitForTimeout(300);
  const lum = await p.evaluate(() => [...document.images].map((i) => { const c = document.createElement("canvas"); c.width = 54; c.height = 96; const x = c.getContext("2d"); try { x.drawImage(i, 0, 0, 54, 96); } catch { return -1; } const d = x.getImageData(0, 0, 54, 96).data; let s = 0; for (let k = 0; k < d.length; k += 4) s += 0.2126 * d[k] + 0.7152 * d[k + 1] + 0.0722 * d[k + 2]; return s / (d.length / 4) / 2.55; }));
  await p.screenshot({ path: out, type: "jpeg", quality: 88 }); await b.close(); N.forEach((n, i) => console.log(n.padEnd(9), String(L[i]).padStart(4) + " KB", lum[i].toFixed(0).padStart(3) + " %"));
}

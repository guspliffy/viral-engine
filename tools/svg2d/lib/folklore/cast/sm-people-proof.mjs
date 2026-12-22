// The Sandman v2, people: proof sheets.  node tools/svg2d/lib/folklore/cast/sm-people-proof.mjs <heads|lids|views|hands|motion|poses> out.svg   -> then node out/tools/shot.cjs in.svg out.jpg w h
import fs from "node:fs";
import * as SM from "../../legend-sm-look.mjs";
import * as H from "./sm-heads.mjs";
import * as B from "./sm-bodies.mjs";
import * as SP from "../../legend-sm-plan.mjs";
const [, , what = "heads", out = "out/K1/p.svg"] = process.argv, S = {};
const doc = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${SM.defs()}<rect width="${w}" height="${h}" fill="#3a3560"/>${body}</svg>`;
const lab = (x, y, s) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="26" fill="#fff" text-anchor="middle">${s}</text>`;
const one = (h) => h.back + h.front;
S.heads = () => {
  SM.mood("night"); let b = ""; const C = 520, R = 600;
  const mi = [["asleep", 0], ["listen", -35], ["afraid", -20], ["count", 0], ["felt", -35], ["strain", -20], ["smile", 35], ["smileGoes", -35]], em = [["asleep", 0], ["loud", 35], ["joy", 0], ["puzzled", 20], ["beam", 0], ["pressed", 35], ["peace", 0], ["alarmed", 35]];
  mi.forEach(([e, y], i) => { const x = C * (i % 4 + .5), yy = 300 + R * Math.floor(i / 4); b += one(H.minaHead({ x, y: yy, k: 350, yaw: y, expr: e, t: i, seed: 2, sand: i < 3 ? 1 : 0 })) + lab(x, yy - 210, `Mina ${e} ${y}`); });
  em.forEach(([e, y], i) => { const x = C * (i % 4 + .5), yy = 300 + R * (2 + Math.floor(i / 4)); b += one(H.emilHead({ x, y: yy, k: 350, yaw: y, expr: e, t: i, seed: 3, sand: i < 2 ? 1 : 0, flat: e === "peace" ? 1 : 0 })) + lab(x, yy - 230, `Emil ${e} ${y}`); });
  return doc(C * 4, R * 4, b);
};
S.lids = () => {
  SM.mood("night"); let b = ""; const C = 700, R = 640, L = [["shut", { lids: 1 }], ["shut, looks left", { lids: 1, look: [-1, .4] }], ["shut, looks up right", { lids: 1, look: [1, -.8] }], ["slit .85", { lids: .85 }], ["half", { lids: .5 }], ["open", { lids: 0 }], ["flat", { flat: 1 }], ["sand", { lids: 1, sand: 1, tremble: 1 }], ["blue + brown", { lids: 0, iris: { L: "blue", R: "brown" } }]];
  L.forEach(([n, q], i) => { const x = C * (i % 3 + .5), y = 330 + R * Math.floor(i / 3), f = i > 5 ? H.emilHead : H.minaHead; b += one(f({ x, y, k: 560, yaw: i === 6 ? 25 : i % 2 ? 0 : -30, expr: i > 5 ? "peace" : "blank", t: 1, seed: 2, plaits: { hide: "both" }, ...q })) + lab(x, y - 295, n); });
  return doc(C * 3, R * 3, b);
};
S.angles = () => {
  SM.mood("sun"); let b = ""; const C = 520;
  [[H.minaHead, "relief", -60], [H.minaHead, "smile", -48], [H.minaHead, "desperate", -35], [H.minaHead, "glad", 60], [H.emilHead, "peace", 60], [H.emilHead, "quiet", -60], [H.emilHead, "quiet", 160], [H.emilHead, "beam", 30], [H.motherHead, "warm", 35], [H.motherHead, "tender", 0], [H.motherHead, "tender", 48], [H.motherHead, "tired", -30]].forEach(([f, e, y], i) => { const x = C * (i % 4 + .5), yy = 330 + 620 * Math.floor(i / 4); b += one(f({ x, y: yy, k: 370, yaw: y, expr: e, pitch: i > 7 ? 12 : 0, t: 1, seed: 2, plaits: { len: .5 }, rim: "left", light: { from: [x + 400, yy - 200], a: i < 4 ? .7 : 0 } })) + lab(x, yy - 260, e + " " + y); });
  return doc(C * 4, 1900, b);
};
const FR = { mina: H.minaHead, emil: H.emilHead };
const person = (who, b, h, over = "") => { const q = FR[who]({ ...b.at.headAt, seed: 2, t: 1, ...h }); return { svg: q.back + b.back + b.front + q.front, hands: b.handsUnder + over + b.hands, at: q.at }; };
const V = (v, w, t = 1) => { const [x, y, k] = SP.VIEWS[v].people[w]; return { x, y, k, t }; };
const quilt = (y) => { let r = `<path d="M-20 ${y + 40}Q300 ${y - 40} 540 ${y + 10}T1100 ${y}V1960H-20Z" fill="#7a2440" stroke="#120c24" stroke-width="9"/>`; return r; };
const panel = (x, y, s, body, mood = "") => `<g transform="translate(${x} ${y}) scale(${s})"><svg width="1080" height="1920" viewBox="0 0 1080 1920">${body}</svg></g>`;
S.views = () => {
  const P = [];
  SM.mood("night"); { const e = person("emil", B.kidBody("emil", "tucked", V("TWO", "emil")), { expr: "loud", sand: .7, talk: .5 }), m = person("mina", B.kidBody("mina", "armOver", { ...V("TWO", "mina"), u: 1 }), { expr: "firm", sand: 1 }); P.push(e.svg + m.svg + m.hands + quilt(1330)); }
  { const e = person("emil", B.kidBody("emil", "tucked", V("TWO", "emil")), { expr: "asleep", sand: 1 }), m = person("mina", B.kidBody("mina", "armOver", { ...V("TWO", "mina"), u: 1, off: .35 }), { expr: "glad" }); P.push(e.svg + m.svg + m.hands + quilt(1330)); }
  SM.mood("sun"); P.push(B.duoForeheads({ t: 1 }).svg + quilt(1560));
  P.push(B.duoForeheads({ t: 1, emil: { expr: "peace", flat: { L: 1 } }, mina: { expr: "hope", lids: 1 }, hands: false }).svg + quilt(1450) + B.motherShadow({ x: 300, y: 900, k: 460, u: .8 }) + B.motherHand({ x: 700, y: 760, k: 480, u: .5 }).svg);
  SM.mood("cold"); { const pe = V("PALM", "emil"), e = person("emil", B.kidBody("emil", "tucked", pe), { expr: "amazed", yaw: 12, lids: { L: 1, R: 0 }, flat: { L: 1, R: 0 } }); const h = B.kidHand("palmUp", { x: 960, y: 1080, k: 560, ang: 196, side: -1, sleeve: { len: 1, dir: 215 } }); const g = h.at.grip; P.push(e.svg + quilt(1480) + h.under + h.over + `<circle cx="${g[0]}" cy="${g[1]}" r="${.2 * h.at.S}" fill="${SM.M.blue}" stroke="#120c24" stroke-width="7"/>`); }
  { const pe = { ...V("EMIL", "emil"), x: 430, y: 1130, k: 520 }, e = person("emil", B.kidBody("emil", "tucked", pe), { expr: "quiet", yaw: 14, flat: 1, roll: -8 }); const m = person("mina", B.kidBody("mina", "lean", { x: 800, y: 640, k: 430, t: 1, target: e.at.lashR }), { expr: "strain", lids: 1 }); P.push(m.svg + e.svg + quilt(1620) + m.hands); }
  SM.mood("sun"); { const v = V("MORNING", "mother"), b = B.motherBody(v), h = H.motherHead({ ...b.at.headAt, expr: "warm", t: 1 }), m = person("mina", B.kidBody("mina", "turnUp", { ...V("MORNING", "mina"), u: 0 }), { expr: "smile" }), m2 = person("mina", B.kidBody("mina", "turnUp", { ...V("MORNING", "mina"), u: 1 }), { expr: "smileGoes", look: [-.5, .5] }), e = H.emilHead({ ...V("MORNING", "emil"), yaw: 150, roll: 6, t: 1 }); const mo = h.back + b.front + h.front + b.hands; P.push(mo + m.svg + m.hands + quilt(1750), mo + m2.svg + m2.hands + quilt(1600) + e.back + e.front); }
  return doc(2160, 1920, P.map((p, i) => panel(540 * (i % 4), 960 * Math.floor(i / 4), .5, p)).join(""));
};
S.key = () => { SM.mood("night"); const m = person("mina", B.kidBody("mina", "tucked", { x: 600, y: 300, k: 400, t: 1 }), { expr: "asleep", sand: 1, yaw: -32, roll: 14 }), e = person("emil", B.kidBody("emil", "tucked", { x: 190, y: 430, k: 300, t: 1 }), { expr: "asleep", sand: 1, yaw: 20, roll: 10 }); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 760">${SM.defs()}<rect width="900" height="760" fill="#b9a4a0"/>${e.svg}${m.svg}${SM.grain ? "" : ""}</svg>`; };
S.motion = () => {
  const cell = (x, y, w, h, z, cx, cy, body) => `<svg x="${x}" y="${y}" width="${w - 6}" height="${h - 6}" viewBox="${cx - z / 2} ${cy - z * h / w / 2} ${z} ${z * h / w}"><rect x="-500" y="-500" width="3000" height="4000" fill="#3a3560"/>${body}</svg>`; let b = ""; const W = 240, Hh = 270, F = 10; SM.mood("night");
  for (let i = 0; i < F; i++) { const t = i / 12;
    SM.mood("night"); b += cell(i * W, 0, W, Hh, 620, 540, 1010, one(H.minaHead({ ...V("MINA", "mina", t), yaw: -20, expr: "afraid", tremble: 1, sand: 1, look: i < 4 ? [-.9, .2] : i < 7 ? [.2, -.8] : [.8, .3] })));
    { const u = i / 6, e = person("emil", B.kidBody("emil", "tucked", V("TWO", "emil", t)), { expr: "loud", talk: i < 5 ? .8 : 0, t }), m = person("mina", B.kidBody("mina", "armOver", { ...V("TWO", "mina", t), u }), { expr: "firm", t }); b += cell(i * W, Hh, W, Hh, 1080, 540, 1060, e.svg + m.svg + m.hands + quilt(1330)); }
    { SM.mood("gold"); const e = person("emil", B.kidBody("emil", "tucked", V("TWO", "emil", t)), { expr: "asleep", t }), m = person("mina", B.kidBody("mina", "armOver", { ...V("TWO", "mina", t), off: i / 8 }), { expr: "glad", talk: i < 4 ? .7 : 0, t }); b += cell(i * W, Hh * 2, W, Hh, 1080, 540, 1060, e.svg + m.svg + m.hands + quilt(1330)); }
    { SM.mood("cold"); const o = SM.clamp((i - 1) / 2), L = i < 4 ? [.1, -1] : i < 6 ? [-.2, 1] : [.5, -.1], ex = i < 6 ? { from: "quiet", to: "amazed", u: o } : { from: "amazed", to: "beam", u: SM.clamp((i - 5) / 3) }; b += cell(i * W, Hh * 3, W, Hh, 800, 540, 1010, one(H.emilHead({ ...V("EMIL", "emil", t), yaw: 14, expr: ex, lids: { L: 1, R: 1 - o }, flat: { L: 1, R: i ? 0 : 1 }, look: L }))); }
    { SM.mood("sun"); const u = SM.clamp((i - 1) / 5), m = person("mina", B.kidBody("mina", "turnUp", { ...V("MORNING", "mina", t), u, uAt: (q) => SM.clamp((q * 12 - 1) / 5) }), { expr: { from: "smile", to: "smileGoes", u: SM.clamp((i - 5) / 3) }, look: i < 2 ? [-.7, .5] : [-.45, .45], t }); b += cell(i * W, Hh * 4, W, Hh, 900, 640, 1120, m.svg + m.hands); } }
  return doc(W * F, Hh * 5, b);
};
S.hands = () => {
  SM.mood("night"); let b = ""; const C = 420;
  Object.keys(B.HANDS).forEach((p, i) => { const x = C * (i % 6) + 120, y = 220 + 380 * Math.floor(i / 6), h = B.kidHand(p, { x, y, k: 400, ang: 0, t: .3, sleeve: { len: .35 } }), g = h.at.grip; b += h.under + (["tug", "hold", "press", "palmUp"].includes(p) && p !== "palmUp" ? `<circle cx="${g[0]}" cy="${g[1]}" r="26" fill="#4f8fd0"/>` : "") + h.over + (p === "palmUp" ? `<circle cx="${g[0]}" cy="${g[1]}" r="${.2 * h.at.S}" fill="#4f8fd0" stroke="#120c24" stroke-width="6"/>` : "") + lab(x + 90, y + 170, p); });
  const h = B.kidHand("wiggle", { x: 420, y: 1250, k: 900, ang: 80, t: .5, sleeve: { len: .8, dir: 82 }, big: true }); b += h.under + h.over;
  SM.mood("cold"); { const st = { x: 1150, y: 1130, k: 215, t: 1.4 }, p = person("emil", B.kidBody("emil", "sit", st), { expr: "puzzled", flat: 1 }); b += p.svg + p.hands; const q = person("emil", B.kidBody("emil", "sit", { ...st, x: 1750, t: 2.6 }), { expr: "puzzled", flat: 1 }); b += q.svg + q.hands; }
  { const p = person("mina", B.kidBody("mina", "lieReach", { x: 2200, y: 1130, k: 260, t: 1 }), { expr: "blank" }); b += p.svg + p.hands; }
  return doc(2520, 1900, b);
};
S.arms = () => { let b = ""; SM.mood("sun"); const m = (u) => person("mina", B.kidBody("mina", "turnUp", { ...V("MORNING", "mina"), u }), { expr: u ? "smileGoes" : "smile" }); b += panel(0, 0, 1, m(0).svg); b += panel(900, 0, 1, m(1).svg); SM.mood("cold"); const p = person("emil", B.kidBody("emil", "sit", { x: 540, y: 1050, k: 400, t: 1.4 }), { expr: "puzzled", flat: 1 }); b += panel(1950, 0, 1, p.svg + p.hands); const q = person("mina", B.kidBody("mina", "lieReach", { x: 500, y: 1050, k: 400, t: 1 }), { expr: "blank" }); b += panel(3050, 0, 1, q.svg + q.hands); return doc(4100, 1920, b).replace('viewBox="0 0 4100 1920"', 'viewBox="0 700 4100 1220"'); };
S.people1 = () => { const a = S.heads(), c = S.lids(), g = S.angles(), strip = (q, x, y, w, h) => q.replace(/<svg /, `<svg x="${x}" y="${y}" width="${w}" height="${h}" `); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4200 2400"><rect width="4200" height="2400" fill="#3a3560"/>${strip(a, 0, 0, 2080, 2400)}${strip(c, 2090, 0, 2100, 1240)}${strip(g, 2500, 1240, 1270, 1160)}</svg>`; };
S.zoom = () => { SM.mood("night"); let b = ""; [[H.minaHead, "listen", 0], [H.minaHead, "listen", -14], [H.minaHead, "listen", -35], [H.emilHead, "joy", 0], [H.emilHead, "joy", 14], [H.emilHead, "joy", 30]].forEach(([f, e, y], i) => { b += one(f({ x: 350 + 700 * (i % 3), y: 340 + 640 * Math.floor(i / 3), k: 520, yaw: y, expr: e, t: 1, seed: 2, sand: i === 2 ? .8 : 0, plaits: { hide: "both" }, rim: i % 2 ? "left" : null, light: { from: [900, -200], a: i === 4 ? .8 : 0 } })); }); return doc(2100, 1280, b); };
if (what === "logs") { globalThis.__ARMLOG = []; globalThis.__HANDLOG = []; globalThis.__HEADLOG = []; SM.resetIds(); S.views(); const ids = S.key().match(/id="[^"]+"/g); console.log("arms", __ARMLOG.length, "hands", __HANDLOG.length, "heads", __HEADLOG.length, "dup ids", ids.length - new Set(ids).size, [...new Set([...__ARMLOG, ...__HANDLOG, ...__HEADLOG].map((e) => e.owner))].join(" ")); process.exit(0); }
SM.resetIds(); const svg = S[what](); fs.writeFileSync(out, svg); console.log(what, Math.round(svg.length / 1024) + " KB", svg.match(/NaN|undefined/g)?.length ?? 0, "bad");

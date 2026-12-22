// Proof sheets of A2's files (tt-hands, tt-girls, tt-scarf, tt-gran).  node tt-people-proof.mjs <sheet[,sheet]> [mood]  -> out/tt-A2/<sheet>.svg + .jpg
import fs from "node:fs"; import { createRequire } from "node:module";
import * as TT from "../../legend-tt-look.mjs";
import * as HN from "./tt-hands.mjs";
import * as SC from "./tt-scarf.mjs";
import * as BD from "./tt-bodies.mjs";
import * as HD from "./tt-heads.mjs";
const require = createRequire(import.meta.url), OUT = "/home/user/viral-engine/out/tt-A2/"; fs.mkdirSync(OUT, { recursive: true });
const pw = () => { for (const p of ["playwright", "/opt/node-tools/node_modules/playwright"]) try { return require(p); } catch {} throw new Error("no playwright"); };
let BR = null; const jobs = [];
export async function shoot(svg, file, W, H, s = 1) { BR ??= await pw().chromium.launch(); const pg = await BR.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: s }); await pg.setContent(`<body style="margin:0;background:#000">${svg}</body>`); await pg.screenshot({ path: file, type: "jpeg", quality: 88 }); await pg.close(); }
export const txt = (x, y, s, c = "#fff") => `<text x="${x}" y="${y}" font-size="17" fill="${c}" font-family="sans-serif">${s}</text>`;
export function save(name, W, H, body, bg) { const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${bg ?? "#5a5f9c"}"/>${TT.defs()}${body}</svg>`; fs.writeFileSync(OUT + name + ".svg", svg); jobs.push([svg, OUT + name + ".jpg", W, H]); console.log(name, W, H, (body.length / 1024).toFixed(0) + " KB"); }
const FN = { mika: HD.mikaHead, hana: HD.hanaHead, gran: HD.granHead }, TB = { mika: HD.MIKA_EXPR, hana: HD.HANA_EXPR, gran: HD.GRAN_EXPR };
const nk = (h, k, c) => { const [x, y] = h.at.neckTop; return `<path d="M${x - .13 * k},${y - .1 * k}L${x - .14 * k},${y + .3 * k}L${x + .14 * k},${y + .3 * k}L${x + .13 * k},${y - .1 * k}Z" fill="${c}" stroke="${TT.E.ink}" stroke-width="${.02 * k}"/>`; };
const one = (who, o) => { const h = FN[who](o); return h.back + nk(h, o.k, HN.skin(who, o.stage).s) + h.front; };
const grid = (name, who, L, W, cols, k, dx, dy, o = {}) => { let b = ""; L.forEach(([q, lab], i) => { const x = dx / 2 + (i % cols) * dx, y = dy * .42 + Math.floor(i / cols) * dy; b += one(who, { x, y, k, yaw: 16, ...o, ...q }) + txt(x - dx / 2 + 8, y - dy * .42 + 18, lab); }); save(name, W, Math.ceil(L.length / cols) * dy, b); };
const LOOK = { idea: [1, .1], watch: [-.7, 0], listen: [.4, .6] };
const IMG = (f, x, y, w, h) => { const p = "/home/user/viral-engine/storyboards/series/legend/teke-teke/design/ref/" + f; return `<image href="data:image/jpeg;base64,${fs.readFileSync(p).toString("base64")}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>`; };
const bod = (N) => `<path d="M${N.x - .16 * N.k},${N.y - .3 * N.k}L${N.x - .17 * N.k},${N.y}Q${N.x - .55 * N.k},${N.y + .1 * N.k} ${N.x - .6 * N.k},${N.y + 1.3 * N.k}H${N.x + .6 * N.k}Q${N.x + .55 * N.k},${N.y + .1 * N.k} ${N.x + .17 * N.k},${N.y}L${N.x + .16 * N.k},${N.y - .3 * N.k}Z" fill="${TT.M.coat}" stroke="${TT.E.ink}" stroke-width="5"/>`;
const duo = (sc, L) => { const H = L.map(([w, N, o]) => FN[w]({ x: N.x, y: N.y - .62 * N.k, k: N.k, ...o })); return sc.back + H.map((h) => h.back).join("") + L.map(([, N]) => bod(N)).join("") + sc.front + H.map((h) => h.front).join(""); };
// one whole person: head + body + scarf in the right order
const person = (who, pose, st, h = {}, sc) => { const b = BD.girlBody(who, pose, st), H = FN[who]({ ...b.at.headAt, stage: st.stage, ...h, roll: b.at.headAt.roll + (h.roll ?? 0) }), s = sc ? SC.scarf(sc, { neck: b.at.neck, l: b.at.handL, r: b.at.handR, t: st.t }) : null; return { svg: (s?.back ?? "") + H.back + b.back + b.front + (s?.front ?? "") + H.front + b.hands, b, H }; };
const S = {
  bodies: () => { let b = ""; const k = 105, y = 70;
    { const a = { x: 90, y, k }, c = { x: 194, y: y - 4, k }, g = BD.girlsPair({ mika: a, hana: c }), sc = SC.scarf("two", { a: g.at.mika.neck, b: g.at.hana.neck }), h1 = HD.mikaHead({ ...g.at.mika.headAt, yaw: 14, expr: "terror" }), h2 = HD.hanaHead({ ...g.at.hana.headAt, yaw: -16, expr: "scared" }); b += sc.back + h1.back + h2.back + g.back + g.front + sc.front + h1.front + h2.front + g.hands; }
    b += person("hana", "hold", { x: 400, y, k }, { yaw: -20, expr: "scared" }, "loop").svg + person("mika", "run", { x: 600, y, k, phase: .5 }, { yaw: -18, expr: "terror" }).svg + person("mika", "run", { x: 760, y, k, phase: 1.5 }, { yaw: -18, expr: "terror" }).svg + person("mika", "hugSide", { x: 930, y, k }, { yaw: 88, expr: "joycry" }).svg + person("mika", "hugOut", { x: 1090, y, k }, { yaw: 60, expr: "joycry" }).svg;
    [0, .5, 1, 1.5].forEach((p, i) => { b += person("mika", "runSide", { x: 110 + i * 200, y: 620, k, phase: p }, { yaw: 70, expr: "relief" }).svg; });
    b += person("mika", "door", { x: 900, y: 620, k, turn: 0 }, { yaw: 180 }).svg + person("mika", "door", { x: 1080, y: 620, k, turn: 1 }, { yaw: 10, expr: "relief" }).svg;
    b += person("mika", "sitStep", { x: 260, y: 1170, k, flip: true }, { yaw: -34, expr: "uneasy" }).svg + person("mika", "wall", { x: 460, y: 1170, k }, { yaw: 22, expr: "broken" }).svg;
    ["rest", "quilt", "wipe", "push"].forEach((a, i) => { b += person("mika", "table", { x: 660 + (i % 4) * 150, y: 1170, k: 80, act: a }, { yaw: 42, expr: "uneasy" }).svg; });
    b += person("mika", "bust", { x: 700, y: 1500, k: 120, point: 1 }, { yaw: 14, expr: "idea", look: [1, .1] }).svg + person("mika", "bust", { x: 960, y: 1500, k: 120, point: .4 }, { yaw: 14, expr: "idea" }).svg;
    save("bodies", 1200, 1760, b); },
  feet: () => { const f = BD.feet({ x: 150, y: 260, k: 420, right: [330, 210] }), a = BD.ankle("mika", { x: 660, y: 330, k: 480 }), c = BD.ankle("hana", { x: 960, y: 360, k: 480 }); save("feet", 1200, 800, f.svg + a.svg + c.svg); },
  scarf: () => { let b = ""; const k = 170, a = { x: 190, y: 200, k }, c = { x: 360, y: 194, k }; b += duo(SC.scarf("two", { a, b: c }), [["mika", a, { yaw: 14 }], ["hana", c, { yaw: -16 }]]);
    const n1 = { x: 650, y: 200, k, yaw: -20 }; b += duo(SC.scarf("one", { neck: n1 }), [["hana", n1, { yaw: -20 }]]);
    const n2 = { x: 960, y: 200, k }; b += duo(SC.scarf("loop", { neck: n2, l: [800, 330], r: [1130, 330] }), [["hana", n2, { yaw: -10 }]]);
    [0, .15, .35, .55, .75, 1].forEach((u, i) => { const kk = 110, m = { x: 80 + (i % 3) * 400, y: 690 + Math.floor(i / 3) * 300, k: kk }, h = { x: m.x + 240, y: m.y, k: kk }; const q = SC.scarf("across", { a: h, b: m, u, hand: [m.x + 60, m.y + 80] }); b += duo(q, [["mika", m, { yaw: 35 }], ["hana", h, { yaw: -35, stage: 2 }]]) + `<circle cx="${q.at.hand[0]}" cy="${q.at.hand[1]}" r="6" fill="#fff"/>` + txt(m.x - 60, m.y - 130, "across " + u); });
    [0, .3, .6, .9, 1].forEach((u, i) => { const kk = 110, m = { x: 70 + i * 240, y: 1270, k: kk }, h = { x: m.x + 105, y: m.y - 5, k: kk }; const q = SC.scarf("through", { a: h, b: m, u }); b += duo(q, [["mika", m, { yaw: 22 }], ["hana", h, { yaw: -30, stage: 3 }]]) + txt(m.x - 50, m.y - 135, "through " + u); });
    save("scarf", 1200, 1480, b); },
  stages: () => { let b = ""; [[1, "smile"], [1.5, "kindSmile"], [2, "kindSmile"], [3, "kindSmile"]].forEach(([st, e], i) => { b += one("hana", { x: 150 + i * 300, y: 180, k: 280, yaw: -14, expr: e, stage: st, roll: i === 3 ? -14 : 0 }) + txt(20 + i * 300, 20, "stage " + st); });
    b += IMG("crop-hana3.jpg", 0, 480, 640, 282); [["sad", 3], ["wait", 2.5]].forEach(([e, st], i) => { b += one("hana", { x: 780 + i * 280, y: 640, k: 240, yaw: 20 - i * 40, expr: e, stage: st }); }); save("stages", 1200, 860, b, "#2a2c60"); },
  mika: () => grid("x-mika", "mika", Object.keys(HD.MIKA_EXPR).map((e) => [{ expr: e, look: LOOK[e], tear: ["joycry", "broken", "cry"].includes(e) ? .8 : 0 }, e]), 1200, 5, 210, 240, 290),
  hana: () => grid("x-hana", "hana", Object.keys(HD.HANA_EXPR).map((e) => [{ expr: e, look: LOOK[e], yaw: -20 }, e]), 1200, 5, 200, 240, 320),
  gran: () => grid("x-gran", "gran", Object.keys(HD.GRAN_EXPR).map((e) => [{ expr: e, yaw: 28 }, e]), 1200, 3, 300, 400, 400),
  yaws: () => { const Y = [-90, -55, -35, -15, 0, 15, 35, 55, 90, 135, 180]; let b = ""; ["mika", "hana", "gran"].forEach((w, j) => Y.forEach((y, i) => { b += one(w, { x: 58 + i * 108, y: 80 + j * 165, k: 94, yaw: y }) + txt(20 + i * 108, 18 + j * 165, y); })); save("yaws", 1200, 500, b); },
  big: () => { let b = one("mika", { x: 300, y: 320, k: 480, yaw: 14, expr: "idea", look: [1, .1] }) + one("hana", { x: 890, y: 320, k: 480, yaw: -18, expr: "smile" }); save("big", 1200, 720, b); },
  hands: () => { let b = ""; const N = Object.keys(HN.HANDS); N.forEach((p, i) => { const x = 40 + (i % 7) * 165, y = 80 + Math.floor(i / 7) * 150; b += HN.hand(p, { x, y, k: 200, who: "mika", ang: 0 }).svg + HN.hand(p, { x, y: y + 330, k: 200, who: "mika", glove: true }).svg + txt(x - 20, y - 60, p); });
    [1, 1.5, 2, 3].forEach((st, i) => { b += HN.hand("open", { x: 50 + i * 150, y: 770, k: 200, who: "hana", stage: st }).svg; }); b += HN.hand("palmUp", { x: 660, y: 770, k: 200, who: "gran" }).svg;
    const A = [["coat", "mika", [120, 900], [140, 1200], "rest"], ["coat", "mika", [330, 920], [470, 1010], "point"], ["knit", "mika", [560, 900], [700, 1080], "holdEdge"], ["jacket", "gran", [820, 900], [900, 1120], "palmUp"], ["coat", "hana", [1010, 900], [1080, 1040], "flat"]];
    for (const [sl, who, f, t, p] of A) { const L = HN.limb({ from: f, wrist: t, pose: p, k: 200, who, sleeve: sl, bend: who === "gran" ? 1 : p === "rest" ? 1 : -1 }); b += L.under + L.arm + L.over; }
    save("hands", 1200, 1330, b); },
};
export { S };
if (process.argv[1]?.endsWith("tt-people-proof.mjs")) { const [, , which = "hands", md = "room"] = process.argv; for (const n of which === "all" ? Object.keys(S) : which.split(",")) { TT.resetIds(); TT.mood(md); S[n](); } for (const j of jobs) await shoot(...j); await BR?.close(); }

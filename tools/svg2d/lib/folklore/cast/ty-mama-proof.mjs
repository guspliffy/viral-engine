// Proof sheets of Mama and the feet (B1).   node tools/svg2d/lib/folklore/cast/ty-mama-proof.mjs <heads | bodies | feet | motion | all> [--out dir]
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as TY from "../../legend-toy-look.mjs";
import * as TP from "../../legend-toy-plan.mjs";
import * as H from "./ty-mama-head.mjs";
import * as F from "./ty-feet.mjs";
import { mamaLying } from "./ty-mama.mjs";
import { camera, scene } from "../base/figure.mjs";
import { MOVES } from "../base/moves.mjs";
import { makeMama, makeAdi } from "../base/people/toyol.mjs";
const REF = new URL("../../../../../storyboards/series/legend/toyol/design/ref/", import.meta.url).pathname;
const arg = process.argv.slice(2), oi = arg.indexOf("--out"), OUT = oi >= 0 ? arg.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/toyol/sheets";
const { M, E, lerp, clamp } = TY;
const lab = (s, x, y, z = 18) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${s}</text>`;
const img = (f, x, y, w) => `<image href="file://${REF}${f}" x="${x}" y="${y}" width="${w}"/>`;
const cell = (x, y, w, h, inner, name = "", vb = null, bg = M.wall) => `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="${vb ? vb.join(" ") : `0 0 ${w - 4} ${h - 4}`}" preserveAspectRatio="xMidYMid slice"><rect x="-9999" y="-9999" width="29999" height="29999" fill="${bg}"/>${inner}</svg>` + (name ? lab(name, x + 7, y + 20) : "");
async function sheet(name, W, H2, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H2}" viewBox="0 0 ${W} ${H2}">${TY.defs()}<rect width="${W}" height="${H2}" fill="#14202a"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/ty-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const req = createRequire(import.meta.url); let pw; for (const p of ["playwright", "/opt/node22/lib/node_modules/playwright", "playwright-core"]) { try { pw = req(p); break; } catch { /* next */ } }
  const b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H2 } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(`${OUT}/${name}.jpg`, W, H2, Math.round(svg.length / 1024) + " KB svg");
}
const neck = (h, k, st) => { const [x, y] = h.at.neckTop, c = H.mamaSkin(st), d = `M${x - .13 * k},${y - .05 * k}L${x - .14 * k},${y + .5 * k}H${x + .14 * k}L${x + .13 * k},${y - .05 * k}Z`; return `<path d="${d}" fill="${c.f}" stroke="${E.ink}" stroke-width="${.02 * k}"/><path d="M${x - .13 * k},${y}L${x + .13 * k},${y}L${x + .13 * k},${y + .2 * k}Z" fill="${c.s}" opacity=".6"/>`; };
const bust = (o) => { const h = H.mamaHead({ t: 1, ...o }); return h.back + (o.lying ? "" : neck(h, o.k, o.state)) + h.front; };
const teal = "#3d6c6c";
const SHEETS = {
  async heads() {
    TY.mood("soft"); let s = cell(0, 0, 1240, 380, img("crop-mom-heads.jpg", 0, 0, 1240), "crop-mom-heads");
    s += cell(0, 380, 1240, 380, bust({ x: 162, y: 143, k: 243 }) + bust({ x: 648, y: 190, k: 243, yaw: 28, roll: 8, state: 1, expr: "weak" }) + bust({ x: 1100, y: 235, k: 243, yaw: 26, roll: 14, state: 2, expr: "kindLie" }), "ours: healthy, pale, grey (still 30)", null, teal);
    const w = 206, hh = 280; [0, 15, 32, 45, 58, 72, 85, 105, 130, 155, 180, -160, -120, -85, -58, -32, -15, -25].forEach((y, i) => { s += cell((i % 9) * w, 770 + Math.floor(i / 9) * hh, w, hh, bust({ x: 100, y: 115, k: 160, yaw: y, state: i > 8 ? 1 : 0, ...(i === 17 ? { pitch: 16, blink: 1 } : {}) }), "yaw " + y, null, teal); });
    const Ex = Object.keys(H.MAMA_EXPR), w2 = 265; Ex.forEach((e, i) => { s += cell((i % 7) * w2, 1340 + Math.floor(i / 7) * 300, w2, 300, bust({ x: 130, y: 135, k: 215, yaw: [16, -20, -26][i % 3], expr: e, state: ["weak", "firm"].includes(e) ? 2 : ["kindLie", "scrape", "cough", "secret"].includes(e) ? 1 : 0 }), e, null, teal); });
    s += cell(1240, 0, 310, 380, `<rect width="999" height="999" fill="${M.sheet}"/>` + bust({ x: 150, y: 185, k: 215, yaw: -18, expr: "calmEyesOpen", lying: true }), "lying, from above") + cell(1550, 0, 305, 380, `<rect width="999" height="999" fill="${M.sheet}"/>` + bust({ x: 130, y: 180, k: 200, yaw: 90, roll: -90, expr: "calmEyesOpen", lying: true }), "lying, profile") + cell(1240, 380, 310, 380, `<rect width="999" height="999" fill="${M.sheet}"/>` + bust({ x: 150, y: 185, k: 200, yaw: 42, roll: 18, expr: "shutTight", lying: true, press: 1, state: 1 }), "lying, shutTight") + cell(1550, 380, 305, 380, `<rect width="999" height="999" fill="${M.sheet}"/>` + bust({ x: 150, y: 185, k: 200, yaw: 20, roll: 12, expr: "asleep", lying: true }), "lying, asleep");
    await sheet("mama-heads", 1855, 1340 + 300 * Math.ceil(Ex.length / 7), s, +(process.env.MAX ?? 1200));
  },
  async bodies() {
    TY.mood("soft"); const mom = makeMama(), kid = makeAdi(), w = 260, h = 440; let s = "", i = 0;
    const put = (name, mv, t, yaw, state = 0, k = 58, y = 405, tilt = .1, x = 0, face) => { const f = mv.at(t); mom.state = state; if (face) for (const p of f.people) if (p.P === mom) p.face = { ...p.face, ...face }; s += cell((i % 8) * w, Math.floor(i / 8) * h, w, h, scene(f.people, f.solids, camera({ x: 128 + x, y, k, yaw, tilt })).svg, name, null, teal); i++; };
    const st = MOVES.stand({ a: mom }); for (const [n, y, q] of [["stand 0", 0, 0], ["30, pale", 30, 1], ["-35, grey", -35, 2], ["85", 85, 0], ["-120", -120, 0], ["180", 180, 0]]) put(n, st, 1, y, q);
    const lift = MOVES.carry({ a: mom, b: kid }), sitT = MOVES.table({ a: mom, sit: "chin" }), both = MOVES.bothHands({ a: mom, b: kid }), fl = MOVES.sitFloor({ a: mom }), kn = MOVES.kneel({ a: mom }), hk = MOVES.hugKneel({ a: mom, b: kid }), sq = MOVES.crouch({ a: mom }), stir = MOVES.stir({ a: mom });
    put("carry (7)", lift, 2.5, 20, 0, 58, 405, .1, 0, { expr: "laugh" }); put("carry, turned", lift, 2.5, -40); put("table, chin (10)", sitT, 3, 10, 1, 78, 430, .1, 0, { expr: "laugh" }); put("table (26)", sitT, 3, -25, 1, 78, 430, .1, 0, { expr: "kindLie" }); put("both hands (12)", both, 3.4, 60, 2); put("sit on the floor (16)", fl, 3, 30, 2, 78); put("sit, -50", fl, 3, -50, 2, 78); put("kneel (25)", kn, 2, 25, 1, 72); put("hug kneel (25)", hk, 3.5, 35, 1, 66); put("hug kneel, other side", hk, 3.5, -60, 1, 66); put("squat (27)", sq, 2.2, 40, 1, 78, 405, .1, 0, { expr: "scrape" }); put("stir", stir, 2.5, 30, 1);
    await sheet("mama-bodies", 8 * w, Math.ceil(i / 8) * h, s, +(process.env.MAX ?? 1200));
  },
  async lying() {
    TY.mood("lamp"); const B = TP.VIEWS.BED, L = (p, o) => mamaLying(p, { t: 1, ...o }), pil = (x, y, w, h) => `<path d="M${x - w} ${y - h}q${w} ${-.16 * h} ${2 * w} 0q${.12 * w} ${h} 0 ${2 * h}q${-w} ${.16 * h} ${-2 * w} 0q${-.12 * w} ${-h} 0 ${-2 * h}Z" fill="${M.sheetL}" stroke="${E.ink}" stroke-width="6"/>`, quilt = (a, b, h, x = 0) => `<path d="M${a[0]} ${a[1]}Q${(a[0] + b[0]) / 2} ${a[1] - 22} ${b[0]} ${b[1]}l${x} ${h}H${a[0] - x}Z" fill="${M.q3}" stroke="${E.ink}" stroke-width="6"/>`;
    const bedv = (o, name, i, mood = "lamp") => { TY.mood(mood); const r = L("bed", o), bl = r.at.blanket; s += cell(i * 420, 0, 420, 560, `<rect x="700" y="860" width="600" height="800" fill="${M.sheetD}"/>` + pil(915, 1010, 150, 110) + r.back + r.front + quilt(bl[0], bl[1], 420, 30) + F.foot("held", F.spot(o.turn ? B.footMomLast : B.footMom0, { drop: 1, state: o.state })).svg + r.hands, name, [640, 850, 440, 590]); };
    let s = ""; bedv({ expr: "asleep" }, "bed, asleep", 0); bedv({ expr: "calmEyesOpen", state: 1, yaw: 34, look: [.6, 0] }, "bed, turns her head away (11)", 1, "cold"); bedv({ turn: true, state: 1 }, "bed, last picture (34)", 2);
    const sidev = (o, name, x, y, mood) => { TY.mood(mood); const r = L("side", o); s += cell(x, y, 840, 420, `<rect x="0" y="1190" width="1080" height="230" fill="${M.woodD}"/><path d="M90 1180H930V1230H90Z" fill="${M.sheet}" stroke="${E.ink}" stroke-width="6"/>` + pil(230, 1185, 140, 42) + r.back + r.front + `<path d="M${r.at.blanket[0][0]} ${r.at.blanket[0][1] - 8}Q700 1050 880 1130L890 1240H${r.at.blanket[1][0] - 10}Z" fill="${M.q1}" stroke="${E.ink}" stroke-width="6"/>` + F.foot("side", { drop: o.foot ? 1 : 0 }).svg + r.hands, name, [70, 960, 860, 430]); };
    sidev({ expr: "calmEyesOpen", foot: 1, look: [0, -.4] }, "side, eyes open (5)", 0, 560, "lamp"); sidev({ expr: "asleep", arm: "hang", state: 2 }, "side, the arm hangs down (20)", 840, 560, "moon");
    const facev = (o, name, x, w, h, y = 0) => { TY.mood("lamp"); const r = L("face", o); s += cell(x, y, w, h, `<rect width="1080" height="1920" fill="${M.sheetD}"/>` + pil(560, 900, 560, 420) + r.back + r.front + r.hands, name, [0, 330, 1080, 1590]); };
    facev({ expr: "calmEyesOpen" }, "face, awake (4)", 1260, 420, 560); facev({ expr: "hush", hush: 1, look: [-.8, 0] }, "face, hush", 1680, 660, 980); facev({ expr: "calmEyesOpen", hush: .5, look: [-.8, 0] }, "hush .5", 0, 400, 560, 980); facev({ expr: "hush", hush: 1, talk: .7, look: [-.8, 0] }, "hush, talks", 400, 400, 560, 980);
    await sheet("mama-lying", 2340, 1540, s, +(process.env.MAX ?? 1200));
  },
  async motion() {
    TY.mood("lamp"); const w = 150, N = 14, e = (a, b, t) => H.sm(a, b, t); let s = "", y = 0;
    const row = (h, name, vb, fn) => { for (let i = 0; i < N; i++) s += cell(i * w, y, w, h, fn(i / 12, i), i ? "" : name, vb); y += h; };
    row(240, "4: hush, 12 fps", [80, 330, 1000, 1600], (t) => { const r = mamaLying("face", { t, look: [-.9 * e(0, .15, t), 0], yaw: 10 - 12 * e(.1, .5, t), expr: { from: "calmEyesOpen", to: "hush", u: e(.3, .7, t) }, hush: e(.35, .95, t), pitch: 5 * Math.sin(Math.PI * clamp((t - .9) / .3)), blink: H.sm(.1, .16, t) * (1 - H.sm(.2, .3, t)) }); return `<rect width="1080" height="1920" fill="${M.sheet}"/>` + r.svg; });
    row(200, "11: turns her head away", [690, 860, 430, 560], (t) => { const r = mamaLying("bed", { t, state: 1, expr: { from: "calmEyesOpen", to: "shutTight", u: e(.7, 1, t) }, look: [e(0, .15, t), 0], yaw: 40 * e(.12, .7, t) }); return `<rect width="1080" height="1920" fill="${M.sheet}"/>` + r.svg; });
    row(170, "11: back under the cloth, then pulled out", [300, 1000, 700, 560], (t) => { const u = t < .5 ? 1 - e(0, .45, t) : e(.55, 1.1, t); return F.foot("held", F.spot(TP.VIEWS.BED.footMom0, { t, out: u, dots: 3, state: 1, curl: .6 * (1 - u) })).svg + `<path d="M800 1000Q760 1250 830 1560H1400V1000Z" fill="${M.q3}" stroke="${E.ink}" stroke-width="6"/>`; });
    row(200, "30: his foot, out, back, out, toes curl", [120, 940, 560, 580], (t, i) => { const u = i < 5 ? e(0, .35, t) : i < 7 ? 1 - e(.38, .55, t) : e(.6, 1, t); return F.foot("out", { t, out: u, curl: i < 7 ? .2 : e(.8, 1.05, t), edge: [[250, 900], [290, 1500]] }).svg + `<path d="M250 900L290 1500H-400V900Z" fill="${M.q3}" stroke="${E.ink}" stroke-width="6"/>`; });
    row(150, "the drop trembles, 34: she swallows", [330, 980, 200, 200], (t) => F.foot("held", F.spot(TP.VIEWS.BED.footMom0, { t, drop: 1, tremble: 1 })).svg);
    row(230, "stands and turns her head", [0, 0, 150, 230], (t) => { const h = bust({ x: 72, y: 90, k: 150, t, yaw: -35 + 75 * e(.1, .7, t), look: [e(0, .12, t) * 1.6 - .8, 0], blink: H.sm(.15, .25, t) * (1 - H.sm(.3, .42, t)), expr: { from: "warm", to: "laugh", u: e(.75, 1, t) }, past: (q) => ({ x: 72 + 30 * e(.1, .7, q) }) }); return h; });
    await sheet("mama-motion", N * w, y, s, +(process.env.MAX ?? 1200));
  },
  // the real pictures: room (C), creature (A), blanket + bowl (D), Mama and the feet
  async scene() {
    const TH = await import("../../legend-toy-house.mjs"), PR = await import("../../legend-toy-props.mjs"), T = await import("./toyol.mjs"), V = TP.VIEWS; let s = "", i = 0;
    const put = (name, svg) => { s += cell(i * 440, 0, 440, 780, svg, name, [0, 0, 1080, 1920]); i++; };
    const inBed = (last, mood, fo, mo) => { TY.mood(mood); const H = TH.room("BED", 1, { lamp: 1 }), B = V.BED, F0 = last ? B.footMomLast : B.footMom0, m = mamaLying("bed", { t: 1, ...mo, rim: { side: 1, a: .7 } }), f = F.foot(last ? "heldLast" : "held", F.spot(F0, { t: 1, rim: { a: .8 }, glow: .7, ...fo })), z = last ? B.toyLast : B.toyFrame0;
      const it = T.toyolFront({ ...z, coat: .55, jaw: .7, t: 1, armL: { to: [f.at.sole[0] - 40, f.at.sole[1] + 40], hand: "hold" }, armR: { to: [f.at.ankle[0] + 40, f.at.ankle[1] + 40], hand: "hold" } }), cv = PR.cover("BED", "mom", { from: +(process.env.FROM ?? 228) }), pick = (c, n) => typeof c === "string" ? (n === "front" ? c : "") : c[n] ?? "";
      const a = last ? F.foot("heldLast", F.spot(B.footAdiLast, { who: "adi", drop: 1, t: 1 })) : null;
      return H.out + H.back + it.back + it.armsBehind + it.head + H.mid + m.back + m.front + it.armsFront + it.under + f.foot + (a ? a.foot + a.marks : "") + pick(cv, "back") + pick(cv, "front") + m.hands + it.over + f.marks + H.front + H.light + TY.grade() + TY.vignette(); };
    put("BED, frame 0", inBed(false, "lamp", { drop: 1 }, { expr: "asleep" })); put("BED, three dots", inBed(false, "cold", { dots: 3, state: 1 }, { state: 1, yaw: 34, expr: "calmEyesOpen" })); put("BED, last", inBed(true, "lamp", { drop: 1, state: 1 }, { turn: true, state: 1 }));
    TY.mood("lamp"); { const H = TH.room("MAMA", 1, { lamp: 1 }), r = mamaLying("face", { t: 1, expr: "hush", hush: 1, look: [-.8, 0], rim: { side: -1, a: .7 } }); put("MAMA", H.out + H.back + H.mid + r.svg + H.front + H.light + TY.grade() + TY.vignette()); }
    TY.mood("moon"); { const H = TH.room("SIDE", 1, {}), r = mamaLying("side", { t: 1, expr: "asleep", arm: "hang", state: 2 }), c = PR.cover("SIDE", "mom", {}); put("SIDE", H.out + H.back + H.mid + r.back + r.front + (typeof c === "string" ? c : (c.back ?? "") + F.foot("side", { dots: 5, state: 2 }).svg + (c.front ?? "")) + r.hands + H.front + H.light + TY.grade() + TY.vignette()); }
    TY.mood("cold"); { const H = TH.room("FOOT", 1, { lamp: 1 }), f = F.foot("front", { dots: 5, state: 2, rim: { a: .8 }, glow: .5 }); put("FOOT", H.out + H.back + H.mid + f.svg + (PR.bowl("mom", 800, 1560, 380, { n: 4 }).svg ?? "") + H.front + H.light + TY.grade() + TY.vignette()); }
    await sheet("mama-scene", i * 440, 780, s, +(process.env.MAX ?? 1200));
  },
  async feet() {
    TY.mood("lamp"); const B = TP.VIEWS.BED, sp = F.spot, bed = `<rect x="-900" y="1300" width="4000" height="900" fill="${M.sheetD}"/>`, X = (view, o) => F.foot(view, { t: 1, ...o }).svg, q = (x, y, r) => `<path d="M${x} ${y - r}V${y + r}M${x - r} ${y}H${x + r}" stroke="#0ff" stroke-width="2"/>`;
    let s = cell(0, 0, 520, 400, `<image href="file://${REF}key-i1-v2.jpg" x="-330" y="-1150" width="1083"/>`, "key-i1") + cell(520, 0, 520, 400, X("held", sp(B.footMom0, { drop: 1, rim: { a: .9 }, glow: .8 })), "held, frame 0: the drop", [320, 1000, 520, 400]) + cell(1040, 0, 520, 400, X("held", sp(B.footMom0, { dots: 3, state: 1 })), "held, three dots, paler", [320, 1000, 520, 400]);
    s += cell(1560, 0, 520, 400, X("heldLast", sp(B.footAdiLast, { who: "adi", drop: 1 })) + X("heldLast", sp(B.footMomLast, { drop: 1, state: 1 })), "heldLast, both", [140, 1130, 800, 400]);
    s += cell(0, 400, 700, 700, X("front", { dots: 5, state: 2 }), "front, five dots, grey", [80, 580, 1000, 850]) + cell(700, 400, 690, 700, X("front", { dots: 1, state: 0 }), "front, morning", [80, 580, 1000, 850], M.sheet);
    s += cell(1390, 400, 340, 350, `<image href="file://${REF}key-I4-v1.jpg" x="-150" y="-820" width="640"/>`, "key-I4") + cell(1730, 400, 350, 350, X("own", {}), "own", [230, 1330, 620, 590]) + cell(1390, 750, 340, 350, X("own", { curl: 1, rim: { side: 1 } }), "own, curled", [230, 1330, 620, 590]) + cell(1730, 750, 350, 350, X("own", { drop: 1 }), "own, drop", [230, 1330, 620, 590]);
    [0, .35, .7, 1].forEach((u, i) => { s += cell(i * 347, 1100, 347, 300, X("out", { out: u, curl: i === 3 ? 0 : 0, edge: [[250, 900], [290, 1500]] }) + `<path d="M250 900L290 1500H-400V900Z" fill="${M.q3}" stroke="${E.ink}" stroke-width="6"/>`, "out " + u, [120, 960, 560, 480]); }); s += cell(1388, 1100, 346, 300, X("out", { out: 1, curl: 1, edge: [[250, 900], [290, 1500]] }) + `<path d="M250 900L290 1500H-400V900Z" fill="${M.q3}" stroke="${E.ink}" stroke-width="6"/>`, "out, curl", [120, 960, 560, 480]) + cell(1734, 1100, 346, 300, X("side", { drop: 1 }), "side", [600, 980, 320, 270]);
    [1, 2, 3, 4, 5].forEach((n, i) => { s += cell(i * 260, 1400, 260, 240, X("held", sp(B.footMom0, { dots: n, state: n > 3 ? 2 : n > 1 ? 1 : 0 })), "dots " + n, [310, 1040, 380, 360]); }); [0, .4, 1].forEach((c, i) => { s += cell(1300 + i * 260, 1400, 260, 240, X("held", sp(B.footMom0, { curl: c, who: "adi" })), "his, curl " + c, [310, 1040, 380, 360]); });
    await sheet("feet", 2080, 1640, s, +(process.env.MAX ?? 1200));
  },
};
export { SHEETS, cell, img, sheet, lab, bust };
if (process.argv[1]?.endsWith("ty-mama-proof.mjs")) for (const n of arg[0] === "all" ? Object.keys(SHEETS) : arg) await SHEETS[n]();

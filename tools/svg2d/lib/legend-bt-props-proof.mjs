// After you: F's PROOF of props, prints, storm, dog. node tools/svg2d/lib/legend-bt-props-proof.mjs props | belt | prints | burst | storm | dog | motion | all | one '<js expr>' [--out dir]
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import * as BT from "./legend-bt-look.mjs";
import * as BP from "./legend-bt-plan.mjs";
import * as PR from "./legend-bt-props.mjs";
import * as FP from "./legend-bt-prints.mjs";
import * as ST from "./legend-bt-storm.mjs";
const OUT = process.argv.includes("--out") ? process.argv[process.argv.indexOf("--out") + 1] : "/tmp/F";
const { M } = BT;
// tile = { label, mood, box: [x, y, w, h] of the screen, draw: () => svg, bg }
export async function sheet(T, file, { cols = 4, tw = 280, th } = {}) {
  const { chromium } = createRequire(import.meta.url)("playwright"), br = await chromium.launch(); mkdirSync(OUT, { recursive: true }); let html = "", X = 0, Y = 0, rowH = 0, c = 0, Wd = cols * (tw + 6) + 6;
  T.forEach((q, i) => { BT.resetIds(); BT.mood(q.mood ?? "night"); const [x, y, w, h] = q.box ?? [0, 0, 1080, 1920], body = BT.defs() + (q.bg === false ? "" : `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${q.bg ?? M.night2}"/>`) + q.draw(), H = Math.round(tw * h / w), id = "z" + i + "_"; const kb = Math.round(body.length / 1024);
    html += `<div style="position:absolute;left:${6 + X * (tw + 6)}px;top:${Y}px"><svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${tw}" height="${H}" style="display:block">${body.replace(/\b(?:bt|ku|an|el)([a-z]*\d+)/g, `${id}$1`)}</svg><div style="font:12px sans-serif;color:#ddd">${q.label} ${kb} KB</div></div>`; rowH = Math.max(rowH, H + 20); if (++c % cols === 0) { X = 0; Y += rowH; rowH = 0; } else X++; });
  const pg = await br.newPage({ viewport: { width: Wd, height: Math.ceil(Y + rowH) } }); await pg.setContent(`<body style="margin:0;background:#222">${html}</body>`); await pg.screenshot({ path: `${OUT}/${file}`, type: "jpeg", quality: 88 }); await br.close(); console.log(`${OUT}/${file}`, Wd, Math.ceil(Y + rowH));
}
const S = {
  props: () => sheet([
    { label: "lantern lit", mood: "lantern", box: [300, 1480, 560, 560], draw: () => { const l = PR.lantern({ ...BP.VIEWS.HOOK.lantern, t: 1, stick: { hand: [400, 1640] } }); return l.halo + l.svg; } },
    { label: "swing 20, snow", mood: "lantern", box: [300, 1480, 560, 560], draw: () => PR.lantern({ ...BP.VIEWS.HOOK.lantern, t: 1, swing: 20, snow: 1, stick: { hand: [400, 1640] } }).svg },
    { label: "out, smoke", mood: "storm", box: [300, 1380, 560, 560], draw: () => PR.lantern({ x: 590, y: 1790, r: 105, t: 1, lit: 0, out: 0.8 }).svg },
    { label: "lying, roll 0", mood: "storm", box: [300, 1500, 560, 560], draw: () => PR.lantern({ x: 590, y: 1790, r: 135, t: 1, lit: 0, lie: 1, roll: 0 }).svg },
    { label: "lying, lit, roll 60", mood: "door", box: [300, 1500, 560, 560], draw: () => PR.lantern({ x: 590, y: 1790, r: 135, t: 1, lit: 1, lie: 1, roll: 60 }).svg },
    ...[["brass", {}], ["ring", { ring: 1, swing: 10 }], ["wet", { wet: 1 }], ["iced", { ice: 1 }], ["crack .6", { ice: 1, crack: 0.6 }], ["halves .4", { ice: 1, crack: 1, halves: 0.4 }], ["ice .4", { ice: 0.4 }]].map(([l, q]) => ({ label: "bell " + l, mood: "night", box: [240, 520, 600, 800], draw: () => PR.bell({ ...BP.VIEWS.BELLB.bell, t: 0.33, ...q }).svg })),
    { label: "horse", mood: "home", bg: "#c88446", box: [300, 700, 500, 420], draw: () => PR.horse({ x: 540, y: 1060, h: 300 }).svg },
    ...[0.1, 0.25, 0.4, 0.55, 0.75, 0.92].map((u) => ({ label: "breath u " + u, mood: "lantern", box: [500, 700, 420, 300], draw: () => PR.puff({ x: 560, y: 880, dir: -15, u, size: 260 }) })),
  ], "props.jpg", { cols: 5, tw: 230 }),
  belt: () => sheet([["BELLB", {}, { swing: 9, ring: 0.7 }, "night"], ["LUMP", { frozen: 1 }, { ice: 1 }, "door"], ["RING crack", { frozen: 1 }, { ice: 1, crack: 0.7 }, "storm"], ["halves .35", { frozen: 1 }, { ice: 1, crack: 1, halves: 0.35, wet: 0.6 }, "storm"]].map(([label, b, q, mood], i) => ({ label, mood, draw: () => { const h = PR.insertBelt({ t: 1, walk: i ? 0 : 0.4, breath: 0.5, ...b }), l = PR.bell({ ...BP.VIEWS.BELLB.bell, from: h.at.cord, t: 0.33, ...q }); return h.back + l.svg + h.front; } })), "belt.jpg", { cols: 4, tw: 290 }),
  prints: () => sheet([
    ...[0.15, 0.5, 1].map((p) => ({ label: "above " + p, box: [240, 560, 600, 800], bg: "#7c8fd0", draw: () => FP.above({ x: 540, y: 960, k: 590, press: p }) })),
    { label: "boot in huge", box: [240, 560, 600, 800], bg: "#7c8fd0", draw: () => FP.above({ x: 540, y: 960, k: 590 }) + FP.above({ x: 545, y: 900, k: 210, kind: "boot", inside: true }) },
    ...[0.3, 0.6, 1].map((p) => ({ label: "side huge " + p, box: [200, 1100, 700, 420], bg: "#7c8fd0", draw: () => FP.side({ x: 540, y: 1330, w: 520, press: p, puff: p === 0.6 ? 0.3 : p === 1 ? 0.55 : 0 }) })),
    { label: "side, quiet", box: [200, 1100, 700, 420], bg: "#7c8fd0", draw: () => FP.side({ x: 540, y: 1330, w: 520 }) },
    { label: "side boot", box: [200, 1100, 700, 420], bg: "#7c8fd0", draw: () => FP.side({ x: 540, y: 1330, w: 190, kind: "boot" }) },
    ...["LONG", "AFTER", "ROW", "HOOK", "FRONTH", "CHASE"].map((v) => ({ label: v, bg: "#7c8fd0", mood: v === "CHASE" ? "storm" : "night", box: [0, 700, 1080, 1220], draw: () => FP.row(v, v === "HOOK" ? 2 : v === "ROW" ? 16 : 8, v === "CHASE" ? { last: FP.hit(0.2) } : v === "LONG" ? { lamp: { x: 640, y: 1250, r: 420 } } : {}) })),
  ], "prints.jpg", { cols: 4, tw: 290 }),
  burst: () => sheet([0.02, 0.06, 0.1, 0.16, 0.22, 0.3, 0.4, 0.52, 0.7].map((s) => ({ label: "side s " + s, box: [100, 950, 880, 520], bg: "#7c8fd0", draw: () => FP.side({ x: 540, y: 1330, w: 520, ...FP.hit(s) }) })).concat([0.06, 0.16, 0.3].map((s) => ({ label: "CHASE s " + s, mood: "storm", box: [100, 900, 880, 520], bg: "#bccade", draw: () => FP.row("CHASE", 7, { last: FP.hit(s) }) }))), "burst.jpg", { cols: 3, tw: 380 }),
  storm: () => sheet(["WHIRL", "BEHIND", "ASIDE", "HIGH", "FREE", "NEXT", "STAMP", "CHASE", "SHAKE", "ROAR", "ROAR .15", "ROAR .4", "ROAR .7", "WHIRL t2", "CHASE t2"].map((q) => [q.split(" ")[0], q, q.startsWith("ROAR .") ? +q.slice(5) : 1, q.endsWith("t2") ? 2.4 : 1.3]).map(([v, label, open, t]) => ({ label, mood: "storm", draw: () => { const s = ST.storm(v, t, { open, home: v === "CHASE" ? 0.7 : 0, cedar: v === "ASIDE" ? 0.12 : null, lamp: v === "WHIRL" ? { x: 700, y: 1520, r: 330 } : null }); return s.back + ST.fall(t, v, "back") + s.mid + heads(v) + s.front + ST.fall(t, v, "front") + s.light + BT.grade(); } })), "storm-views.jpg", { cols: 5, tw: 230 }),
  motion: () => { const T = []; for (let i = 0; i < 8; i++) { const s = i / 12 + 0.01; T.push({ label: "print " + i, box: [140, 940, 800, 520], bg: "#7c8fd0", draw: () => FP.side({ x: 540, y: 1330, w: 480, ...FP.hit(s) }) }); }
    for (let i = 0; i < 8; i++) { const s = i / 12; T.push({ label: "half pressed " + i, box: [140, 940, 800, 520], bg: "#7c8fd0", draw: () => FP.side({ x: 540, y: 1330, w: 480, t: s, ...FP.hit(s * 1.6 + 0.04, { half: 0.5 }) }) }); }
    for (let i = 0; i < 8; i++) { const s = i / 12; T.push({ label: "rings " + i, box: [240, 560, 600, 700], draw: () => PR.bell({ ...BP.VIEWS.BELLB.bell, t: s, ring: PR.ringOut(s), swing: PR.swingOut(s) }).svg }); }
    for (let i = 0; i < 8; i++) { const u = i / 7; T.push({ label: "lump " + i, mood: "storm", box: [240, 560, 600, 700], draw: () => PR.bell({ ...BP.VIEWS.BELLB.bell, t: u, ice: 1, crack: Math.min(1, u * 2.4), halves: Math.max(0, (u - 0.45) / 0.55), wet: u }).svg }); }
    for (let i = 0; i < 8; i++) { const t = 0.12 + i / 8; T.push({ label: "breath " + i, mood: "lantern", box: [200, 560, 640, 480], draw: () => F0(330, 760) + PR.breath(t, { x: 700, y: 940, dir: 200, size: 260, pull: [330, 760] }) + PR.inhale(t, { x: 330, y: 760, r: 260, n: 16 }) }); }
    return sheet(T, "props-motion.jpg", { cols: 8, tw: 142 }); },
  dog: () => sheet([["wag + jump", { happy: 1 }], ["sniffs", { happy: 0.3, scared: 0.2 }], ["freezes", { happy: 0, scared: 0.45 }], ["ears flat, back", { happy: 0, scared: 0.8 }], ["growls", { happy: 0, scared: 1, bark: 0.25 }], ["barks", { happy: 0, scared: 1, bark: 1 }]].map(([l, q], i) => ({ label: l, box: [0, 900, 720, 760], draw: () => { const d = PR.dog(0.4 + i * 0.7, { x: 330, y: 1560, ...q }); return d.back + ((i === 3 || i === 4) ? "" : `<rect x="0" y="1010" width="720" height="30" fill="${M.fence}" stroke="${M.ink}" stroke-width="5"/>`) + d.front; } })), "dog.jpg", { cols: 3, tw: 380 }),
};
const F0 = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="70" ry="84" fill="${M.gap}"/><circle cx="${x}" cy="${y}" r="8" fill="#dff6ff"/>`;
function heads(v) { return Object.entries(BP.VIEWS[v].heads).map(([w, h]) => `<ellipse cx="${h.x}" cy="${h.y}" rx="${h.k * 0.4}" ry="${h.k * 0.5}" fill="#776" opacity=".6"/>`).join(""); }
if (process.argv[1]?.endsWith("legend-bt-props-proof.mjs")) { const a = process.argv[2]; if (a === "one") await eval(`(async()=>{${process.argv[3]}})()`); else for (const c of a === "all" ? Object.keys(S) : [a]) await S[c](); }

// Proof sheets of her wings (A2).   node tools/svg2d/lib/folklore/cast/owl2-wings-proof.mjs <sheet> [outdir]
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as LZ from "../../legend-lz-look.mjs";
import * as LP from "../../legend-lz-plan.mjs";
import * as W from "./owl2-wings.mjs";
import * as F from "./owl2-flight.mjs";
import * as OW from "./owl2.mjs";
const { owlHead, neck } = OW;
const { M, E } = LZ, require = createRequire("/home/user/viral-engine/x.js"), V = LP.VIEWS;
const REF = "/home/user/viral-engine/storyboards/series/legend/lechuza-redo/design/ref/";
const which = process.argv[2] ?? "coat", OUT = process.argv[3] || "/mnt/project-files/videos/folklore-legend/lechuza-redo/sheets";
const lab = (s, x, y, z = 40) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`;
const cell = (i, cols, n, inner, vb = "0 0 1080 1920", o = {}) => { const [, , vw, vh] = vb.split(" ").map(Number), w = o.w ?? 360, h = w * vh / vw; return `<svg x="${(i % cols) * w}" y="${Math.floor(i / cols) * h}" width="${w - 4}" height="${h - 4}" viewBox="${vb}"><rect x="-500" y="-500" width="3000" height="3500" fill="${o.bg ?? M.night2}"/>${inner}${lab(n, +vb.split(" ")[0] + 14, +vb.split(" ")[1] + 14 + vw * .035, vw * .038)}</svg>`; };
const img = (f, w = 1080) => `<image href="file://${REF}${f}" x="0" y="0" width="${w}"/>`;
async function sheet(name, w, h, body, max = 1200) {
  const { chromium } = require("playwright"), svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${LZ.defs()}<rect width="${w}" height="${h}" fill="#2a2233"/>${body}</svg>`;
  if (/NaN|undefined/.test(svg)) console.log("!! NaN / undefined", svg.match(/.{60}(NaN|undefined).{30}/)?.[0]);
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/ow-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(`${OUT}/${name}.jpg`, w, h, Math.round(svg.length / 1024) + " KB svg");
}
const kb = (n, s) => (console.log(n, Math.round((typeof s === "string" ? s : s.back + s.front).length / 1024) + " KB"), typeof s === "string" ? s : s.back + s.front);
const FR = (v, h, c = {}) => { const B = OW.owlBody ? OW.owlBody("front", { ...v, t: 1, wings: "none" }) : { back: "", front: "" }, H = owlHead({ ...v, t: 1, ...h }), C = W.coat({ ...v, t: 1, ...c }); return (B.back ?? "") + B.front + C.front + neck({ from: B.neckFrom ?? [v.x, v.y + .95 * v.k], to: H.at.neckTop, dirFrom: -90, dirTo: H.at.neckDir, k: v.k }) + (H.back ?? "") + H.front; };
LZ.mood("threat");
const yard = `<rect y="-400" width="1080" height="2400" fill="${M.night}"/><rect y="700" width="1080" height="1400" fill="${M.night2}"/><rect y="1480" width="1080" height="600" fill="${M.ground}"/>`, moon = (v) => `<path d="M${v.x - v.r} ${v.y}a${v.r} ${v.r * .985} 0 1 0 ${v.r * 2} 0a${v.r} ${v.r * .985} 0 1 0 ${-v.r * 2} 0" fill="${M.moonDisc}"/>`;
const both = (f) => f.back + f.front, blob = (x, y, w, h, c = M.gown) => `<path d="M${x - w} ${y + h}C${x - w * 1.1} ${y - h * .4} ${x - w * .5} ${y - h} ${x} ${y - h}S${x + w * 1.1} ${y - h * .4} ${x + w} ${y + h}Z" fill="${c}" stroke="${E.ink}" stroke-width="7"/>`;
const luz = (v, mid = "") => blob(v.x, v.y + v.k * 2.2, v.k * .95, v.k * 1.75) + mid + `<ellipse cx="${v.x}" cy="${v.y}" rx="${v.k * .43}" ry="${v.k * .5}" fill="${M.hair}" stroke="${E.ink}" stroke-width="7"/>`;
const SHEETS = {
  async coat() {
    const v = V.FRONT.heads.owl, w = 400, c = "80 100 960 1500", bg = yard + moon(V.FRONT.moon), F1 = (i, n, h, st) => cell(i, 4, n, bg + FR(v, h, st) + luz(V.FRONT.heads.luz), c, { w }), Z = (i, n, st) => cell(i, 4, n, bg + FR(v, { smile: 1 }, st), "160 740 800 560", { w });
    await sheet("wings-coat", 1600, 1810, cell(0, 4, "key-I4", img("key-I4.jpg"), "120 100 960 1500", { w }) + F1(1, "rest", { smile: 1 }) + F1(2, "openL 1 (Nico is out)", { smile: 1 }, { openL: 1, bumpL: { size: 0 } }) + F1(3, "openR 1", { smile: .2, look: [.7, .6] }, { openR: 1, openL: 1, bumpL: { size: 0 } })
      + `<g transform="translate(0 625)">` + [0, .5, 1].map((b, i) => Z(i, "breath " + b, { bumpL: { breath: b } })).join("") + Z(3, "stir .5 (both)", { bumpL: { stir: .5 }, bumpR: { stir: .5 } }) + `</g><g transform="translate(0 905)">` + [.15, .35, .6].map((b, i) => Z(i, "openR " + b, { openR: b })).join("") + Z(3, "stir .8 (L)", { bumpL: { stir: .8 } }) + `</g>`
      + `<g transform="translate(0 1185)">` + ((r) => cell(0, 4, "wrapped (8)", yard + moon(V.ROOF.moon) + ((W0, H) => W0.back + W0.front + H.front)(W.wrapped({ ...r, t: 1, bumpL: { stir: .5 } }), owlHead({ ...r, t: 1, cry: 1 })), "60 80 1000 1250", { w }))(V.ROOF.heads.owl) + [[.75, 0], [1, 0], [1, .5]].map(([u, s], i) => cell(i + 1, 4, `land ${u} settle ${s}`, yard + ((l) => l.front + owlHead({ ...v, y: v.y + l.dy, t: 1 }).front)(W.land(u, { ...v, t: 1, settle: s })), "0 -100 1080 1660", { w: 390 })).join("") + `</g>`, 1200); },
  async gate() { let s = ""; const n = 10, w = 300; for (let i = 0; i < n; i++) { const t = i / 12, u = Math.min(1, t / (10 / 30)), up = Math.max(0, Math.min(1, (t - .5) / .2)); s += cell(i, 5, `${t.toFixed(2)} s`, yard + luz(V.JUMP.heads.luz) + kb("gate " + i, W.gate(u, { up, t })) + F.strayFeathers(t, { at: .5, from: [540, 700], power: 1500, n: 9, seed: 3, size: 150 }), undefined, { w }); } await sheet("wings-gate", 1500, 1066, s); },
  async flight() {
    let s = ""; const w = 400, one = (i, n, p, st, sky = moon(V.FLY1.moon)) => { const f = F.flight(p, { t: .7, ...st }); console.log(n, Math.round((f.back + f.front).length / 1024), "KB"); return cell(i, 4, n, yard.replace(/<rect y="1480".*$/, "") + sky + both(f), undefined, { w }); };
    s += cell(0, 4, "crop-fly", `<image href="file://${REF}crop-fly.jpg" x="0" y="300" width="1080"/>`, undefined, { w }) + one(1, "FLY1", "FLY1", {}) + one(2, "FLY2, sheet 1", "FLY2", { sheet: 1 }, "") + one(3, "FLY3, spill 1", "FLY3", { spill: 1 }, "");
    for (let i = 0; i < 8; i++) { const t = i / 12, j = Math.min(1, t / .4); s += `<g transform="translate(0 712)">` + cell(i, 8, `jerk ${t.toFixed(2)} s`, yard.replace(/<rect y="1480".*$/, "") + moon(V.FLY1.moon) + both(F.flight("FLY1", { t, jerk: j, ...F.flap(t, .45, .1) })), "0 200 1080 1300", { w: 200 }) + `</g>`; }
    for (let i = 0; i < 8; i++) { const t = i / 12; s += `<g transform="translate(0 954)">` + cell(i, 8, `spill ${t.toFixed(2)} s`, yard.replace(/<rect y="1480".*$/, "") + both(F.flight("FLY3", { t, spill: Math.min(1, t / .27), jerk: Math.min(1, t / .4), ...F.flap(t, 2.2) })), "0 100 1080 1300", { w: 200 }) + `</g>`; }
    await sheet("wings-flight", 1600, 1196, s); },
  async walls() {
    let s = ""; const w = 300, A = (i, n, view, st, mid = "", over = "") => { const f = W.featherWall(view, { t: .4, ...st }); console.log(n, Math.round((f.back + f.front).length / 1024), "KB"); return cell(i, 5, n, yard + f.back + over + mid + f.front, undefined, { w }); }, L = luz(V.LEFTW.heads.luz), H = owlHead({ ...V.LEFTW.heads.owl, t: 1, smile: .5, look: [-.6, .8] }).front, arm = (p) => `<path d="M690 1420Q560 1420 ${p[0]} ${p[1]}" fill="none" stroke="${E.ink}" stroke-width="92" stroke-linecap="round"/><path d="M690 1420Q560 1420 ${p[0]} ${p[1]}" fill="none" stroke="${M.gown}" stroke-width="78" stroke-linecap="round"/>`;
    [0, .25, .5, .75, 1].forEach((q, i) => { s += A(i, "LEFTW tips " + q, "LEFTW", { tips: q }, L, H); });
    const RL = luz(V.RIGHTW.heads.luz); s += A(5, "RIGHTW", "RIGHTW", {}, RL) + A(6, "RIGHTW breath 1", "RIGHTW", { bump: { breath: 1 } }, "") + A(7, "RIGHTW arms 1", "RIGHTW", { arms: 1 }) + A(8, "arms 1 + Luz", "RIGHTW", { arms: 1 }, arm([402, 1190]) + arm([438, 1300]) + RL) + A(9, "FEATH rest", "FEATH", {});
    s += A(10, "FEATH rise .5", "FEATH", { rise: .5 }) + A(11, "rise 1", "FEATH", { rise: 1 }) + A(12, "part .4", "FEATH", { rise: 1, part: .4 }) + A(13, "part 1", "FEATH", { rise: 1, part: 1 }) + A(14, "part 1 + foot", "FEATH", { rise: 1, part: 1 }, blob(540, 1010, 95, 190, M.skin));
    await sheet("wings-walls", 1500, 1599, s); },
  async claw() { let s = ""; for (let i = 0; i < 8; i++) { const t = i / 12, f = F.clawEdge({ t, pull: Math.max(0, Math.min(1, (t - .15) / .3)) }); s += cell(i, 4, `${t.toFixed(2)} s`, yard.replace(/<rect y="1480".*$/, "") + `<rect y="1080" width="1080" height="900" fill="${M.owall}"/><rect y="1050" width="1080" height="46" fill="${M.owallL}" stroke="${E.ink}" stroke-width="6"/>` + kb("claw " + i, f), "0 160 1080 1600", { w: 300 }); } await sheet("claw", 1200, 890, s); },
  async big() { const f = { coat: () => yard + moon(V.FRONT.moon) + FR(V.FRONT.heads.owl, { smile: 1 }), feath: () => both(W.featherWall("FEATH", {})), fly2: () => yard + both(F.flight("FLY2", { t: .3 })), left: () => yard + both(W.featherWall("LEFTW", { tips: 1 })) }[process.argv[4]]; await sheet("big-" + process.argv[4], 1080, 1920, f(), 1100); },
};
// ---------- the gate board.   node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/cast/owl2-wings-proof.mjs
const SH = [["S11", (t) => { const l = W.land(Math.min(1, t * 4), { ...V.FRONT.heads.owl, t, settle: clamp(t * 3 - .8) }); return l.front; }], ["S12", (t) => W.coat({ ...V.FRONT.heads.owl, t, bumpL: { breath: W.babyBreath(t), stir: clamp(t) }, bumpR: { stir: clamp(t - .5) } }).front], ["S15", (t) => W.coat({ ...V.FRONT.heads.owl, t, openR: clamp((t - .5) * 4), openL: clamp(t * 4) }).front], ["S07", (t) => W.gate(clamp(t * 3), { up: clamp((t - 1) * 5), t })],
  ["S10a", (t) => both(F.flight("FLY1", { t, jerk: clamp((t - .8) * 2.5), ...F.flap(t, .45) }))], ["S10b", (t) => both(F.flight("FLY2", { t, sheet: clamp((t - .6) * 6), jerk: clamp((t - .4) * 2.5), ...F.flap(t, 1) }))], ["S10c", (t) => both(F.flight("FLY3", { t, spill: clamp((t - 1) * 3.7), jerk: clamp((t - 1) * 2.5), ...F.flap(t, 2.2) }))], ["S09", (t) => both(F.clawEdge({ t, pull: clamp((t - .5) * 3) }))], ["S08", (t) => both(W.wrapped({ ...V.ROOF.heads.owl, t }))],
  ["S13", (t) => both(W.featherWall("LEFTW", { t, tips: t / 2 }))], ["S14", (t) => both(W.featherWall("RIGHTW", { t, arms: clamp(t) }))], ["S15b", (t) => both(W.featherWall("FEATH", { t, rise: clamp(t * 2), part: clamp(t - .8) }))]];
const clamp = LZ.clamp;
export const TIMELINE = SH.map(([id], i) => ({ id, at: i * 2, end: i * 2 + 2, from: i * 2, to: i * 2 + 2 }));
export const DURATION = SH.length * 2;
export function draw(t) { LZ.resetIds(); LZ.mood("threat"); const i = Math.min(SH.length - 1, Math.floor(t / 2)); return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${SH[i][1](t - i * 2)}</svg>`; }
if (process.argv[1]?.endsWith("owl2-wings-proof.mjs")) await SHEETS[which]();

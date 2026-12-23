// Proof sheets of the dead (A1): node shroud-proof.mjs <faces|front|forms|motion> <out.svg>
import * as SC from "../../legend-sc-look.mjs";
import * as SP from "../../legend-sc-plan.mjs";
import * as SH from "./shroud.mjs";
import { writeFileSync } from "node:fs";
const [, , what = "front", out = "/tmp/sc-a1/f.svg", arg] = process.argv; SC.resetIds(); SC.mood("night"); let s = "", W = 1080, HH = 1920;
const kb = (n, g, t0) => console.log(n, (g.length / 1024).toFixed(0) + "KB", (performance.now() - t0).toFixed(0) + "ms");
// a stand-in for a living person: only a size and a place
export const dummy = ([x, y, k, yaw = 0], fy = 1800, col = "#a08a80") => { const q = Math.sin((yaw * Math.PI) / 180) * 0.12 * k; return `<g stroke="${SC.E.ink}" stroke-width="7"><path d="M${x - 0.55 * k} ${fy}L${x - 0.62 * k} ${y + 1.1 * k}Q${x} ${y + 0.55 * k} ${x + 0.62 * k} ${y + 1.1 * k}L${x + 0.55 * k} ${fy}Z" fill="#6b4a38"/><ellipse cx="${x}" cy="${y}" rx="${0.36 * k}" ry="${0.5 * k}" fill="${col}"/></g><path d="M${x - 0.15 * k + q} ${y}h${0.1 * k}M${x + 0.05 * k + q} ${y}h${0.1 * k}M${x - 0.06 * k + q} ${y + 0.25 * k}h${0.12 * k}" stroke="#222" stroke-width="6"/>`; };
export const cross = ([x, y], h, l = 8) => `<g transform="translate(${x} ${y}) rotate(${l})" fill="#7e4a2c" stroke="${SC.E.ink}" stroke-width="8"><rect x="${-h * 0.08}" y="${-h / 2}" width="${h * 0.16}" height="${h}"/><rect x="${-h * 0.3}" y="${-h * 0.26}" width="${h * 0.6}" height="${h * 0.15}"/></g>`;
const cell = (n, x, y, w, h, vb, f, bg = SC.M.sky) => { const t0 = performance.now(), g = f(); kb(n, g, t0); s += `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb.join(" ")}"><rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="${bg}"/>${g}</svg>`; };
const V = SP.VIEWS, F = (o) => o.back + o.front;
export const FORMS = {
  FRONT: (t = 1.2, o = {}) => { const L = SH.lane({ t, hands: { u: 1 }, ...o }); return L.back + dummy(V.FRONT.boy) + L.front + cross(V.FRONT.cross.at, 640); },
  EAR: (t = 1.4, o = {}) => { const L = SH.lane({ view: "EAR", t, drip: { u: 0.7, to: [420, 1590] }, ...o }); return L.back + dummy(V.EAR.boy, 1920) + L.front; },
  SIDE: (t = 1, o = {}) => { const L = SH.flow({ view: "SIDE", t, u: 1, walk: 0.5, ...o }), c = V.SIDE.circle; return L.back + `<ellipse cx="${c.c[0]}" cy="${c.c[1]}" rx="${c.rx}" ry="${c.ry}" fill="none" stroke="#f8f8f0" stroke-width="12"/>` + dummy(V.SIDE.boy, 1620) + dummy(V.SIDE.girl, 1620, "#f2b890") + L.front; },
  WALK: (t = 1, o = {}) => { const L = SH.flow({ view: "WALK", t, walk: t / 0.62, ...o }); return L.back + dummy(V.WALK.boy, 1920); },
  SNIFF: (t = 1, o = {}) => F(SH.wall({ t, x: 640, side: "left", faces: V.SNIFF.faces.map((f, i) => ({ x: f[0], y: f[1], k: f[2], yaw: f[3], sniff: 0.8, kind: [1, 0, 3][i] })), bottom: 1690, ...o })) + dummy(V.SNIFF.girl, 1920, "#f2b890"),
  GRAB: (t = 1, o = {}) => F(SH.wall({ t, x: 700, side: "right", faces: V.GRAB.faces, rays: { to: [790, 1010], u: 1 }, turn: { to: [410, 760], u: 1 }, ...o })) + dummy(V.GRAB.girl, 1400, "#f2b890") + cross([790, 1010], 430, 4) + SH.armSleeve({ from: [790, 1040], to: [700, 1010], u: 1 }).front,
  GLASSAIR: (t = 1, o = {}) => F(SH.wall({ t, x: 500, side: "left", faces: V.GLASSAIR.faces, hand: { at: [420, 930, 420], u: 1 }, ...o })) + dummy(V.GLASSAIR.girl, 1920, "#f2b890"),
  WINDOW: (t = 2.6, o = {}) => F(SH.window({ t, hero: { x: 500, y: 830, k: 560, u: 1 }, bend: 1, ...o })) + `<path d="M90 120H990V1640H90ZM540 120V1640M90 505H990M90 895H990M90 1290H990" fill="none" stroke="#5a4030" stroke-width="22"/>`,
  POUR5: (t = 1) => F(SH.pour({ t, u: 0.5 })), POUR: (t = 1, o = {}) => F(SH.pour({ t, u: 1, ...o })) + `<ellipse cx="640" cy="1590" rx="380" ry="130" fill="none" stroke="#f8f8f0" stroke-width="12"/>` + dummy(V.POUR.girl, 1600, "#f2b890"),
  RISE: (t = 1, o = {}) => F(SH.rise({ t, u: 1, ...o })) + `<path d="M380 930H1010M380 1130H1010M380 1330H1010" stroke="#7a5a40" stroke-width="26"/>` + SH.feetRow({ ...V.EVENING.feetRow, h: 90 }).back,
  DAWN: (t = 1, o = {}) => F(SH.empty({ t, u: 1, lie: 1, ...o })), DAWN4: (t = 1) => F(SH.empty({ t, u: 0.45 })), DAWNM: (t = 1) => F(SH.empty({ t, u: 1, lie: 1, mist: 0.5 })),
};
const VB = [0, 0, 1080, 1920];
if (what === "faces") { W = 1800; HH = 1980; const C = (n, x, y, w, h, o) => cell(n, x, y, w, h, [-0.62 * 300 * (w / 300), -0.7 * 300 * (w / 300), 1.24 * w, 1.24 * h], () => SH.face({ x: 0, y: 0, k: w * 0.95, t: 1, ...o }).back, SC.M.shroudS);
  for (let i = 0; i < 6; i++) { C("k" + i, i * 225, 0, 225, 300, { kind: i, seed: 2, suck: 0.8 }); C("k40", i * 225, 300, 225, 300, { kind: i, seed: 3, suck: 0.3, yaw: i % 2 ? 40 : -40 }); C("k80", i * 225, 600, 225, 300, { kind: i, seed: 4, suck: 0.8, yaw: i % 2 ? -80 : 80 }); }
  [{ press: 0.25 }, { press: 0.5 }, { press: 1, suck: 0 }, { suck: 1 }, { blow: 1 }, { talk: 1, sniff: 1 }].forEach((o, i) => C(JSON.stringify(o), i * 225, 900, 225, 300, { kind: 0, seed: 5, ...o })); [{ flat: 1 }, { flat: 1, kind: 2, roll: 170 }, { light: "candle" }, { light: "dawn" }, { slide: 1, suck: 1 }, { patch: 1, kind: 4 }].forEach((o, i) => C(JSON.stringify(o), i * 225, 1200, 225, 300, { kind: 1, seed: 6, suck: 0.5, ...o }));
  cell("hero", 1350, 0, 450, 640, [-450, -640, 900, 1280], () => SH.face({ x: 0, y: 0, k: 860, t: 1, kind: 1, seed: 2, suck: 1 }).back, SC.M.shroudS); s += `<image href="data:image/jpeg;base64,${arg ? (await import("node:fs")).readFileSync(arg).toString("base64") : ""}" x="1350" y="650" width="450" height="640"/>`; [90, 120, 160].forEach((k, i) => cell("k" + k, 1350 + i * 150, 1300, 150, 200, [-75, -100, 150, 200], () => SH.face({ x: 0, y: 0, k, t: 1, kind: i, seed: 2, suck: 1 }).back, SC.M.shroudS)); HH = 1500; }
if (what === "front") cell("FRONT", 0, 0, 1080, 1920, VB, () => FORMS.FRONT(arg ? +arg : 1.2));
if (FORMS[what]) cell(what, 0, 0, 1080, 1920, VB, () => FORMS[what](arg ? +arg : undefined));
if (what === "forms") { W = 1800; HH = 1600; ["EAR", "SIDE", "WALK", "SNIFF", "GRAB", "GLASSAIR", "WINDOW", "POUR5", "POUR", "RISE"].forEach((k, i) => cell(k, (i % 5) * 360, Math.floor(i / 5) * 640, 360, 640, VB, () => FORMS[k]())); SC.mood("dawn"); HH = 1920; ["DAWN4", "DAWN", "DAWNM"].forEach((k, i) => cell(k, i * 360, 1280, 360, 640, VB, () => FORMS[k](), SC.M.sky)); }
if (what === "motion") { W = 2160; HH = 1920; const N = 12, w = 180, h = 320, row = (y, f) => { for (let i = 0; i < N; i++) cell("m", i * w, y, w, h, VB, () => f(i / 12, i)); };
  row(0, (t) => FORMS.FRONT(t, { big: { tilt: SC.lerp(-14, 10, SC.clamp(t / 0.6)) }, walk: Math.min(1, t / 0.35) })); row(320, (t, i) => FORMS.FRONT(i * 0.3)); row(640, (t) => FORMS.EAR(t * 3.2)); row(960, (t, i) => FORMS.GRAB(1, { turn: { to: [410, 760], u: i / 5 } })); row(1280, (t, i) => FORMS.SIDE(t, { u: i / 11, walk: t / 0.62 })); SC.mood("dawn"); row(1600, (t, i) => F(SH.empty({ t, u: i / 5, lie: (i - 4) / 4, mist: (i - 8) / 4 }))); }
if (import.meta.url.endsWith(process.argv[1]?.split("/").pop())) writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${HH}" viewBox="0 0 ${W} ${HH}">${SC.defs?.() ?? ""}<rect width="${W}" height="${HH}" fill="#0c1220"/>${s}</svg>`);

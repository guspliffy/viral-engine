// Proof sheets of legend-iz-under + legend-iz-light with stand-in people. A4, 22 Dec 2026.
//   node tools/svg2d/lib/legend-iz-under-proof.mjs grey|views|light|kiss|one|bare|bareall|steps [VIEW,VIEW ...] [t]   -> PNGs + index.json in /tmp/iz-a4/<job>/ (sheet.py glues them)
import { createRequire } from "node:module"; import fs from "node:fs";
import * as IZ from "./legend-iz-look.mjs"; import * as IP from "./legend-iz-plan.mjs"; import * as IU from "./legend-iz-under.mjs"; import * as IL from "./legend-iz-light.mjs";
const { chromium } = createRequire(import.meta.url)("playwright"), { M, E } = IZ;
const el = (x, y, rx, ry, f, r = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${M.ink}" stroke-width="6" transform="rotate(${r} ${x} ${y})"/>`;
const body = (x, y, k, f, w = 1.5, h = 4) => `<path d="M${x - k * 0.3},${y + k * 0.4}Q${x - k * w * 0.8},${y + k * 0.6} ${x - k * w},${y + k * h}L${x + k * w},${y + k * h}Q${x + k * w * 0.8},${y + k * 0.6} ${x + k * 0.3},${y + k * 0.4}Z" fill="${f}" stroke="${M.ink}" stroke-width="6"/><path d="M${x + k * 0.1},${y + k * 0.42}Q${x + k * 0.5},${y + k * 2} ${x + k * 0.2},${y + k * h}L${x + k * w},${y + k * h}Q${x + k * w * 0.8},${y + k * 0.6} ${x + k * 0.3},${y + k * 0.4}Z" fill="${{ [M.tunic]: M.tunicD, [M.robe]: M.robeD, [M.rag]: M.ragD }[f] ?? f}"/>`;
const him = ([x, y, k, yaw = 0]) => body(x, y, k, M.tunic) + el(x, y - k * 0.08, k * 0.5, k * 0.56, M.hair) + (Math.abs(yaw) > 120 ? "" : el(x + k * 0.1 * Math.sign(yaw), y + k * 0.08, k * 0.37, k * 0.45, M.skin));
const hag = ([x, y, k, yaw = 0]) => body(x + k * 0.5, y, k, M.rag, 0.9, 4) + el(x, y - k * 0.05, k * 0.46, k * 0.58, M.hhair) + el(x + k * 0.08 * Math.sign(yaw), y + k * 0.1, k * 0.33, k * 0.42, M.hskin) + el(x, y + k * 0.26, k * 0.2, k * 0.1, M.throat);
const iza = ([x, y, k, yaw = 0], h = 4.6) => body(x, y, k, M.robe, 1.4, h) + `<path d="M${x},${y - k * 0.62}C${x + k * 0.8},${y - k * 0.6} ${x + k * 0.6},${y + k * 1.6} ${x + k * 0.8},${y + k * Math.min(2.6, h)}L${x - k * 0.8},${y + k * Math.min(2.6, h)}C${x - k * 0.6},${y + k * 1.6} ${x - k * 0.8},${y - k * 0.6} ${x},${y - k * 0.62}Z" fill="${M.hair}" stroke="${M.ink}" stroke-width="6"/>` + (Math.abs(yaw) > 100 ? "" : el(x + k * 0.06 * Math.sign(yaw), y + k * 0.06, k * 0.36, k * 0.46, M.wskin));
const flame = ([x, y], k = 1) => `<path d="M${x},${y - 70 * k}Q${x + 34 * k},${y - 10 * k} ${x},${y + 12 * k}Q${x - 34 * k},${y - 10 * k} ${x},${y - 70 * k}Z" fill="${E.flame}"/><path d="M${x},${y - 40 * k}Q${x + 16 * k},${y - 6 * k} ${x},${y + 6 * k}Q${x - 16 * k},${y - 6 * k} ${x},${y - 40 * k}Z" fill="${E.flameCore}"/>`;
const eyes = (x, y, k) => el(x, y, k * 0.42, k * 0.5, M.rockD) + el(x, y + k * 0.8, k * 0.8, k * 0.8, M.rockD) + `<circle cx="${x - k * 0.14}" cy="${y}" r="${k * 0.05}" fill="${E.hagEye}"/><circle cx="${x + k * 0.14}" cy="${y}" r="${k * 0.05}" fill="${E.hagEye}"/>`;
function people(view, U) {
  const [b, s] = view.split("."), V = IP.VIEWS[b], P = s && V[s] ? { ...V, ...V[s] } : V, faces = []; let o = ""; const F = (h, q = 0.6) => { if (h && h[1]) faces.push([h[0], h[1], h[2] * q]); };
  if (view === "SCREAM.wall") { for (let i = 0; i < 9; i++) { const [x, y, k] = U.at("ledge", i); o += eyes(x, y - k * 1.1, k); } return { o, faces }; }
  if (view === "SNIFF.wide") V.wide.sleepers.forEach(([x, y, k]) => { o += body(x, y, k, M.rag, 0.6, 3.4) + el(x, y, k * 0.42, k * 0.55, M.hhairD); });
  if (view === "HANDS.B") for (let i = 0; i < 11; i++) { const a = i * 0.571 + 0.2; o += eyes(530 + Math.cos(a) * 440, 1130 + Math.sin(a) * 470, 120); }
  if (view === "HUNT") ["floor", "wallL", "wallR", "ceil"].forEach((k) => [0.15, 0.45, 0.72].forEach((u, i) => { const p = U.at(k, u, 0.25 + 0.25 * i); o += `<g transform="translate(${p.x} ${p.y}) rotate(${p.ang}) scale(${p.s})">${el(0, -130, 130, 120, M.rag)}${el(0, -230, 80, 100, M.hhair)}${el(0, -215, 55, 72, M.hskin)}</g>`; }));
  if (view === "STEP.A") return { o: o + `<path d="M400,900L540,900L545,1130Q640,1180 620,1215L400,1215Z" fill="${M.skin}" stroke="${M.ink}" stroke-width="7"/>` + flame([720, 760], 1.4), faces };
  if (P.bow) P.bow.forEach(([x, y, k]) => { o += el(x, y, k * 1.2, k * 0.7, M.rag) + el(x + (x < 540 ? 1 : -1) * k * 0.9, y + k * 0.4, k * 0.45, k * 0.4, M.hhair); });
  if (P.others) P.others.forEach((h) => { o += hag([...h, 0]); });
  const hg = P.wide && s === "wide" ? P.wide.hag : b === "SNIFF" ? P.hag[0] : P.hag, hm = s === "wide" ? P.wide.him : s === "gap" ? P.gap.him : P.him;
  if (P.izanami) o += iza(P.izanami, view === "HALL" ? 1.9 : view === "DOWN" || view === "TALL" ? 4.8 : 4);
  if (hg && b !== "SNAP" || view === "SNAP.C") o += hag(hg ?? P.hag); if (hm) { o += him(hm); if (Math.abs(hm[3]) < 120 || 1) F(hm); }
  if (b === "BITE" && !s) o += hag(P.hagBehind).slice(0, 0) + el(P.rice[0], P.rice[1], 130, 120, M.rice);
  if (P.palm) o += el(P.palm[0], P.palm[1], 330, 130, M.hskin, -30); if (P.lips) o += el(P.lips[0] + 30, P.lips[1] + 60, 130, 80, M.hskin); if (P.hands) o += el(P.hands[0], P.hands[1], 330, 150, M.skin, -20) + el(P.hands[0] + 140, P.hands[1] - 60, 260, 120, M.hskin, 20);
  if (P.flame) o += flame(P.flame, 1.2); if (P.tooth) o += flame(P.tooth, 1);
  return { o, faces };
}
const mood = (v) => (["SCREAM", "SCREAM.wall", "GAP", "HALL", "HANDS.A", "HANDS.B", "LIPS", "TURN", "SHELL", "STEP.A", "STEP.B", "TALL"].includes(v) ? "flame" : v === "DOWN" ? "day" : "blue");
export function frame(view, t, o = {}) {
  IZ.resetIds(); const md = o.mood ?? mood(view); IZ.mood(md); const pl = view === "HANDS.B" ? { x: 530, y: 1130, r: 330 } : { ...IP.poolAt(view.split(".")[0]) }, a = o.a ?? 1, q = o.dying ?? 0, k0 = 1 - 0.45 * q;
  const U = IU.under(view, t, { ...o, ...(md === "flame" ? { light: { ...pl, r: pl.r * k0, a } } : { light: null }) }), H = o.bare ? { o: "", faces: [] } : people(view, U); let s;
  if (o.grey) s = U.back + U.mid + H.o + U.front;
  else if (md === "flame") { const L = IL.pool({ ...pl, t, dying: q, a }); s = U.back + L.floor + U.mid + H.o + U.front + L.dark + L.screen; }
  else { const B = md === "blue" ? IL.blue({ faces: H.faces, t }) : { back: "", screen: "" }; s = U.back + B.back + U.mid + H.o + U.front + B.screen; }
  const place = U.back.length + U.mid.length + U.front.length; return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920">${IZ.defs()}<g transform="${IP.cam({ z: 1.02 })}">${s}</g>${o.grey ? "" : IZ.grade() + IZ.vignette() + IZ.grain(3)}</svg>`, kb: Math.round(place / 1024) };
}
const [job = "views", list, tt] = process.argv.slice(2);
if (process.argv[1].endsWith("under-proof.mjs")) {
  const t = +(tt ?? 1.3), J = job === "grey" ? ["KISS", "SNIFF.wide", "HALL", "TURN"].map((v) => [v, { grey: true }]) : job === "bare" ? [["HUNT", { bare: 1 }], ["SNIFF.wide", { bare: 1 }], ["HALL", { bare: 1, nod: 1 }], ["DOWN", { bare: 1 }]] : job === "bareall" ? IU.VIEWS.map((v) => [v, { bare: 1 }]) : job === "steps" ? Array.from({ length: +list }, (_, i) => ["HUNT", { bare: 1, run: 2 + i / 14 }]) : job === "kiss" ? [["KISS", {}]] : job === "light" ? [["TURN", {}], ["TURN", { dying: 0.5 }], ["TURN", { dying: 1 }], ["HALL", { dying: 1, nod: 1 }], ["HANDS.B", { dying: 1 }], ["KISS", {}]] : (list && list !== "all" ? list.split(",") : IU.VIEWS).map((v) => [v, {}]);
  const dir = `/tmp/iz-a4/${job}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); const br = await chromium.launch(), sc = job === "kiss" || job === "one" || job === "bare" ? 1 : 1 / 3, pg = await br.newPage({ viewport: { width: 1080 * sc, height: 1920 * sc } }), idx = [];
  for (let i = 0; i < J.length; i++) { const [v, o] = J[i], f = frame(v, t, o), p = `${dir}/${i}.png`; await pg.setContent(`<body style="margin:0;background:#000">${f.svg.replace("<svg ", `<svg width="${1080 * sc}" height="${1920 * sc}" `)}`); await pg.screenshot({ path: p }); idx.push({ v: v + (o.dying ? ` dying ${o.dying}` : ""), kb: f.kb, p, mood: o.mood ?? mood(v) }); }
  await br.close(); fs.writeFileSync(`${dir}/index.json`, JSON.stringify(idx));
}

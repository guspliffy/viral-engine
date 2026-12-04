// Iron Mike Malloy supporting cast, part A: Tony + Red model sheet (4 Dec 2026). Skins: lib/crime-malloy-cast.mjs. One shot "sheet", 1920x1080.
// Row 1: Tony front / 3/4 / pouring, Red front / 3/4 / leaning. Row 2: the black-fill test (Mike, Tony, Red) front, then 3/4, one k.
import { drawFigure, stand, layer, propOf } from "../lib/kit.mjs";
import { mikeCh } from "../lib/crime-malloy-mike.mjs";
import { tonyCh, redCh, CAST, INK } from "../lib/crime-malloy-cast.mjs";

export const W = 1920, H = 1080, FPS = 30;
const K = 110, T = tonyCh(), R = redCh(), M = mikeCh("A");
const fig = (ch, pose, x, y, yaw, id) => drawFigure(ch, pose, { x, y, k: K, yaw, owner: ch.name + id });
// arms hang close to the body (a builder setting for a relaxed hang)
const hang = (ch) => { const P = propOf(ch.prop), h = {}, len = (P.ua + P.fa) * 0.9; for (const [S, sd] of [["L", 1], ["R", -1]]) h[S] = { at: [sd * (P.sw + 0.04), P.shoulder - len, 0.06], elbow: [sd * (P.sw + 0.06), P.shoulder - len * 0.5, -0.2], pose: "relax" }; return h; };
const idle = (ch, expr, o = {}) => ({ ...stand(0.4, { contra: 0 }, ch.prop), expr, hands: hang(ch), ...o });
const label = (x, y, t, col = "#F0DDC1") => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="22" fill="${col}" text-anchor="middle">${t}</text>`;
const FL1 = 575, FL2 = 1050, slots = [170, 480, 810, 1130, 1440, 1760];

function pourPose() {   // Tony: right arm out and down, bottle tipped 100 deg, left fist on the bar
  const P = propOf("tony"), p = idle(T, "grim");
  p.hands = { L: { at: [0.62, 1.86, 0.62], elbow: [1.25, 1.95, 0.05], pose: "hold" }, R: { at: [-(P.sw + 0.75), P.shoulder - 0.78, 0.55], elbow: [-(P.sw + 0.5), P.shoulder - 0.7, 0.1], pose: "grip", ang: 100, glass: { w: 46, h: 150, fill: "#C98A3E" } } };
  return p;
}
function leanPose() {   // Red: right forearm on the bar, left hand in the pocket, leaning in
  const P = propOf("red"), p = layer(idle(R, "grin"), { pitch: 12, side: 4 }, 1);
  p.hands = { R: { at: [-0.3, 2.16, 0.6], elbow: [-0.62, 2.6, 0.25], pose: "relax" }, L: { at: [0.34, 1.85, 0.22], elbow: [0.85, 2.6, -0.15], pose: "relax" } };
  void P; return p;
}
const counter = (x, floor, hh, w = 250) => `<rect x="${x - w / 2}" y="${floor - hh * K}" width="${w}" height="${hh * K}" fill="#5A3A24" stroke="${INK}" stroke-width="4"/><rect x="${x - w / 2 - 8}" y="${floor - hh * K - 12}" width="${w + 16}" height="14" fill="#8A5A3A" stroke="${INK}" stroke-width="4"/>`;
const shd = (x, y, rx) => `<ellipse cx="${x}" cy="${y + 4}" rx="${rx}" ry="8" fill="#3A2416" opacity="0.38"/>`;

function sheet() {
  let s = `<rect width="${W}" height="${H}" fill="#724B33"/><rect y="590" width="${W}" height="490" fill="#E6D3B3"/>`;
  s += `<filter id="blk" x="-5%" y="-5%" width="110%" height="110%"><feFlood flood-color="#000000"/><feComposite in2="SourceAlpha" operator="in"/></filter>`;
  // row 1
  const row1 = [[T, idle(T, "grim"), 0, "Tony front (grim)"], [T, idle(T, "glare", { head: { yaw: 0 } }), 45, "Tony 3/4 (glare)"], [T, pourPose(), 25, "Tony pours (scheme)"], [R, idle(R, "grin"), 0, "Red front (grin)"], [R, idle(R, "off"), 45, "Red 3/4 (off)"], [R, leanPose(), 35, "Red leans (grin)"]];
  row1.forEach(([ch, pose, yaw, name], i) => {
    const x = slots[i], isPour = i === 2, isLean = i === 5; if (isPour) pose.expr = "scheme";
    s += shd(x, FL1, ch === T ? 100 : 70) + fig(ch, pose, x, FL1, yaw, "r1" + i) + (isPour ? counter(x + 40, FL1, 1.72, 300) : "") + (isLean ? counter(x + 30, FL1, 1.98, 260) : "") + label(x, FL1 + 36, name);
  });
  // row 2: the black-fill test
  const row2 = [[M, 0], [T, 0], [R, 0], [M, 45], [T, 45], [R, 45]], xs2 = [150, 430, 700, 1100, 1400, 1700];
  row2.forEach(([ch, yaw], i) => { s += `<g filter="url(#blk)">${fig(ch, idle(ch, ch === T ? "grim" : ch === R ? "grin" : "calm"), xs2[i], FL2, yaw, "r2" + i)}</g>`; });
  s += label(430, 1074, "black-fill test: Mike / Tony / Red front, then 3/4 (one k)", "#2A1B16");
  return s;
}
export const TIMELINE = [{ id: "sheet", at: 0, end: 1, cut: "time" }];
export const DUR = 1;
export function draw() { return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${sheet()}</svg>`; }
export const probe = () => ({ faces: [], captions: [] });
void CAST;

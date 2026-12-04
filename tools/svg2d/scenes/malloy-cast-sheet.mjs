// Iron Mike Malloy supporting cast, part B model sheet (4 Dec 2026). Skins: lib/crime-malloy-cast.mjs. One shot "sheet", 1920x1080.
// Row 1: undertaker front / 3/4 / leans in (S14), fruit man front / 3/4 / apple on the bib (S05). Row 2: Red front (fixed) + the small parts. Row 3: the black-fill test, whole cast, one k.
// Part A's sheet (Tony + Red) is design/cast-sheet-A-r0.png; this file replaces it (Tony and Red stay in rows 2-3).
import { drawFigure, stand, layer, propOf } from "../lib/kit.mjs";
import { mikeCh } from "../lib/crime-malloy-mike.mjs";
import { tonyCh, redCh, undertakerCh, fruitCh, hersheyCh, insuranceCh, policeCh, bucketCh, extraCh, CAST, INK } from "../lib/crime-malloy-cast.mjs";

export const W = 1920, H = 1080, FPS = 30;
const T = tonyCh(), R = redCh(), M = mikeCh("A"), U = undertakerCh(), F = fruitCh(), HG = hersheyCh(), IN = insuranceCh(), CA = policeCh("tony"), CB = policeCh("plain"), BK = bucketCh(), E1 = extraCh("E1"), E2 = extraCh("E2"), E3 = extraCh("E3");
const fig = (ch, pose, x, y, yaw, id, k) => drawFigure(ch, pose, { x, y, k, yaw, owner: ch.name + id });
const hang = (ch) => { const P = propOf(ch.prop), h = {}, len = (P.ua + P.fa) * 0.9; for (const [S, sd] of [["L", 1], ["R", -1]]) h[S] = { at: [sd * (P.sw + 0.04), P.shoulder - len, 0.06], elbow: [sd * (P.sw + 0.06), P.shoulder - len * 0.5, -0.2], pose: "relax" }; return h; };
const idle = (ch, expr, o = {}) => ({ ...stand(0.4, { contra: 0 }, ch.prop), expr, hands: hang(ch), ...o });
const pill = (x, y, t) => `<rect x="${x - t.length * 5.4 - 9}" y="${y - 20}" width="${t.length * 10.8 + 18}" height="28" rx="6" fill="#EBDDBF" stroke="${INK}" stroke-width="2"/><text x="${x}" y="${y}" font-family="sans-serif" font-size="18" font-weight="bold" fill="${INK}" text-anchor="middle">${t}</text>`;
const shd = (x, y, rx) => `<ellipse cx="${x}" cy="${y + 4}" rx="${rx}" ry="7" fill="#3A2416" opacity="0.38"/>`;

function utFolded() { const P = propOf("undertaker"), p = idle(U, "mourn"); p.hands = { L: { at: [0.1, 2.8, 0.55], elbow: [0.55, 3.15, 0.1], pose: "relax" }, R: { at: [-0.1, 2.78, 0.58], elbow: [-0.55, 3.15, 0.1], pose: "relax" } }; void P; return p; }
function utLean() { const p = layer(utFolded(), { pitch: 20 }, 1); p.expr = { s: "lit", a: 1 }; return p; }
function frApple() { const p = idle(F, "dull"); p.hands = { ...p.hands, L: { at: [0.42, 2.0, 0.62], elbow: [0.9, 2.1, 0.2], pose: "grip", glass: { w: 150, h: 130, fill: CAST.apple } } }; return p; }
function frGape() { return { ...idle(F, { s: "gape" }), talk: 0 }; }

function sheet() {
  const K1 = 78, FL1 = 470, K2 = 46, FL2 = 755, K3 = 48, FL3 = 1042;
  let s = `<rect width="${W}" height="${H}" fill="#724B33"/><rect y="792" width="${W}" height="288" fill="#E6D3B3"/>`;
  s += `<filter id="blk" x="-5%" y="-5%" width="110%" height="110%"><feFlood flood-color="#000000"/><feComposite in2="SourceAlpha" operator="in"/></filter>`;
  const row1 = [[U, idle(U, "mourn"), 0, "Undertaker front (mourn)", 140], [U, idle(U, "smile", { head: { yaw: 0 } }), 45, "Undertaker 3/4 (smile)", 440], [U, utLean(), 0, "Undertaker leans in (lit, S14)", 760], [F, idle(F, "dull"), 0, "Fruit man front (dull)", 1090], [F, frGape(), 45, "Fruit man 3/4 (gape)", 1400], [F, frApple(), 0, "Fruit man, apple (dull)", 1720]];
  row1.forEach(([ch, pose, yaw, name, x], i) => { s += shd(x, FL1, 80) + fig(ch, pose, x, FL1, yaw, "a" + i, K1) + pill(x, FL1 + 40, name); });
  const row2 = [[R, idle(R, "grin"), 0, "Red front (fixed)", 110, 1], [HG, idle(HG, { s: "mirror" }), 20, "Hershey Green", 300, 1], [IN, idle(IN, "calm"), 0, "Insurance man", 490, 1], [CA, idle(CA, "calm"), 165, "Cop A (tony)", 670, 1.1], [CB, idle(CB, "calm"), 165, "Cop B", 850, 1], [BK, idle(BK, "calm"), 160, "Bucket carrier", 1030, 1], [E1, idle(E1, "calm"), 150, "Extra E1", 1240, 1], [E2, idle(E2, "calm"), 30, "Extra E2", 1440, 1], [E3, idle(E3, "calm"), 150, "Extra E3", 1640, 1]];
  row2.forEach(([ch, pose, yaw, name, x, sc], i) => { s += shd(x, FL2, 50) + fig(ch, pose, x, FL2, yaw, "b" + i, K2 * sc) + pill(x, FL2 + 22, name); });
  const all = [[M, "calm"], [T, "grim"], [R, "grin"], [U, "mourn"], [F, "dull"], [IN, "calm"], [CA, "calm"], [HG, "mirror"], [BK, "calm"], [E1, "calm"], [E3, "calm"]];
  all.forEach(([ch, ex], i) => { const x = 90 + i * 172, k = ch === CA ? K3 * 1.1 : K3; s += `<g filter="url(#blk)">${fig(ch, idle(ch, ex), x, FL3, ch === CA || ch === BK ? 160 : 0, "c" + i, k)}</g>`; });
  s += pill(960, 1070, "black-fill test: Mike / Tony / Red / Undertaker / Fruit / Insurance / Cop A / Hershey / Bucket / E1 / E3 (one k)");
  return s;
}
export const TIMELINE = [{ id: "sheet", at: 0, end: 1, cut: "time" }];
export const DUR = 1;
export function draw() { return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${sheet()}</svg>`; }
export const probe = () => ({ faces: [], captions: [] });
void CAST;

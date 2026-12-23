// Only in the mirror: THE GIRL AND THE YOUNG WOMAN, whole figures WITH their heads (movement base). A3, 23 Dec 2026. (contract, simple drawing; the real one follows, same names)
// ============================== USAGE ==============================
//   import { girlBody, womanBody } from "./folklore/cast/bd-women.mjs";      per frame: BD.resetIds(); resetIds() of base/figure.mjs; BD.mood() first
//   const g = girlBody(pose, { x, y (HEAD CENTRE px), k (px per hh), yaw, t, u, expr, look, talk, blink, crown, near })     -> { svg, back, front, at }     svg = back + front = everything incl. the head
//     pose: "bed" | "wave" (u 0..1 hand up; it waves by t) | "lean" (u 0..1: nearer to the camera) | "drop" (u 0..1: hand sinks, shoulders fall)
//   const w = womanBody(pose, { ...same, tears })     pose: "behindHim" (u 0..1: hand comes up, small shy wave) | "stand" (u 0..1: arm toward him) | "road" (u 0..1: lifts a hand) | "blink" (2 frames, no face)
//     at.sleeve = { p: [x, y], dir (deg), r (half width px) } = where A1's root forearm starts ("stand"; her arm on SCREEN LEFT ends there);  back / front split: "stand" back = nothing, front = all
//   at = head's at + { handL, handR (screen left / right), sleeve, soleL, soleR, hem: [[x, y], ...] }
import * as BD from "../../legend-bd-look.mjs";
import { girlHead, womanHead } from "./bd-women-heads.mjs";
const { M, E } = BD;
const box = (o, h, f, y1) => { const { x, y, k } = o; return `<path d="M${x - .4 * k} ${y + .6 * k}L${x + .4 * k} ${y + .6 * k}L${x + .62 * k} ${y + y1 * k}L${x - .62 * k} ${y + y1 * k}Z" fill="${f}" stroke="${E.ink}" stroke-width="${.02 * k}"/>`; };
const make = (head, f, y1) => (pose, o) => { const h = head(o), k = o.k, P = (a, b) => [o.x + a * k, o.y + b * k]; return { svg: h.back + box(o, h, f, y1) + h.front, back: h.back, front: box(o, h, f, y1) + h.front, at: { ...h.at, handL: P(-.7, 1.6), handR: P(.7, 1.6), sleeve: { p: P(-.62, 1.2), dir: 150, r: .14 * k }, soleL: P(-.2, 5.7), soleR: P(.2, 5.7), hem: [P(-.6, y1), P(.6, y1)] } }; };
export const girlBody = make(girlHead, "#eeb033", 2.4), womanBody = make(womanHead, "#dfe0d4", 4.1);

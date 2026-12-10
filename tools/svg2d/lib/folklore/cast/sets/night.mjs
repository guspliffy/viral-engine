// Shared night look for the outdoor sets (Fable check of the Kelpie sets, 9 Dec):
//   gradeNight(svg, k)  wraps a whole composed frame (set + actors) in the I7 indigo-violet night grade (k 0..1, 5 steps): the plates'
//                       royal blue (#12296b) goes to indigo (#1f1c4a), warm lamps and the moon stay as they are.
//   moonTint(k)         a CSS filter part (url) that makes a figure darker and bluer in moonlight (k 0..1 = none .. 25 % darker, bluer);
//                       every outdoor set's figureFilter starts with it, so people sit in the night instead of keeping day colours.
//   NIGHT_DEFS          the <filter>s; every outdoor set puts them in its `back`.
const I = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
const GRADE = [0.95, 0, 0.14, 0, 0, 1, 0, 0, 0.06, 0.08, 0.75, 0];   // + green gamma 1.3 (below): royal #142d6e -> indigo #221b57, lamps stay orange, moon slightly warmer
const MOON = [0.7, 0.0, 0.02, 0, 0.0, 0.74, 0.03, 0, 0.02, 0.04, 0.92, 0.01];                           // full moonlight on a figure
const mix = (m, k) => m.map((v, i) => +(I[i] + (v - I[i]) * k).toFixed(4));
const fm = (id, m) => `<filter id="${id}" color-interpolation-filters="sRGB" x="-5%" y="-5%" width="110%" height="110%"><feColorMatrix type="matrix" values="${[0, 1, 2].map((r) => m.slice(r * 4, r * 4 + 3).join(" ") + " 0 " + m[r * 4 + 3]).join(" ")} 0 0 0 1 0"/></filter>`;
const STEPS = 5, step = (k) => Math.round(Math.min(1, Math.max(0, k)) * STEPS);
const fg = (id, k) => fm(id, mix(GRADE, k)).replace("</filter>", `<feComponentTransfer><feFuncG type="gamma" amplitude="1" exponent="${(1 + 0.3 * k).toFixed(3)}" offset="0"/></feComponentTransfer></filter>`);
export const NIGHT_DEFS = `<defs>${Array.from({ length: STEPS }, (_, i) => fg(`ng-${i + 1}`, (i + 1) / STEPS) + fm(`nm-${i + 1}`, mix(MOON, (i + 1) / STEPS))).join("")}</defs>`;
export const gradeNight = (svg, k = 1) => step(k) ? `<g filter="url(#ng-${step(k)})">${svg}</g>` : svg;
export const moonTint = (k) => step(k) ? `url(#nm-${step(k)}) ` : "";

// =====================================================================================================================================================
// PROPS: placeholder shapes at DESIGN-SETS sizes, origin = the grip point, k px per u. Colours are M.
const PROP = { stone: { grip: [0, 0] }, brick: { grip: [0, 0] }, broom: { grip: [0, 0] } };
export function prop(kind, x, y, k, o = {}) {
  const T = (inner) => `<g transform="translate(${f(x)},${f(y)}) rotate(${f(o.rot ?? 0)}) scale(${f(k)})">${inner}</g>`;
  if (kind === "stone") return T(`<path d="M-3.5,0.6 Q-3.2,-2.6 -0.6,-2.8 Q2.4,-3 3.4,-0.6 Q3.7,2 1.2,2.7 Q-2.6,3 -3.5,0.6 Z" fill="${M.stone}" stroke="${INK}" stroke-width="0.5"/><path d="M-2.4,1.6 Q0,2.8 2.6,1.2 Q3.4,2 1.2,2.7 Q-2.2,2.9 -2.4,1.6 Z" fill="${M.stoneT}"/><ellipse cx="-1.1" cy="-1.5" rx="1.3" ry="0.45" fill="${M.stoneGlint}"/>`);
  if (kind === "brick") return T(`<rect x="-11" y="-5.25" width="22" height="10.5" rx="0.8" fill="${M.brick}" stroke="${INK}" stroke-width="0.7"/><path d="M-11,-5.25 L11,-5.25 L11,-3.4 L-11,-3.4 Z" fill="${M.brickTop}"/><path d="M-10.4,2.4 L10.4,2.4 L10.4,4.7 L-10.4,4.7 Z" fill="${M.brickT}" opacity="0.8"/>` + Array.from({ length: 12 }, (_, i) => `<circle cx="${f(-9.5 + 19 * hash(500 + i))}" cy="${f(-2 + 6 * hash(520 + i))}" r="0.45" fill="${M.brickT}"/>`).join(""));
  if (kind === "broom") return T(`<path d="M-1.7,-40 L1.7,-40 L1.7,70 L-1.7,70 Z" fill="${M.broom}" stroke="${INK}" stroke-width="0.7"/><path d="M0.6,-38 L0.6,68" stroke="${M.broomT}" stroke-width="0.6"/><path d="M-2.6,68 L2.6,68 L7,105 L-7,105 Z" fill="${M.broomBristle}" stroke="${INK}" stroke-width="0.7"/><path d="M-1.4,72 L-4.6,103 M0.4,72 L0.2,104 M2.2,72 L4.6,103" stroke="${M.broomBristleT}" stroke-width="0.6"/><rect x="-3" y="66" width="6" height="3.4" fill="${M.broomT}" stroke="${INK}" stroke-width="0.4"/>`);
  return "";
}
export function held(ch, pose, at, o = {}) {   // a placeholder prop hung from a hand's grip (heldProp, logged)
  const R = setup(ch, pose, at), Sd = o.hand ?? "R", A = R.arms[Sd]; if (!A) return "";
  const k = R.ku, fl = R.at.flip ? -1 : 1, g = { ...(PROP[o.kind] ?? { grip: [0, 0] }), ...(o.grip ? { grip: o.grip } : {}) }, p = heldProp({ id: o.id ?? o.kind, hand: { grip: R.px(A.grip), ang: fl * ((R.at.rot ?? 0) + A.ang) }, by: `${R.at.owner ?? ch.name}.${Sd}`, grip: g.grip, k, turn: false, rot0: o.rot ?? 0 });
  return prop(o.kind, p.x, p.y, k, { rot: o.rot ?? 0 });
}

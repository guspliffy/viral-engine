// RIM LIGHT as flat strips on the light-facing edge (DESIGN-PEOPLE section 0: every head and hand carries a 1 u rim on the light side). Moon states: moonCut on the light side;
// lamp / relief / morning: amberRim (morning: mornDoor) on the lit edge + a thin wallMoon strip on the far edge.
function rimSvg(d, b, L, o = {}) {
  const bw = b[2] - b[0], bh = b[3] - b[1], sd = L.side, k = o.skin ? 1 : 0.6;
  const edge = (col, w, a, frac, lit) => {
    const right = lit ? sd > 0 : sd < 0, x0 = right ? b[2] - bw * frac : b[0] - 2, rid = uid("r");
    let g = `<clipPath id="${rid}"><rect x="${f(x0)}" y="${f(b[1] - 2)}" width="${f(bw * frac + 2)}" height="${f(bh + 4)}"/></clipPath><g clip-path="url(#${rid})"><path d="${d}" fill="none" stroke="${col}" stroke-width="${f(2 * w)}" opacity="${f(a)}"/></g>`;
    if (o.rimBox) { const bx = o.rimBox, cid = uid("rb"); g = `<clipPath id="${cid}"><rect x="${f(bx[0])}" y="${f(bx[1])}" width="${f(bx[2] - bx[0])}" height="${f(bx[3] - bx[1])}"/></clipPath><g clip-path="url(#${cid})">${g}</g>`; }
    return g;
  };
  if (L.warm) return edge(L.rimCol, 1, k, 0.4, true) + edge(M.wallMoon, 0.5, 0.8 * k, 0.32, false);
  return edge(M.moonCut, 1, 0.9 * k, 0.38, true);
}

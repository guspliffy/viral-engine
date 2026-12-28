// Placeholder. Replace it: the interface is in BRIEF.md.
export function jack(o) {
  const { x, y, k } = o, at = { headAt: [x - .72 * k, y - 2.01 * k], headRoll: o.pose === "chair" ? -25 : 0 };
  if (o.pose !== "chair") at.headAt = [x, y - 2.9 * k];
  for (const n of ["neck", "collarL", "collarR", "knot", "tieTip", "belt"]) at[n] = [x, y];
  for (const s of "LR") for (const n of ["shoulder", "elbow", "wrist", "grip", "knee", "ankle"]) at[n + s] = [x, y];
  return { back: "", front: `<path d="M${x - .7 * k} ${y - 1.2 * k}h${1.4 * k}l${-.4 * k} ${1.2 * k}h${-.6 * k}Z" fill="#c7b1a6"/>`, hands: "", at, miss: null };
}

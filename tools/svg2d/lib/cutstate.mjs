// Cut-state table (4 Dec 2026, base step 2a, shared by folklore + crime; no look in here). Pops at cuts were 25 % of Sol's round-1
// items: a door open in one shot and shut in the next, a stone in the other hand, the lamp lit again. The fix is one function of
// time for the story state, and every shot STARTS from the state the previous shot ENDED on, by code:
//   const story = (t) => ({ door: t > 12 ? "open" : "shut", stone: { holder: t > 30 ? "girl.R" : "floor" }, lamp: L.level("lamp", t) });
//   const C = cutTable(TIMELINE, story, { fps: 30 });
//   C.start("S07")  -> the story state on the last frame of the shot before S07 (the one S07 must open on)
//   C.end("S07")    -> the state on S07's last frame
//   C.rows          -> [{ cut: "S06>S07", t, end, start, diff: ["door: shut -> open"] }]: every cut and what changes across it
//   C.report()      -> text lines; a cut with a diff is either a change the cut shows on purpose (a time jump) or a bug
// A shot's own state(t) may differ from the story inside the shot (a door swinging); only the frames at a cut are compared.
// The board keeps story(t) pure (no Math.random, no wall clock) like draw(t).
const flat = (o, p = "", out = {}) => {
  if (o && typeof o === "object" && !Array.isArray(o)) { for (const [k, v] of Object.entries(o)) flat(v, p ? `${p}.${k}` : k, out); return out; }
  out[p] = typeof o === "number" ? +o.toFixed(3) : Array.isArray(o) ? JSON.stringify(o.map((v) => (typeof v === "number" ? +v.toFixed(1) : v))) : o;
  return out;
};
export function diffState(a, b, tol = 0.02) {
  const A = flat(a), B = flat(b), out = [];
  for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) {
    const x = A[k], y = B[k];
    if (typeof x === "number" && typeof y === "number" ? Math.abs(x - y) > tol : x !== y) out.push(`${k}: ${x ?? "-"} -> ${y ?? "-"}`);
  }
  return out;
}

export function cutTable(TIMELINE, story, { fps = 30, tol = 0.02 } = {}) {
  const T = [...TIMELINE].sort((a, b) => a.at - b.at), idx = new Map(T.map((s, i) => [s.id, i])), dt = 1 / fps;
  const endAt = (s) => Math.max(s.at, s.end - dt), end = (id) => { const s = T[idx.get(id)]; if (!s) throw new Error(`cutTable: no shot ${id}`); return story(endAt(s)); };
  const start = (id) => { const i = idx.get(id); if (i == null) throw new Error(`cutTable: no shot ${id}`); return i === 0 ? story(T[0].at) : story(endAt(T[i - 1])); };
  const rows = T.slice(1).map((s, i) => { const p = T[i], e = story(endAt(p)), b = story(s.at); return { cut: `${p.id}>${s.id}`, t: s.at, end: e, start: b, diff: diffState(e, b, tol) }; });
  return {
    rows, start, end,
    report: () => rows.filter((r) => r.diff.length).map((r) => `${r.t.toFixed(2)} s  CUT ${r.cut}  ${r.diff.join("; ")}`),
  };
}

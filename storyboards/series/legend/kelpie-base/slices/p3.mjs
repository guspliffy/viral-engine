// P3 STUB (black frames) until builder P3 replaces it. Contract: see the top of ../board.mjs. P3 = from the boundary nearest 65 s (shot 26 at 64.6) to the end (97.8 s).
export function build(K) {
  return [{ id: "p3-stub", at: K.at("L25", "end", 0.0, 64.6), cap: false, fn: () => "" }];
}

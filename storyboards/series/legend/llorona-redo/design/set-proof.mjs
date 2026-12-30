// The place of La Llorona, proof sheets. node storyboards/series/legend/llorona-redo/design/set-proof.mjs [name ...]  -> out/llr/set-<name>.jpg
import { readFileSync, existsSync } from "node:fs";
import * as LL from "../../../../../tools/svg2d/lib/legend-llr-look.mjs"; import * as S from "../../../../../tools/svg2d/lib/legend-llr-set.mjs"; import { snap } from "../tools/snap.mjs";
const G = "/mnt/project-files/videos/folklore-legend/llorona-redo/design/", pic = (f) => (existsSync(G + f) ? `<image href="data:image/jpeg;base64,${readFileSync(G + f).toString("base64")}" width="1080" height="1920" preserveAspectRatio="none"/>` : "");
const f = (label, mood, fn) => { LL.resetIds(); LL.mood(...[mood].flat()); fn(); LL.resetIds(); const t0 = performance.now(), body = fn(), ms = Math.round(performance.now() - t0), svg = LL.defs() + body + LL.vignette() + LL.grain(3); return { svg, label: `${label} ${ms}ms` }; };
const slot = (x, y, w, h, c = "#fff") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${c}" stroke-width="4" stroke-dasharray="14 10"/>`;
const SHEETS = {
  k01: [{ svg: pic("look/k01-look.jpg"), label: "painting" }, () => f("under night", "night", () => S.under(3.2).all())], open: [{ svg: pic("google/k16-behind-v4.jpg"), label: "painting" }, () => f("under open blue", "blue", () => S.under(3.2, { open: true, bank: true }).all())],
  under: [() => f("night", "night", () => S.under(1).all()), () => f("blue, stripes gone", "blue", () => S.under(2, { stripes: .3, stripeX: 90, calm: .3 }).all()), () => f("gold, bank", "gold", () => S.under(3, { bank: true, calm: .3, stripes: .6 }).all()), () => f("last calm, lamp", "last", () => S.under(4, { calm: 1, lamp: true }).all())],
  k11: [{ svg: pic("google/k11-hand.jpg"), label: "painting" }, () => f("side hand", "hand", () => S.side(3.2).all())],
  side: [() => f("hand", "hand", () => S.side(1).all()), () => f("gold, beam .5", "gold", () => S.side(2, { beam: .5 }).all()), () => f("glass, calm 1", "glass", () => S.side(3, { calm: 1 }).all()), () => f("hand, beam 0", "hand", () => S.side(3, { beam: 0 }).all())],
};
const want = process.argv.slice(2); for (const [n, L] of Object.entries(SHEETS)) { if (want.length && !want.includes(n)) continue; const X = L.map((q) => (typeof q === "function" ? q() : q)); await snap(X, `out/llr/set-${n}.jpg`, { w: want.includes("big") ? 1080 : X.length < 3 ? 760 : 520, cols: 4 }); console.log(n, X.map((q) => `${q.label} ${Math.round(q.svg.length / 1024)}KB`).join(" | ")); }

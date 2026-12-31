// node tools/svg2d/mouthtime-selftest.mjs   (exit 1 on a failed case)
import { mouthAt, syllables, MIN_FLAP } from "./lib/mouthtime.mjs";
let bad = 0; const ok = (c, m) => { console.log(`${c ? "ok  " : "FAIL"}  ${m}`); if (!c) bad++; };
const turns = (w, a, b) => { let n = 0, p = 0, up = false; for (let f = Math.round(a * 30); f <= b * 30; f++) { const v = mouthAt(w, f / 30, b); if (v < p - 0.01 && up) { n++; up = false; } else if (v > p + 0.01) up = true; p = v; } return n; };
ok(syllables("Salty.") === 2 && syllables("Dinner") === 2 && syllables("time") === 1 && syllables("Me?") === 1 && syllables("Mmm.") === 1, "syllables are counted");
ok(turns([["Salty.", 1, 1.9]], 0.9, 2) === 2, "a slow two-syllable word opens the mouth twice");
ok(turns([["ready", 1, 1.0 + MIN_FLAP]], 0.9, 1.3) === 1, "a very short word opens it once");
ok(mouthAt([["a", 1, 1.2], ["b", 1.6, 1.8]], 1.4) === 0, "a pause between words shuts it");
ok(mouthAt([["a", 1, 2]], 2.01, 2) === 0 && mouthAt([], 1) === 0, "shut after the voice and with no words");
process.exit(bad ? 1 : 0);

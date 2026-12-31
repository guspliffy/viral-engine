// Board core smoke proof: node storyboards/series/legend/dullahan/proof/board-smoke.mjs  (from the repo root)
// Checks import, 36 shots, talk driver, moods, black end; renders six stills into one sheet boardcore.jpg.
import { readFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import * as B from "../board.mjs";

const { chromium } = createRequire(import.meta.url)("playwright");
const TIM = JSON.parse(readFileSync("storyboards/series/legend/dullahan/timing.json", "utf8"));
const OUT = "/mnt/project-files/videos/folklore-legend/dullahan/sheets";
let bad = 0;
const ok = (name, pass, note = "") => { if (!pass) bad++; console.log(`${pass ? "PASS" : "FAIL"} ${name}${note ? " " + note : ""}`); };

ok("36 shots", B.TIMELINE.length === 36, String(B.TIMELINE.length));
const talk = B.kitAt(0).talk;
const mute = Object.keys(TIM.lines).filter((id) => { const l = TIM.lines[id]; for (const [, a, b] of l.words) if (!(talk(id, (a + b) / 2) > 0)) return true; return false; });
ok("talk > 0 in every word of every line", !mute.length, mute.join(" "));
const late = Object.keys(TIM.lines).filter((id) => talk(id, TIM.lines[id].voEnd + 0.001) !== 0);
ok("talk 0 after voEnd", !late.length, late.join(" "));
const mood = (t) => { const x = B.kitAt(t); return `${x.mood}>${x.moodB}@${x.moodU.toFixed(2)}`; };
console.log("moods", [1, 25.5, 26.33, 27, 40.2, 40.78, 41.5, 45, 46.2, 76, 82.2, 83.4, 84.65].map((t) => `${t}=${mood(t)}`).join(" "));
ok("black from cues.black", B.draw(TIM.cues.black).includes('fill="#000"') && !B.parts(TIM.cues.black).cap && !B.probe(89).caption);
ok("L24 caption before the black", !!B.parts(88.5).cap);

const STILLS = [1.5, 6, 13, 40, 70, 88.5];
const frames = STILLS.map((t) => { const svg = B.draw(t); console.log(`still ${t} ${B.parts(t).shot} ${(svg.length / 1024).toFixed(0)} KB`); return `<figure><div>${B.HEAD}${svg.replace(`width="1080" height="1920"`, `width="320" height="569"`)}</div><figcaption>${t} s ${B.parts(t).shot}</figcaption></figure>`; });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1000, height: 1100 } });
// one page per frame: the frames share gradient / clip ids
const shots = [];
for (const f of frames) { await page.setContent(`<body style="margin:0">${f}<style>figure{margin:0;width:320px;font:20px sans-serif}div>svg{display:block}</style>`); await page.evaluate(() => document.fonts.ready); shots.push((await page.locator("figure").screenshot()).toString("base64")); }
await page.setContent(`<body style="margin:0;background:#fff;display:grid;grid-template-columns:repeat(3,320px);gap:6px;width:972px">${shots.map((s) => `<img src="data:image/png;base64,${s}">`).join("")}`);
mkdirSync(OUT, { recursive: true });
await page.screenshot({ path: `${OUT}/boardcore.jpg`, type: "jpeg", quality: 85, fullPage: true, clip: { x: 0, y: 0, width: 972, height: await page.evaluate(() => document.body.scrollHeight) } });
await browser.close();
console.log(`sheet ${OUT}/boardcore.jpg`, bad ? `${bad} FAIL` : "all pass");
process.exit(bad ? 1 : 0);

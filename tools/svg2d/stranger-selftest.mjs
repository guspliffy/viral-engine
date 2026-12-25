// Self-test for tools/svg2d/stranger.mjs: the viewer sheet holds the picture and the words, never the notes.  node tools/svg2d/stranger-selftest.mjs
import { viewerSheet } from "./stranger.mjs";
const md = `**Ending in one sentence:** SECRET\n| # | t | line | PICTURE | SOUND / MUSIC | T | viewer asks |\n|---|---|---|---|---|---|---|\n| 1 | 0.0 | L01 | **[I1] frame 0:** a girl holds a nail. | gong | 5 | SECRET |\n| 2 | 2.0 | - | It falls. | tik | 5 | |`;
const r = viewerSheet(md, { lines: [["L01", "N", "Never pull it."], ["L02", "K", "Mama?"]] });
const want = 'Shot 1 (0.0 s). SEEN: a girl holds a nail. HEARD: Narrator: "Never pull it."\nShot 2 (2.0 s). SEEN: It falls.';
const cut = viewerSheet(md, { lines: [["L01", "N", "Never pull it."]] }, 2);
const ok = r.text === want && r.shots === 2 && r.missing.join() === "L02" && cut.shots === 1 && cut.text === want.split("\n")[0];
console.log(ok ? "stranger selftest ok" : `stranger selftest: FAIL\n${r.text}\nmissing ${r.missing}`);
process.exit(ok ? 0 : 1);

import { createRequire } from "node:module"; import { writeFileSync, mkdirSync } from "node:fs"; import { execFileSync } from "node:child_process";
const R="/home/user/viral-engine/"; const b=await import(R+"storyboards/series/legend/lusca/board.mjs"); const [out,cols,w0,...ts]=process.argv.slice(2), w=+w0,h=Math.round(w*16/9);
const { chromium }=createRequire(R+"x.js")("playwright"); const br=await chromium.launch(); const pg=await br.newPage({viewport:{width:w,height:h}}); const fs=[]; mkdirSync(`/tmp/bs-${process.pid}`,{recursive:true});
for(const t of ts){ const s=b.draw(+t).replace(/width="1080" height="1920"/,`width="${w}" height="${h}"`); await pg.setContent(`<body style="margin:0">${s}</body>`); const f=`/tmp/bs-${process.pid}/${t}.png`; writeFileSync(f,await pg.screenshot()); fs.push("-label",t,f);} await br.close();
execFileSync("montage",[...fs,"-tile",cols+"x","-geometry",`${w}x${h}+2+2`,"-quality","85",out]);

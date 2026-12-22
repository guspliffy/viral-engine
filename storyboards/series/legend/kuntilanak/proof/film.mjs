// node film.mjs <board> <out prefix> <fps> <from> <to> <cellW> <cols> <rows> [part/of]
import { createRequire } from "node:module"; import { pathToFileURL } from "node:url"; import { resolve } from "node:path";
const [bd,out,fps,from,to,cw,cols,rows,part="0/1"]=process.argv.slice(2); const B=await import(pathToFileURL(resolve(bd)).href);
const { chromium }=createRequire("/home/user/viral-engine/tools/svg2d/farm.mjs")("playwright"); const b=await chromium.launch(); const w=+cw,h=Math.round(w*16/9),n=cols*rows;
const T=[];for(let i=0;;i++){const t=+from+(i+.5)/fps;if(t>=+to)break;T.push(t)}
const [p,q]=part.split("/").map(Number); const pg=await b.newPage({viewport:{width:w,height:h}}), sh=await b.newPage({viewport:{width:cols*(w+2),height:rows*(h+2)}});
for(let s=0;s*n<T.length;s++){ if(s%q!==p)continue; const c=[]; for(const t of T.slice(s*n,s*n+n)){ await pg.setContent(`<body style="margin:0"><style>svg{display:block}body>svg{width:${w}px;height:${h}px}</style>${(B.HEAD??"")}${B.draw(t)}</body>`); c.push([(await pg.screenshot({type:"jpeg",quality:88})).toString("base64"),t]); }
 await sh.setContent(`<body style="margin:0;background:#111;display:flex;flex-wrap:wrap;align-content:flex-start;font:11px sans-serif;color:#fff">${c.map(([u,t])=>`<div style="position:relative;margin:1px;width:${w}px;height:${h}px"><img src="data:image/jpeg;base64,${u}" width=${w} height=${h}><b style="position:absolute;left:2px;top:1px;background:#000a">${t.toFixed(2)}</b></div>`).join("")}</body>`); await sh.waitForTimeout(50); await sh.screenshot({path:`${out}-${String(s).padStart(2,"0")}.jpg`,type:"jpeg",quality:80}); }
await b.close();

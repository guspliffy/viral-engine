// Draws the tried-out staging of a job as stills: node tools/stage.mjs <absolute file URL of design/stage/x.mjs> [shot names]. For looking only, not part of the film.
import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');
import fs from 'fs';
const L=new URL('../../../../../tools/svg2d/lib/',import.meta.url).href;
const GR=await import(L+'legend-gr-look.mjs'),RM=await import(L+'legend-gr-room.mjs'),N=await import(L+'legend-gr-nell.mjs'),JB=await import(L+'legend-gr-jackbody.mjs'),JH=await import(L+'legend-gr-jack2.mjs');
const only=process.argv.slice(3);
const {STAGE}=await import(process.argv[2]+'?'+Date.now());
const jackAll=(o,h={})=>{const b=JB.jack({mode:'tv',...o});const H=JH.head({x:b.at.headAt[0]+(h.dx??0),y:b.at.headAt[1]+(h.dy??0),k:o.k,mode:o.mode??'tv',light:-1,...h});return {b,H,svg:b.back+b.front+H.back+H.front+b.hands};};
const TH=await import(L+'legend-gr-jack-tie.mjs');
const kit={tieHead:TH.drawTieAndHead,GR,RM,...N,jack:JB.jack,jackHead:JH.head,jackAll};
const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});
for(const id of (only.length?only:Object.keys(STAGE))){GR.resetIds();GR.mood(STAGE[id].mood??'tv');const s=STAGE[id].f?STAGE[id].f(kit):STAGE[id](kit);
await p.setContent(`<body style="margin:0;background:#000"><svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${GR.defs()}${s}${GR.grade()}</svg>`);await p.screenshot({path:`/tmp/st-${id}.png`});console.log(id,(s.length/1024|0)+'KB');}
await b.close();

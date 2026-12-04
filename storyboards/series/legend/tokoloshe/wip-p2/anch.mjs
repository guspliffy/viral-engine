import * as LK from "/home/user/viral-engine/tools/svg2d/lib/legend-tokoloshe-look.mjs";
import * as TS from "/home/user/viral-engine/tools/svg2d/lib/legend-tokoloshe-sets.mjs";
import * as TG from "/home/user/viral-engine/tools/svg2d/lib/legend-tokoloshe-sets-gogo.mjs";
const j=(v)=>JSON.stringify(v,(k,x)=>typeof x==="number"?Math.round(x*10)/10:x);
for (const [L,n,o] of [[TS,"FRAME0",{state:"LAMP",threat:-.3,lampWick:"low"}],[TS,"BEDTOP",{state:"LAMP"}],[TS,"FLOOR",{state:"LAMP"}],[TS,"PILLOW",{state:"LAMP"}],[TS,"UNDER",{state:"LAMP",bricksOut:1}],[TG,"GAP",{state:"LAMP"}],[TG,"GOGO-LOW",{state:"LAMP"}],[TG,"GOGO-X",{state:"DARK"}],[TG,"GOGO",{state:"LAMP"}]]) {
  L.resetIds(); const r=L.layers(n,o); console.log(n, j(r.A));
}

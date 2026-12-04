import * as LK from "/home/user/viral-engine/tools/svg2d/lib/legend-tokoloshe-look.mjs";
import * as TC from "/home/user/viral-engine/tools/svg2d/lib/legend-tokoloshe-creature.mjs";
const j=(v)=>JSON.stringify(v,(k,x)=>typeof x==="number"?Math.round(x*10)/10:x);
LK.mood(.2);
for (const w of [[620,1490],[620,1490,0],[900,1490,0]]) { TC.resetIds(); const m=TC.measure("reach",{x:1250,y:1560,k:20,view:"side",facing:-1,vis:1,wet:1,rim:"lamp",lamp:.5,hands:{n:{w,world:false}}},0); console.log(w, j(m.tips), j(m.box)); }
TC.resetIds(); const m=TC.measure("reach",{x:1250,y:1560,k:20,view:"side",facing:-1,vis:1,wet:1,rim:"lamp",lamp:.5},0); console.log("default", j(m.tips), j(m.box));

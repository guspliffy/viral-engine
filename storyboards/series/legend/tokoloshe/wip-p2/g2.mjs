import * as LK from "/home/user/viral-engine/tools/svg2d/lib/legend-tokoloshe-look.mjs";
import * as TG from "/home/user/viral-engine/tools/svg2d/lib/legend-tokoloshe-sets-gogo.mjs";
import * as TP from "/home/user/viral-engine/tools/svg2d/lib/legend-tokoloshe-people.mjs";
import * as TC from "/home/user/viral-engine/tools/svg2d/lib/legend-tokoloshe-creature.mjs";
LK.mood(.3); TP.resetIds();
const j=(v)=>JSON.stringify(v,(k,x)=>typeof x==="number"?Math.round(x*10)/10:x);
for (const kind of ["catch","hold"]) { const i=TP.pairInfo(kind,{x:788,y:1521,u:6.2,light:"LAMP",lampSide:-1,bedY:96,slip:1,t:0}); console.log(kind,j({lap:i.lap,gogoAt:i.gogoAt,girlAt:i.girlAt,fist:i.fist,rot:i.rot,err:i.err})); }
const i=TP.pairInfo("hold",{x:640,y:1800,u:7,light:"LAMP",lampSide:1,bedY:96,slip:1,t:0}); console.log("hold20",j({gogoAt:i.gogoAt,girlAt:i.girlAt,fist:i.fist}));
for (const pose of ["crouch","stareup","jump","grip","drag","reach","climb"]) { for (const look of [[0,0],[20,0],[0,20]]) { const m=TC.measure(pose,{x:560,y:1880,k:9,view:"q3",facing:1,look},0); console.log(pose,look.join(","),"eyes",j(m.eyes),"headW",Math.round(m.headW),"low",Math.round(m.low),"box",j(m.box), "hands", j(m.hands)); } }

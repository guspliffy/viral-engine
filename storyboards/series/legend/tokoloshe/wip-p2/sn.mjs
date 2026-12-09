import * as LK from "/home/user/viral-engine/tools/svg2d/lib/legend-tokoloshe-look.mjs";
import * as TP from "/home/user/viral-engine/tools/svg2d/lib/legend-tokoloshe-people.mjs";
import * as TC from "/home/user/viral-engine/tools/svg2d/lib/legend-tokoloshe-creature.mjs";
LK.mood(.2); TP.resetIds();
const j=(v)=>JSON.stringify(v,(k,x)=>typeof x==="number"?Math.round(x*10)/10:x);
const ch=TP.girl({light:"LAMP",lampSide:-1,t:49.24});
for (const rot of [90,-90]) for (const flip of [true,false]) { const p=TP.pose("girl","snatch",49.24,{fist:1}); const J=TP.joints(ch,p,{x:280,y:-420,u:20,flip,rot,owner:"g"}); console.log(rot,flip,j({head:J.Jp.head,shR:J.Jp.shoulderR,gripR:J.Jp.gripR,wristR:J.Jp.wristR,gripL:J.Jp.gripL,shL:J.Jp.shoulderL})); }
LK.mood(.2); TC.resetIds();
const m=TC.measure("reach",{x:1250,y:1560,k:20,view:"side",facing:-1,vis:1,wet:1,rim:"lamp",lamp:.5,hands:{n:{w:[620,1490],world:false}}},0); console.log(j(m));
console.log(j(TC.handTip({x:620,y:1490},{k:20,rot:0,spread:.3,curl:0})), j(TC.handTip({x:620,y:1490},{k:20,rot:0,spread:.3,curl:0,hk:-1,th:-1})));

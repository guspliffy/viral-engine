// Shots 24, 25, 26 (29 Dec 01:10): s25a0 before rip25, s25a1 after it, s25b at tie25 + .5, s26a after eyes26, s26b0 / s26b1 before and after knot26
const L=new URL('../../../../../../tools/svg2d/lib/',import.meta.url).href;
const RD=await import(L+'legend-gr-set-road.mjs');const P=await import(L+'legend-gr-props.mjs');const V=(x)=>typeof x==='string'?x:(x.svg??x.back+x.front);const N=await import(L+'legend-gr-nell.mjs');
const sc=(o)=>({mood:'road',f:({jackAll,nell})=>{const r=RD.road('ditch',{t:1});
 const j=jackAll({x:250,y:1630,k:320,mode:'road',pose:'lap',yaw:0,tie:{on:o.tie??false},...o.J},{expr:'asleep',yaw:38,pitch:-16,roll:-48,...o.H});
 const n=nell({x:760,y:1660,k:240,pose:'road',light:{from:[280,390],a:.8},t:1,...o.N});console.log(JSON.stringify({knot:j.b.at.knot,miss:n.miss}));
 const c=o.cam??[540,960,1];
 return `<g transform="translate(540 960) scale(${c[2]}) translate(${-c[0]} ${-c[1]})">`+r.back+j.b.back+j.b.front+j.H.back+j.H.front+n.back+n.front+n.head+(o.x?o.x(N):'')+(n.hands??'')+r.front+j.b.hands+r.light+'</g>';}});
const drive=(t,skid)=>({mood:'road',f:()=>{const r=RD.road('drive',{t,speed:1,skid});return r.back+r.front+r.light;}});
export const STAGE={
 s24a:drive(.6,0), s24b:drive(2.2,.55),
 s25a0:sc({x:()=>V(P.ribbonLoose({w:38,t:1,pts:[[478,1085],[455,1190],[480,1300],[450,1410],[470,1500]]}))+V(P.ribbonLoose({w:38,t:1,pts:[[478,1085],[580,1112],[690,1100]]}))+V(P.ribbonLoose({w:38,t:1,pts:[[690,1100],[705,1170],[690,1230]]})),N:{handL:{at:[690,1100],pose:'pull'},handR:{at:[470,1080],pose:'pull'}}}),
 s25a1:sc({x:()=>V(P.ribbonLoose({w:38,t:1,pts:[[408,1005],[425,1120],[395,1250],[425,1380],[400,1520]]}))+V(P.ribbonLoose({w:38,t:1,pts:[[790,1040],[775,1110],[795,1180]]})),N:{handL:{at:[790,1040],pose:'pull'},handR:{at:[400,1000],pose:'pull'}}}),
 s25b:sc({tie:true,cam:[470,900,1.3],N:{handL:{at:[405,1165],pose:'pull'},handR:{at:[380,1085],pose:'pull'}}}),
 s26a:sc({tie:true,cam:[480,820,1.22],H:{expr:'laughing'},N:{handL:{pose:'cheek'},handR:{at:[420,1330],pose:'open'},head:{look:[330,870]}}}),
 s26b1:{mood:'road',f:({nell})=>{const r=RD.road('ditch',{t:1});const n=nell({pose:'stand',wear:'bride',x:540,y:3920,k:560,handR:{pose:'cheek'},handL:{at:[660,1290],pose:'pull'},ribbon:{scrap:1},head:{look:[540,2450],pitch:-12},light:{from:[-1500,1900],a:.7},t:1});return '<g transform="translate(540 200) scale(1.5) translate(-760 -140)">'+r.back+r.front+r.light+'</g>'+n.back+n.front+n.head+(n.hands??'')}},
 s26b0:{mood:'road',f:({nell})=>{const r=RD.road('ditch',{t:1});const n=nell({pose:'stand',wear:'bride',x:540,y:3920,k:560,handR:{pose:'cheek'},handL:{at:[900,1700],pose:'pull'},ribbon:{scrap:0},head:{look:[540,2450],pitch:-12},light:{from:[-1500,1900],a:.7},t:1});return '<g transform="translate(540 200) scale(1.5) translate(-760 -140)">'+r.back+r.front+r.light+'</g>'+n.back+n.front+n.head+(n.hands??'')}},
};

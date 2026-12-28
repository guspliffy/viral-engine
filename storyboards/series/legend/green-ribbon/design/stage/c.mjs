const L=[1100,1300],lt={from:L,a:1};
const T=(cx,cy,s,g,ox=540,oy=960,r=0)=>`<g transform="translate(${ox} ${oy}) rotate(${r}) scale(${s}) translate(${-cx} ${-cy})">${g}</g>`;
const all=(R)=>R.back+(R.mid??'')+(R.tv??'')+(R.chairFront??'');
const n4=(n)=>n.back+n.front+n.head+n.hands;
const chair=(k,h)=>{const {RM}=k;const R=RM.room('chairNear',{t:0});const j=k.jack({x:560,y:1800,k:380,pose:'chair',mode:'tv',t:0,light:lt,tie:{on:true,pull:.2}});
 const H=k.jackHead({x:j.at.headAt[0]+(h.dx??0),y:j.at.headAt[1]+(h.dy??0),k:443,mode:'tv',light:-1,...h});return R.back+R.mid+(R.tv??'')+(R.chairFront??'')+j.back+j.front+H.back+H.front+j.hands;};
export const STAGE={
 s14a:(k)=>T(330,1000,1.7,chair(k,{yaw:30,pitch:-12,roll:-16,expr:'asleep',blink:1})),
 s14b:(k)=>T(640,1500,1.7,chair(k,{yaw:30,pitch:-12,roll:-16,expr:'asleep',blink:1})),
 s15a:({nell,RM})=>{const R=RM.room('hallway',{t:0});const n=nell({x:529,y:1307,k:162,yaw:4,pose:'walk',step:.3,head:{mode:'side',behind:true,yaw:19,roll:177},ribbon:{drop:2.1},light:lt,t:0});return R.back+n4(n)+(R.mid??'')+(R.tv??'')+(R.chairFront??'');},
 s15b:({nell,RM})=>{const R=RM.room('hallway',{t:0});const n=nell({x:480,y:2050,k:330,yaw:4,pose:'walk',step:.8,head:{mode:'side',x:850,y:1130,yaw:19,roll:172,look:[540,900]},ribbon:{drop:2.1},light:lt,t:0});return T(540,900,1.35,all(R))+n4(n);},
};

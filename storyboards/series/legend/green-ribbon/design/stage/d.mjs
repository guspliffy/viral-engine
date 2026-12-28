const L=[1100,1300],lt={from:L,a:1};
const T=(cx,cy,s,g,ox=540,oy=960)=>`<g transform="translate(${ox} ${oy}) scale(${s}) translate(${-cx} ${-cy})">${g}</g>`;
const bend=(k,hs={})=>{const {jackAll,nell,RM}=k;const R=RM.room('chairNear',{t:0});
 const n=nell({x:652,y:1560,k:350,pose:'bend',bend:1,handL:{at:[547,1453],pose:'pull'},handR:{at:[360,1453],pose:'pull'},head:{mode:'side',yaw:24,tilt:158,face:'tender',talk:.3,...hs},ribbon:{drop:.46},light:lt,t:0});
 const j=k.jack({x:660,y:1960,k:430,pose:'chair',mode:'tv',t:0,tie:{on:true,pull:.3,left:[360,1453],right:[547,1453]},light:lt});
 const H=k.jackHead({x:300,y:930,k:470,yaw:35,pitch:-20,roll:-20,mode:'tv',expr:'asleep',blink:1,light:-1});
 return R.back+n.back+n.front+R.mid+j.back+j.front+H.back+H.front+j.hands+n.head+n.hands;};
export const STAGE={
 s16a:(k)=>bend(k), s16b:(k)=>T(440,1330,1.75,bend(k)),
 s17a:({jackHead,RM})=>{const R=RM.room('chairNear',{t:0});const H=jackHead({x:520,y:900,k:1250,yaw:20,pitch:-14,roll:-14,mode:'tv',expr:'frightened',light:-1});return T(300,800,2,R.back+R.mid)+H.back+H.front;},
 s18b:({nellHead,jackAll,RM})=>{const R=RM.room('carpetLow',{t:0});const j=jackAll({x:713,y:725,k:150,pose:'stand',yaw:0,handL:{at:[720,527],pose:'cup'}},{expr:'frightened',pitch:12});const h=nellHead({x:420,y:1380,k:470,yaw:10,tilt:-65,hair:'floor',hairOver:.72,face:'tired',ribbon:'none',ground:1545,light:lt,t:0});return R.back+(R.mid??'')+j.svg+h.back+h.front;},
 s19a:({nellHead,RM})=>{const R=RM.room('carpetLow',{t:0});const h=nellHead({x:540,y:1080,k:640,yaw:10,tilt:-65,hair:'floor',hairOver:.45,face:'fear',look:[900,300],ribbon:'none',ground:1300,light:lt,t:0});return R.back+(R.mid??'')+h.back+h.front;},
 s19b:({nellHead,RM})=>{const R=RM.room('carpetLow',{t:0});const h=nellHead({x:540,y:1000,k:860,yaw:8,tilt:-67,hair:'floor',hairOver:.2,face:'fear',talk:.4,look:[1000,200],ribbon:'none',ground:1290,light:lt,t:0});return T(540,1150,1.25,R.back+(R.mid??''))+h.back+h.front;},
};

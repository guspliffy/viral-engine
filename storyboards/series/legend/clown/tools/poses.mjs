const R="/home/user/viral-engine/tools/svg2d/lib/";
const CL=await import(R+"legend-cl-look.mjs"),CP=await import(R+"legend-cl-plan.mjs"),CC=await import(R+"legend-cl-clown.mjs"),PP=await import(R+"legend-cl-people.mjs"),CH=await import(R+"legend-cl-house.mjs"),RM=await import(R+"legend-cl-room.mjs"),HM=await import(R+"legend-cl-home.mjs"),CR=await import(R+"legend-cl-props.mjs"),{snap}=await import(R+"../../../storyboards/series/legend/clown/tools/snap.mjs");
const {SHOTS}=await import(R+"legend-cl-people-proof.mjs"); const V=CP.VIEWS; const {M,E}=CL;
const at=(v,w)=>{const [x,y,k]=V[v].people[w];return{x,y,k}};
const t=.5; const S={
 "1a"(){CL.mood("tv");const r=CH.house("SOFA",{t}),c=CC.sofa({t:.0}),j=PP.person("jess",{...at("SOFA","jess"),t,yaw:-4,headYaw:-8,pose:"sitChair",seat:1640,expr:"ask",hands:{L:{pose:"phoneEar"}}});return r.back+c.behind+c.hands+r.mid+j.back+j.front+CR.phone({x:j.at.phone[0],y:j.at.phone[1],ang:j.at.phone[2],h:j.at.phone[3],side:"edge",battery:.3}).svg+j.hands+r.front+r.light},
 "1b"(){CL.mood("tv");const r=CH.house("SOFA",{t}),c=CC.sofa({turn:1,step:1,t});return r.back+c.behind+c.hands+r.mid+r.front+r.light},
 "2"(){CL.mood("tv");const r=CH.house("SOFANEAR",{t}),c=CC.sofaNear({t}),j=PP.person("jess",{...at("SOFANEAR","jess"),t,yaw:-6,headYaw:-8,expr:"stopped",pose:"sitChair",seat:2200});return r.back+c.behind+r.mid+c.hands+j.svg+r.front+r.light},
 "3B"(){CL.mood("tv");const r=CH.house("SOFABACK",{t,b:1}),c=CC.sofaBack({t}),j=PP.person("jess",{x:760,y:1560,k:330,t,yaw:170,headYaw:165,pitch:-15});return r.back+c.behind+c.hands+r.mid+j.svg+r.front+r.light},
 "4"(){CL.mood("tv");const r=CH.house("SIDE",{t}),c=CC.side({t}),j=PP.person("jess",{...at("SIDE","jess"),t,yaw:-66,headYaw:-72,pitch:-8,bow:-14,pose:"sitChair",expr:"terror"});return r.back+c.behind+r.mid+c.hands+j.svg+r.front+r.light},
 "5"(){CL.mood("tv");const r=CH.house("SIDE",{t,wide:true}),c=CC.side({t,wide:true});return r.back+c.behind+r.mid+c.hands+r.front+r.light},
 "7"(){CL.mood("tv");const r=CH.house("TURN",{t});return r.back+`<clipPath id="q"><path d="${r.at.wall}"/></clipPath><g clip-path="url(#q)">`+CC.shadow({x:r.at.shadow[0],top:r.at.shadow[1],bottom:r.at.shadow[2],t})+`</g>`+r.mid+r.front+r.light},
 "10"(){CL.mood("lamp");const r=RM.room("DOORBACK",{t}),c=CC.doorBack({t,arm:1});return r.back+`<clipPath id="q"><path d="${r.at.doorClip}"/></clipPath><g clip-path="url(#q)">`+c.behind+`</g>`+r.mid+c.arm+r.front+r.light},
 "11"(){CL.mood("lamp");const r=RM.room("ROOMDOOR",{t}),c=CC.roomDoor({t,reach:{at:[660,1480]}});return r.back+c.behind+(r.mid||"")+r.front+c.front+r.light},
 "12"(){CL.mood("lamp");const r=RM.room("HOLE",{t});return r.back+CC.C.chest({hole:[540,900],r:190,t}).svg+r.light},
 "13"(){CL.mood("lamp");const r=RM.room("ROOMDOOR",{t}),c=CC.sheet({t});return r.back+c.svg+(r.mid||"")+r.front+r.light},
 "13th"(){CL.mood("lamp");const r=RM.room("ROOMDOOR",{t}),c=CC.roomDoor({t});return r.back+c.behind+r.front+c.front+CC.throwOver({u:.45,t}).svg+r.light},
 "15"(){CL.mood("lamp");const r=RM.room("ROOMDOOR",{t,frame:"back"}),c=CC.sheet({t,s:1,arm:1,suck:1,tilt:12,ph:.5});return r.back+(r.mid||"")+c.svg+r.front+r.light},
 "16"(){CL.mood("lamp");const r=RM.room("MASK",{t}),c=CC.mask({t});return r.back+c.behind+c.veil+r.front+r.light},
 "17"(){CL.mood("lamp");const r=RM.room("SQUEEZE",{t}),c=CC.squeeze({t}),j=PP.carry({view:"squeeze",jess:{...at("SQUEEZE","jess"),expr:"stare"},toby:{...at("SQUEEZE","toby"),head:"down"},t});return r.back+c.behind+r.mid+j.svg+c.armOver+r.front+r.light},
 "20"(){CL.mood("stairs");const r=CH.house("STAIRSDOWN",{t}),c=CC.top({...at("STAIRSDOWN","clown20"),t});return r.back+c.svg+r.mid+r.front+CR.phone({x:840,y:830,h:330,ang:6,screen:"camera",battery:.02,pic:CC.phonePic({t}),t}).svg+r.light},
 "22a"(){CL.mood("stairs");const r=CH.house("STAIRSDOWN",{t}),c=CC.descend({u:.45,t});return r.back+r.mid+r.front+c.svg+r.light},
 "22b"(){CL.mood("stairs");const r=CH.house("STAIRSDOWN",{t}),c=CC.descend({u:1,t});return r.back+r.mid+r.front+c.svg+r.light},
 "23"(){CL.mood("stairs");const r=CH.house("NECK",{t}),c=CC.neck({t}),j=PP.carry({view:"front",jess:{...at("NECK","jess"),expr:"stopped"},toby:{...at("NECK","toby"),head:"down"},t});return r.back+c.behind+j.svg+c.hands+r.front+r.light},
 "23s"(){CL.mood("stairs");const r=CH.house("SCREEN",{t});return r.back+CR.phone({x:540,y:1000,h:1240,screen:"camera",battery:.01,pic:CC.phonePic({t,near:true}),t}).svg+r.light},
 "29"(){CL.mood("dark");const r=CH.house("BEHIND",{t}),c=CC.behind({t}),j=PP.carry({view:"behind",jess:{...at("BEHIND","jess")},toby:{...at("BEHIND","toby"),u:1,expr:"red",look:[-.7,-.1]},t});return r.back+c.behind+j.svg+c.hands+r.front+r.light},
 "33"(){CL.mood("warm");const r=HM.home("ARMCHAIR",{t,aside:1}),c=CC.corner({t}),l=PP.lap({jess:{...at("ARMCHAIR","jess"),seat:1560,expr:"sleepy",lids:.6},toby:{...at("ARMCHAIR","toby"),expr:"asleep"},t});return r.back+c.svg+r.mid+l.svg+r.front+r.light},
 "9B"(){CL.mood("lamp");const r=RM.room("PHOTO",{t}),m=r.at.mask;return r.back+`<clipPath id="q"><path d="${r.at.clip}"/></clipPath><g clip-path="url(#q)">`+CC.inPhoto({x:m[0],y:m[1],k:m[2]})+`</g>`+r.front+r.light},
};
const pick=process.argv[2]&&process.argv[2]!=="all"?process.argv[2].split(","):Object.keys(S),w=+(process.argv[3]??270),cols=+(process.argv[4]??6);const L=[];
for(const n of pick){CL.resetIds();PP.resetIds();let b;try{b=S[n]()}catch(e){console.log(n,e.stack.split("\n").slice(0,3).join("|"));continue}L.push({label:n,svg:`<svg viewBox="0 0 1080 1920">${CL.defs()}${b}${CL.grade()}${CL.vignette()}${CL.grain(1)}</svg>`})}
await snap(L,process.argv[5]??"/home/user/viral-engine/out/cl/p2.jpg",{w,cols});

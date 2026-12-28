const L=[1100,1300];
export const STAGE={
 s4:({nell,RM})=>{const R=RM.room('fromChairUp',{t:0});const n=nell({x:540,y:8400,k:1480,yaw:0,pose:'stand',handL:null,handR:null,head:{mode:'on',tilt:3,face:'tender',look:[540,2600]},light:{from:L,a:1},t:0});return R.back+n.back+n.front+n.head+n.hands;},
 s5:({nell,RM})=>{const R=RM.room('fromChairUp',{t:0});const n=nell({x:540,y:4260,k:640,yaw:0,pose:'stand',handL:{pose:'clasp'},handR:{pose:'clasp'},head:{mode:'on',tilt:0,face:'plead',look:[540,1500]},light:{from:L,a:1},t:0});return R.back+n.back+n.front+n.head+n.hands;},
 s9a:({jackAll,RM})=>{const j=jackAll({x:565,y:1590,k:330,pose:'stand',yaw:0,handR:{at:[522,960],pose:'collar'},handL:null},{expr:'frightened',yaw:-4,pitch:8,look:[0,.6]});const R=RM.room('mirrorNear',{t:0,reflection:j.svg});return R.back;},
 s9b:({jackAll,nell,RM})=>{const n=nell({x:338,y:1500,k:150,yaw:8,pose:'stand',handL:null,handR:null,head:{mode:'on',tilt:8,face:'dead'},light:{from:L,a:.4},t:0});const j=jackAll({x:620,y:1700,k:380,pose:'stand',yaw:0,handR:{at:[566,985],pose:'collar'}},{expr:'frightened',yaw:-20,look:[-.6,0]});const R=RM.room('mirrorNear',{t:0,reflection:`<g opacity=".62">${n.svg}</g>`+j.svg});return `<g transform="translate(540 960) scale(1.18) translate(-560 -900)">${R.back}</g>`;},
 s11a:({jackAll,nell,RM})=>{const R=RM.room('fromChairUp',{t:0});const n=nell({x:560,y:3480,k:470,yaw:-4,pose:'stand',handL:null,handR:null,head:{mode:'on',tilt:-20,face:'plead',look:[200,1200]},light:{from:L,a:1},t:0});return R.back+n.back+n.front+n.head+n.hands;},
};

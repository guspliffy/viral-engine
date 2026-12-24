import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
// The director's nine test frames in the final draw order: working calls for every lib.  node storyboards/series/legend/tailypo/proof/combo.mjs <out.png> f0 rise under gold two deal over morning key-I1.jpg
const L="/home/user/viral-engine/tools/svg2d/lib/";
const TP=await import(L+"legend-tp-look.mjs"),PL=await import(L+"legend-tp-plan.mjs"),CB=await import(L+"legend-tp-cabin.mjs"),PR=await import(L+"legend-tp-props.mjs"),IT=await import(L+"folklore/cast/tailypo.mjs"),TB=await import(L+"folklore/cast/tailypo-body.mjs"),TT=await import(L+"folklore/cast/tailypo-tail.mjs"),PP=await import(L+"folklore/cast/tp-people.mjs"),DG=await import(L+"folklore/cast/tp-dogs.mjs");
const V=PL.VIEWS, fold=(R,s)=>{const id=TP.uid("f");return `<clipPath id="${id}"><path d="${R.at.foldClip}"/></clipPath><g clip-path="url(#${id})">${s}</g>`};
const F={
 f0(){TP.mood("fire");const R=CB.set("BED",{t:.2,dent:[550,1086]}),i=IT.it("behind",{t:.2},{look:[0,.9]}),a=PP.ada('hugArm',{t:.2,hug:.6}),d=V.BED.dogs.calico;
  return R.back+R.glow+DG.calico({act:"growl",t:.2,...d}).svg+i.back+R.mid+i.front+a.back+R.front+i.hands+a.front+a.hands+R.vig},
 f0b(){TP.mood("fire");const R=CB.set("BED",{t:.2,dent:[550,1086]}),i=IT.it("behind",{t:.2},{look:[0,.9]}),a=PP.ada('hugArm',{t:.2,hug:.6}),d=V.BED.dogs.calico;
  return R.back+R.glow+DG.calico({act:"growl",t:.2,...d,x:150,k:4,yaw:12,lookYaw:20}).svg+i.back+R.mid+i.front+a.back+R.front+i.hands+a.front+a.hands},
 rise(){TP.mood("fire");const R=CB.set("RISE",{t:1}),b=TB.body("stand",{...V.RISE.heads.it,t:1,rise:1,tip:3},{yaw:-14}),p=PP.pa("guard",{t:1,u:1}),a=PP.ada("behindPa",{t:1,u:1});
  return R.back+R.glow+R.mid+b.back+PR.axe({x:560,y:1010,l:480,rot:-48,by:"gripA"}).svg+b.front+R.front+p.all+a.all+R.vig},
 under(){TP.mood("gold");const R=CB.set("UNDER",{t:2,shot:29}),a=PP.ada("quiltUp",{t:2,u:1}),T=TT.tail({mode:"strip",pts:V.UNDER.tail,w:V.UNDER.tailW,t:2}),i=IT.it("under",{t:2,u:1,open:1},{});
  return R.back+R.glow+R.mid+a.back+R.front+T.shadow+T.svg+(R.at.tailLip||'')+a.front+a.hands+i.svg+R.vig},
 gold(){TP.mood("gold");const R=CB.set("BED",{t:1,shot:26,dent:[550,1086]}),a=PP.ada("hugArm",{t:1,expr:"gold"}),T=TT.tail({mode:"strip",pts:V.BED.strip.path,w:V.BED.strip.w,t:1});
  return R.back+R.glow+R.mid+a.back+R.front+fold(R,T.shadow+T.svg)+a.front+a.hands+R.vig},
 two(){TP.mood("fire");const R=CB.set("TWO",{t:1}),i=IT.it("two",{t:1},{talk:.6}),a=PP.ada("frozen",{t:1,u:1,look:[.4,-.9]});
  return R.back+R.glow+i.back+R.mid+i.front+a.back+R.front+(i.hands||"")+a.front+a.hands+R.vig},
 deal(){TP.mood("fire");const R=CB.set("DEAL",{t:1}),i=IT.it("bend",{t:1,drop:1},{talk:.6}),p=PP.pa("faceBig",{t:1,view:"DEAL",expr:"dread"});
  return R.back+R.glow+R.mid+p.all+i.svg+R.front+R.vig},
 over(){TP.mood("fire");const R=CB.set("OVER",{t:1}),i=IT.it("hangOver",{t:1,drop:1},{sniff:.6}),a=PP.ada("bowlUp",{t:1,u:1}),b=PR.bowl({...V.OVER.bowl,tilt:.3});
  return R.back+R.glow+R.mid+a.back+b.svg+a.front+a.hands+i.svg+R.front+R.vig},
 morning(){TP.mood("gold");const R=CB.set("MORNING",{t:1}),v=V.MORNING.dogs,p=PP.pa("kneelDogs",{t:1});
  return R.back+R.glow+R.mid+DG.hound(1,{act:"lick",t:1,collar:false,...v.h1}).svg+DG.hound(2,{act:"wag",t:1,collar:false,...v.h2}).svg+p.back+p.front+DG.calico({act:"wag",t:1,collar:false,...v.calico}).svg+p.hands+R.front+R.vig},
};
const names=process.argv.slice(3), out=process.argv[2], w=600,h=1066; let body="",x=0;
const REF="/home/user/viral-engine/storyboards/series/legend/tailypo/design/ref/";
for(const q of names){let s;if(q.endsWith(".jpg"))s=`<image href="file://${REF}${q}" width="1080" height="1920" preserveAspectRatio="xMidYMid slice"/>`;else try{s=`<g>${F[q]()}</g>${TP.grade()}${TP.vignette()}`}catch(e){console.log(q,e.stack);continue}
 body+=`<svg x="${x}" width="${w-6}" height="${h}" viewBox="0 0 1080 1920">${s}</svg>`;x+=w}
writeFileSync("/tmp/tp-combo.html",`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${x}" height="${h}">${TP.defs()}${body}</svg>`);
const {chromium}=createRequire("/home/user/viral-engine/x.js")("playwright"),b=await chromium.launch(),p=await b.newPage({viewport:{width:x,height:h}});await p.goto("file:///tmp/tp-combo.html");await p.screenshot({path:out});await b.close();

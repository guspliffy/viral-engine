import {ink,rad,clamp,mix,ss,n,xy,spline,path,nib,oval,place,clip} from './ink.mjs'
import {add,sub,len,unit,rot} from './nell-rig.mjs'
import {colours} from './nell-dress.mjs'
import {knot} from './ribbon.mjs'
import {nellHead} from './nell-head.mjs'
import {walkingHand} from './nell-crawl.mjs'

const seam='#49293b', fold='#70454c', shine='#da8c83', deep='#312232'
const between=(a,b,t)=>add(a,sub(b,a),t)
const turn=([x,y])=>Math.atan2(-x,y)/rad
const normal=([x,y])=>[y,-x]
const project=fn=>d=>d.replace(/(-?[\d.]+) +(-?[\d.]+)/g,(_,x,y)=>xy(fn(+x,+y)))
const stroke=(d,w=2.5,col=ink)=>path(d,'none',w,col)
const wash=(d,col,a)=>path(d,col,0,ink,a)
function opening(c,p,w,h,a){
  return place(oval(0,0,w+5,h+5,ink)+oval(0,0,w+2,h+2,'#ecc0b2')
    +oval(0,0,w,h,'#702536')+oval(0,-.8,w-.9,h-1,'#05040b')
    +path('M'+(-w-1)+' 0 Q'+(-w)+' '+(-h-5)+' 12 '+(-h-1)+' Q'+(-w+4)+' '+(-h+1)+' '+(-w-1)+' 0',c.rim),...p,1,1,a)
}
function button([x,y]){
  return place(oval(0,2,9,10,seam)+oval(0,0,8.7,9,ink)+oval(-1,-1,6,6,'#171423')
    +path('M-6 -2 Q-4 -9 4 -5 Q-2 -6 -6 -2','#72677e'),x,y)
}
// Each sleeve has its own cap and follows the shoulder-to-elbow axis.
// The rolled cloth turns independently to face down the forearm.
function sleeve(c,S,C,w,side,cap=1){
  const axis=sub(C,S), length=len(axis)
  const p=project((x,y)=>[x*w/60,y<0?y*w*cap/60:y*length/240])
  const cut=p('M-55 27 C-47 -12 -26 -44 6 -45 C51 -47 68 2 65 51 C63 94 52 117 61 153 C65 175 83 180 66 215 Q56 244 21 249 L-44 245 C-76 222 -68 202 -60 177 C-48 141 -65 76 -55 27Z')
  const light=side===c.lightSide?c.rim:shine
  const lines=path(p('M-57 33 Q-55 102 -30 138 L-48 72 Q-24 118 -6 157 Q-34 119 -43 136 Q-47 161 -62 195 Q-47 164 -57 33 M-69 202 Q-34 148 28 186 Q-43 169 -52 223 L-61 254Z'),seam)
    +path(p('M-51 26 C-36 68 -11 91 23 98 Q-32 89 -51 26 M-55 59 Q-26 104 -12 130 Q-47 102 -55 59 M-56 183 Q-44 145 -8 146 Q-42 154 -56 183 M61 176 Q27 138 43 88 Q40 126 61 176'),fold)
    +path(p('M63 187 Q13 148 -35 201 Q-2 150 42 167 Q22 146 5 140 Q51 146 63 187 M-25 34 Q13 -7 54 44 Q18 6 -25 34'),seam)
    +path(p('M-42 0 Q-18 -45 15 -38 Q-14 -36 -42 0 M-12 37 Q22 1 54 53 Q23 10 -12 37 M-37 204 Q3 161 61 191 Q8 174 -37 204'),shine)
    +path(p('M-21 -40 Q65 -62 67 52 Q60 111 59 125 L59 88 L61 96 Q67 46 60 20 L61 40 Q49 -43 -21 -40 M54 132 Q66 169 73 183 Q55 170 54 132'),light)
    +path(p('M-51 23 Q-39 99 -5 109 Q-31 94 -51 23 M-55 94 Q-28 141 -27 175 Q-38 138 -55 94 M59 177 Q15 139 -31 179 Q15 131 59 177'),seam)
  return place(path(cut,c.rose,3.2)+clip(c.id+'cap'+side,cut,lines),...S,side,1,turn(axis))
}
function cuff(c,C,W,width,dir){
  const wrap=s=>place(s,...C,dir*width/120,width/120,turn(sub(W,C)))
  const roll='M-57 -29 C-48 -72 22 -80 50 -43 C77 -7 61 42 32 46 Q-6 59 -44 40 Q-75 22 -57 -29Z'
  const bore=path(roll,c.rose,3.3)
    +path('M-55 -27 Q-26 -80 33 -54 Q-21 -76 -55 -13 M-52 7 Q-37 -57 35 -27 Q-28 -49 -52 7',shine)
    +path('M-59 -1 Q-33 -67 41 -24 Q-24 -55 -59 -1 M-60 8 Q-46 -10 -37 -11 Q-52 6 -52 26',fold)
    +path('M-45 33 C-74 -9 -18 -46 24 -29 C64 -16 60 33 32 41 Q-12 58 -45 33Z',seam,2.4)
    +path('M-40 29 C-63 -16 6 -41 37 -9 Q65 21 26 40 Q-19 52 -40 29Z',ink)
    +path('M41 -50 Q82 4 41 37 Q60 13 54 -4 L50 4 Q57 -20 41 -50',dir===c.lightSide?c.rim:shine)
  const lip=path('M-53 16 C-62 -54 54 -60 53 13 C34 -27 -36 -30 -53 16Z',c.rose)
    +path('M-54 18 C-47 -34 40 -35 54 16 C35 -27 -36 -26 -54 18',ink)
    +path('M-51 3 Q-40 -35 6 -34 Q-40 -31 -51 3',shine)
    +path('M-56 5 Q-47 -39 7 -39 Q-44 -36 -56 5',fold)
  return [wrap(bore),wrap(lip)]
}
// Long tapered strokes turn around each pleat on the way out of the belt.
function pleat(points,w,side=1){
  const edge=(offset,width)=>points.map((p,i)=>{
    const u=i/(points.length-1)
    const v=normal(unit(sub(points[i+1]||p,points[i-1]||p)))
    return [...add(p,v,offset*side*Math.sin(u*Math.PI)),width*(.08+.92*Math.sin(u*Math.PI))]
  })
  return nib(edge(w*.52,w),seam,.8)+nib(edge(0,3.4),deep)+nib(edge(-5,5),shine,.59)
}
function slipperless(c){
  const foot=path('M-8 -28 C25 -43 53 -16 96 -20 C128 -25 139 -15 148 -11 Q159 -8 156 2 Q168 5 164 16 Q173 21 167 30 Q174 41 156 43 C113 43 73 29 36 36 Q-21 45 -33 27Z',c.skin,3.1)
    +path('M-21 8 Q39 34 71 24 Q91 20 122 30 L165 39 Q134 44 105 36 Q67 30 40 36 Q-23 45 -21 8',c.shade)
    +path('M155 4 Q135 -4 131 -9 Q139 -1 161 5 M164 17 Q142 12 135 6 Q147 16 166 19 M168 29 Q150 27 137 21 Q152 31 168 32',ink)
    +path('M-2 -26 Q37 -37 67 -22 C112 -20 126 -33 151 -6 Q127 -22 102 -16 Q50 -12 -2 -26',c.rim)
  return place(foot,811,1192,1,1,7)+place(foot,788,1233,.95,.93,2)
}
function pooled(c){
  const edge=[[350,940],[492,895],[608,1020],[759,1107],[860,1143],[869,1164],[851,1161],[824,1199],
    [757,1241],[627,1290],[564,1315],[464,1311],[413,1330],[355,1315],[288,1327],[244,1335],
    [159,1304],[116,1314],[111,1303],[172,1253],[182,1153],[221,1081],[292,1020]]
  const outline=spline(edge,true,.84)
  let cloth=path('M143 1248 Q260 1218 400 1264 Q622 1294 860 1136 L921 1240 L511 1372 L343 1327 L369 1286 Q232 1355 143 1248','#573347')
    +path('M172 1253 C245 1189 325 1335 625 1245 Q516 1288 432 1281 Q398 1280 354 1274 Q252 1244 172 1253 M517 1312 Q577 1263 593 1287 Q600 1295 572 1317 M361 1318 Q486 1273 425 1312 L402 1336Z',deep)
  const folds=[
    [[355,942],[328,996],[293,1027],[252,1048]],
    [[383,937],[334,1019],[281,1040],[221,1082]],
    [[407,931],[385,1013],[355,1049],[306,1064]],
    [[423,923],[426,996],[426,1045],[417,1072]],
    [[444,919],[470,1001],[515,1089],[612,1166]],
    [[466,911],[530,1013],[628,1113],[736,1148],[818,1133]],
    [[482,910],[563,1007],[698,1118],[807,1132]],
    [[210,1086],[341,1065],[499,1110],[670,1161],[814,1160],[853,1144]],
    [[252,1074],[355,1091],[492,1189],[605,1232],[733,1224],[822,1197]],
    [[278,1107],[356,1191],[445,1252],[571,1276],[687,1267]],
    [[251,1100],[272,1186],[323,1245],[404,1276]],
    [[219,1128],[210,1196],[231,1241],[284,1263]],
    [[137,1281],[213,1241],[331,1270],[409,1274],[568,1266],[708,1232]],
    [[216,1282],[285,1266],[363,1273],[420,1297],[380,1325]],
    [[374,1312],[486,1282],[573,1278],[592,1289],[556,1314]]
  ]
  folds.forEach((f,i)=>cloth+=pleat(f,[10,18,14,10,19,23,11,22,25,17,15,12,10,13,9][i],i<4||i===10||i===11?1:-1))
  cloth+=path('M228 1086 Q261 1044 319 1049 Q247 1066 228 1086 M173 1230 Q187 1101 229 1083 Q177 1154 173 1230 M316 1230 Q247 1165 256 1127 Q272 1178 316 1230 M132 1293 Q198 1236 265 1260 Q190 1244 132 1293',shine)
    +path('M492 898 Q586 1021 751 1102 Q829 1117 874 1152 Q832 1135 812 1136 Q706 1111 621 1054 L654 1088 Q539 1006 492 898',c.rim)
  return slipperless(c)+path(outline,c.skirt,3.5)+clip(c.id+'pool',outline,cloth)+stroke(outline,3)
}
function tired(c){
  const neck=[365,667]
  let s=path('M239 749 Q249 726 287 720 L495 682 Q550 679 558 738 Q529 831 492 901 L353 941 C304 882 260 832 239 749Z',c.rose,3)
    +path('M255 761 C306 886 337 861 375 898 Q327 881 318 865 L356 930 L404 923 Q344 890 322 838 Q345 892 415 914 L491 885 Q499 817 496 753 Q464 806 458 879 L458 827 Q446 867 458 902 L349 937Z','#60364a')
    +path('M270 785 Q300 863 366 913 Q319 895 270 785 M312 846 Q347 878 377 923 Q354 888 312 846 M480 763 Q453 814 464 905 Q463 816 480 763',seam)
    +path('M259 724 Q373 801 503 688 Q466 749 413 777 Q327 769 259 724',fold)
    +stroke('M393 758 Q418 828 433 904',2,seam)
    +[[383,782],[397,829],[411,877]].map(button).join('')
    +path('M317 675 Q324 695 311 701 Q282 718 262 725 Q298 751 373 760 L415 765 Q459 745 513 690 C467 677 419 687 412 657Z',c.skin,3)
    +path('M320 678 Q363 708 410 659 L421 677 Q392 684 382 697 Q337 687 323 702 M381 760 Q432 729 448 726 L487 686 L511 691 Q462 740 415 763',c.shade)
    +path('M285 725 Q312 729 346 726 Q362 726 368 735 Q362 728 341 729 Q315 732 285 725 M387 735 Q391 719 411 715 Q457 703 476 689 Q451 710 414 718 Q392 721 387 735',fold)
    +path('M408 659 Q422 679 489 684 L477 691 Q435 689 417 680 L414 690Z',c.rim)
    +opening(c,neck,44,18,-12)
  return s+path('M344 920 Q415 902 489 888 L498 921 Q427 935 352 953Z',c.rose,3)
    +wash('M347 923 Q372 932 474 894 L489 890 L495 919 Q454 916 354 950Z',fold,.45)
    +path('M350 924 Q399 909 452 901 L359 925 L364 940Z',shine)
}
function limp(c){
  const cut='M209 962 C172 1012 139 1117 105 1164 Q102 1169 87 1174 C55 1186 52 1205 31 1223 Q16 1235 35 1239 Q47 1240 68 1214 C57 1236 47 1255 32 1256 C16 1256 11 1269 27 1271 Q32 1279 54 1277 Q67 1283 77 1277 C109 1271 132 1213 142 1184 C176 1128 225 1077 267 1000'
  return path(cut,c.skin,3.3)
    +path('M260 992 Q205 1090 136 1181 Q114 1255 82 1267 L47 1274 Q83 1286 108 1249 Q129 1214 142 1183 Q223 1075 267 999 M63 1225 Q69 1211 73 1205 Q93 1208 114 1187 Q98 1219 63 1225',c.shade)
    +path('M209 964 Q158 1059 108 1161 Q159 1079 196 1001 M102 1170 Q72 1177 53 1199 Q77 1179 102 1170',c.rim)
    +path('M26 1272 Q27 1260 49 1260 Q58 1255 64 1243 Q59 1259 52 1263 Q31 1262 29 1274 M52 1279 Q51 1266 69 1264 L81 1245 Q76 1266 70 1267 Q55 1267 55 1279 M76 1279 Q89 1265 96 1245 Q93 1263 76 1279 M65 1218 Q97 1214 113 1188 Q100 1211 65 1218 M54 1237 Q70 1248 98 1246 Q81 1254 54 1237',ink)
}
function slump(c){
  const {at,o,local}=c,H=o.handL?.at?local(o.handL.at):[720,1330]
  const S=add([535,700],sub(H,[720,1330]),.043),C=add([575,930],sub(S,[535,700]),.76)
  const {arm,W}=walkingHand(c,C,H)
  const R=[249,768],E=[232,991],V=[125,1170]
  const [back,lip]=cuff(c,C,W,165,1),[far,edge]=cuff(c,E,V,115,-1)
  Object.assign(at,{neck:[365,667],collar:[415,765],waist:[421,919],
    shoulderR:[240,740],elbowR:E,wristR:V,gripR:[90,1225],shoulderL:S,elbowL:C,wristL:W,gripL:H,
    hipR:[349,1018],hipL:[534,1015],kneeR:[185,1190],kneeL:[415,1170],ankleR:[805,1231],ankleL:[842,1174]})
  return {front:pooled(c)+sleeve(c,R,E,52,-1,.74)+tired(c)+far+limp(c)+edge,
    hands:sleeve(c,add(S,[-5,35]),C,65,1,.75)+back+arm+lip}
}

// The flying skirt is drawn along its length, perpendicular to the belt.
// Rotate the whole skirt around the waist and let the hem trail the hips.
function flight(c,B,angle,stretch,flick){
  const space=([x,y])=>add(B,rot([(x-776)*stretch,y-695],angle*rad))
  const hem=[[625,611],[675,556],[720,538],[780,537],[826,555],[869,562],[916,593],
    [956,598],[990,638],[1035,635],[1069,651],[1060,699],[1076,720],[1052,767],[1041,811],
    [1025,850],[982,846],[920,863],[864,840],[812,823],[750,808],[686,793],[635,751]]
  const dress=spline(hem,true,.9)
  const folds=[
    [[658,626],[682,588],[693,553],[714,529]],
    [[700,636],[731,579],[770,540]],
    [[726,631],[777,582],[821,564],[850,559]],
    [[755,651],[814,626],[855,597],[893,584],[930,594]],
    [[777,681],[838,669],[912,623],[960,606],[999,636]],
    [[776,706],[860,696],[940,707],[1005,737],[1052,803]],
    [[773,728],[848,732],[929,761],[972,769],[1034,842]],
    [[765,745],[813,771],[846,812],[917,859]],
    [[744,764],[768,804],[791,830]]]
  let cloth=path('M615 651 Q711 704 738 598 Q750 555 803 545 Q758 582 764 625 Q893 630 910 588 Q913 624 850 645 L771 667 L962 682 Q879 702 788 704 L955 788 L997 869 L869 875 L712 821Z','#754151')
    +path('M1001 660 Q1031 649 1048 651 Q1014 669 1038 711 L1078 719 L1085 653 L1020 628Z M956 841 Q992 804 1022 833 L1060 824 L1044 872 L914 871Z','#5e3447')
  folds.forEach((f,i)=>cloth+=pleat(f,[8,10,9,13,16,14,20,19,10][i],i<5?-1:1))
  cloth+=path('M837 580 Q883 599 853 632 Q879 578 822 566 M874 686 Q1001 643 1051 780 Q995 648 874 686 M825 732 Q896 739 961 781 Q925 760 825 732 M987 636 Q1040 624 1063 665 Q1046 638 987 636',shine)
    +path('M777 698 Q858 659 902 698 Q855 679 777 698 M807 708 Q948 694 991 755 Q954 702 807 708 M886 590 Q938 569 985 630 Q936 585 886 590',seam)
    +path('M638 587 Q692 505 810 544 L749 544 Q692 538 638 587 M910 584 Q947 584 987 626 Q939 594 910 594 M1000 636 Q1069 618 1073 656 L1058 652 Q1050 637 1000 636',c.rim)
  const skirt=path(dress,c.skirt,3.4)+clip(c.id+'train',dress,cloth)+stroke(dress,3.1)
  const leg=path('M-25 16 C-22 -15 -10 -40 -16 -68 C-20 -87 -12 -107 1 -110 Q9 -116 16 -113 Q25 -119 29 -113 Q38 -118 42 -111 Q57 -112 54 -101 Q52 -83 37 -66 Q20 -53 19 14Z',c.skin,3.2)
    +path('M-21 -10 Q-6 -54 -14 -77 Q-9 -63 5 -72 Q-6 -58 -4 -39Z M-15 -85 Q-14 -99 -7 -101 Q-12 -94 -11 -87 M50 -103 Q45 -81 26 -68 Q43 -73 50 -103',c.shade)
    +path('M14 -114 L10 -99 Q9 -104 11 -113 M29 -115 L22 -99 Q22 -107 26 -113 M43 -112 L34 -97 Q37 -109 39 -111 M0 -109 L-4 -99 L-4 -107',ink)
    +path('M-16 -75 Q-18 -105 12 -111 Q-13 -100 -16 -75',c.rim)
  // The farther shin crosses behind the heel before the foot turns out.
  const bent=path('M816 563 C832 518 863 503 880 471 C888 447 909 446 917 472 Q925 496 941 516 Q954 539 945 546 Q947 554 938 554 Q936 561 929 558 Q921 575 910 551 Q900 533 893 507 Q877 537 870 582Z',c.skin,3.1)
    +path('M858 552 Q874 525 895 480 L895 508 L872 565 M923 548 Q902 510 902 493 Q920 534 923 548',c.shade)
    +path('M945 546 L936 532 L942 549 M938 555 L925 534 L934 557 M930 560 L917 542 L926 563 M890 512 Q894 493 900 486 L893 511',ink)
    +path('M874 486 Q901 423 920 488 Q896 438 874 486',c.rim)
  const legs=place(place(bent,-851,-551),851,551,1,1,flick)+place(leg,800,550,1,1,14-flick)
  const belt=path('M731 595 C801 607 812 738 734 786 L759 798 C830 753 829 640 753 601Z',c.rose,3.3)
    +path('M786 643 Q831 730 759 794 L748 788 Q814 718 786 643',fold)
    +path('M739 599 Q793 615 799 688 Q792 621 739 599',shine)
  const shaped=place(legs+skirt+belt,-776,-695)
  const {at}=c
  Object.assign(at,{hipR:space([718,568]),hipL:space([823,716]),kneeR:space([804,548]),kneeL:space([877,573]),
    ankleR:space(add([800,550],rot([0,-74],(14-flick)*rad))),ankleL:space(add([851,551],rot([43,-72],flick*rad)))})
  return place(shaped,...B,stretch,1,angle)
}
function flyingBlouse(c,neck,B,openness){
  const [x,y]=neck
  // The collar stays square to camera while the lower seams follow the belt.
  const rel=([a,b])=>[a+x-584,b+y-588]
  const p=project((a,b)=>rel([a,b+(b-588)*openness*.28]))
  const q=(a,b)=>xy(add(B,[a,b]))
  const right=rel([736,631]),left=rel([448,632])
  const base='M'+xy(left)+' Q'+xy(rel([534,558]))+' '+xy(right)
    +' Q'+q(8,-68)+' '+q(6,0)+' Q'+q(5,63)+' '+q(-37,84)
    +' C'+q(-89,91)+' '+xy(rel([530,814+openness*76]))+' '+xy(rel([466,737]))
    +' Q'+xy(rel([427,695]))+' '+xy(left)+'Z'
  const inner=path(p('M441 644 C472 742 531 756 567 721 Q570 760 609 770 Q688 789 753 671 L762 836 L419 833Z'),'#6a3c4d')
    +path(p('M472 678 Q510 767 570 744 Q498 770 472 678 M568 677 Q567 791 633 788 Q575 774 568 677 M635 769 Q716 751 741 685 Q719 771 635 769 M500 628 Q527 734 501 743 Q538 737 500 628'),seam)
    +path(p('M483 676 Q518 740 562 732 Q515 735 483 676 M615 781 Q573 763 579 706 Q581 759 615 781'),shine)
    +stroke(p('M601 656 C618 695 609 761 633 793'),2.3,seam)
    +[[592,686],[599,731],[610,772]].map(([u,v])=>button(rel([u,v+(v-588)*.28*openness]))).join('')
  const collar=p('M490 607 Q512 582 551 588 L625 587 Q673 602 699 635 Q663 659 633 685 Q614 707 599 679 Q570 713 523 672 Q496 649 490 607Z')
  const throat=p('M543 586 C540 598 505 603 520 629 Q549 671 590 671 Q643 667 672 621 Q632 609 625 588Z')
  return path(base,c.rose,3.3)+clip(c.id+'chest',base,inner)
    +path(collar,c.rose,3)+path(p('M496 606 Q515 668 572 680 Q502 674 496 606 M611 682 Q659 641 684 632 Q627 670 611 682'),fold)
    +path(throat,c.skin,2.7)+path(p('M544 589 Q543 612 531 617 Q535 601 544 589 M584 663 Q583 610 615 595 Q596 623 610 669Z'),c.shade)
    +path(p('M622 591 Q631 610 663 620 L653 626 Q623 610 622 591'),c.rim)
    +opening(c,neck,40,16,2)
}
function pull(c,C,E,G,side,size){
  const ring=side>0
  const toHand=([x,y])=>add(G,[x,y],size)
  const W=toHand(ring?[65,-65]:[-15,-47])
  const v=unit(sub(E,C)),u=unit(sub(W,E)),a=unit(add(u,v))
  const elbow=normal(a),wrist=normal(unit(ring?[-.82,.58]:[-.15,1]))
  const arm=(s,reverse)=>{
    const start=add(add(C,v,-11),normal(v),s*38)
    const hinge=add(E,elbow,38*s)
    const end=add(W,wrist,s*25*size)
    const l=len(sub(E,C)),r=len(sub(W,E))
    const b=[start,add(start,v,l*.4),add(hinge,a,-l*.4),hinge,add(hinge,a,r*.38),
      add(end,ring?[.87,-.57]:[.06,-1],Math.min(67,r*.31)),end]
    if(reverse)b.reverse()
    return (reverse?'':'M'+xy(b[0]))+' C'+b.slice(1).map(xy).join(' ')
  }
  const p=project((x,y)=>toHand([x,y]))
  const fingers=ring?
    'C22 -66 11 -73 -19 -59 Q-32 -54 -53 -26 Q-64 -9 -48 -6 Q-69 15 -48 27 Q-51 44 -34 48 Q-28 61 -12 62 Q0 73 14 62 C40 43 50 9 80 -45':
    'C-49 -30 -54 8 -58 43 Q-65 71 -47 68 Q-41 79 -27 74 Q-12 82 -2 69 Q14 73 18 53 L23 24 Q23 46 37 41 Q51 35 44 -1 Q40 -39 10 -43'
  const shape=arm(-1,false)+p(fingers)+arm(1,true)
  const details=ring?
    path(p('M-51 -5 Q-32 -10 -3 -46 Q-22 -13 -50 0 M-52 26 Q-29 21 9 -20 Q-18 17 -47 29 M-35 47 Q-16 40 20 3 Q-4 36 -33 50 M-14 61 Q7 53 26 31 Q13 52 -9 64'),ink)
    +path(p('M-55 8 Q-46 27 -21 8 Q-36 25 -48 27 M-46 31 Q-39 49 -6 22 Q-28 48 -34 46 M-29 51 Q-15 58 8 45 Q-19 71 -29 51 M-7 64 Q17 51 35 34 Q12 76 -7 64'),c.shade)
    +path(p('M-4 43 Q7 41 9 57 L18 50 Q17 37 4 35Z'),'#dc9850',2)+path(p('M4 39 Q9 40 12 50 L14 48 Q13 39 4 39'),'#fff0bb'):
    path(p('M-49 70 Q-42 32 -32 18 Q-40 45 -45 72 M-29 76 Q-22 40 -14 30 L-25 76 M-4 71 L4 35 Q5 59 0 70 M23 29 Q20 10 5 1 Q26 6 26 29'),ink)
    +path(p('M-58 52 Q-56 68 -45 60 Q-40 69 -26 64 Q-10 73 -4 60 Q13 63 17 42 Q15 72 -1 68 Q-12 80 -27 73 Q-40 78 -47 67 Q-60 71 -58 52'),c.shade)
  let edges=''
  for(const s of [-1,1]){
    const edge=[[C,normal(v),32,0],[E,elbow,33,10],[between(E,W,.47),normal(u),30,8],[W,wrist,size*24,2]]
    edges+=nib(edge.map(([p,d,w,r])=>[...add(p,d,w*s),r]),s===c.lightSide?c.rim:c.shade,.72)
  }
  const [roll,lip]=cuff(c,C,E,118,side)
  return {W,art:roll+path(shape,c.skin,3.5)+clip(c.id+'pull'+side,shape+'Z',edges+details)+lip}
}
function lunge(c){
  const {o,at,local,screen}=c, jump=clamp(o.jump??1),h=o.head||{}
  const tension=clamp((o.lean||0)/9)*ss(.7,1,jump)
  const key=(a,b,d,e)=>mix(mix(mix(a,b,ss(0,.35,jump)),d,ss(.35,.7,jump)),e,ss(.7,1,jump))
  const pt=(a,b,d,e,lean=[0,0])=>add(a.map((x,i)=>key(x,b[i],d[i],e[i])),lean,tension)
  const neck=pt([630,426],[593,369],[585,547],[584,588],[24,-38])
  const B=pt([630,624],[747,436],[776,654],[776,695])
  const cloth=flight(c,B,key(62,-30,-8,0),key(1.02,1.2,1.02,1),key(2,-28,-14,0))
  Object.assign(at,{neck,collar:add(neck,[6,83]),waist:B})
  let front=cloth+flyingBlouse(c,neck,B,key(1,.32,0,0)),hands=''
  for(const side of [-1,1]){
    const L=side===1, id=L?'L':'R'
    const S=add(neck,[side*(L?158:129),56])
    const C=L?pt([833,648],[812,635],[696,857],[661,908],[49,-73]):
      pt([430,641],[351,607],[319,825],[328,862],[33,-74])
    const E=L?pt([823,685],[768,698],[628,1024],[612,1068],[57,-56]):
      pt([419,682],[319,682],[275,941],[286,961],[41,-48])
    const target=o['hand'+id]?.at
    const G=pt(L?[731,817]:[431,794],L?[500,975]:[277,949],
      target?local(target):L?[328,1310]:[239,1264],target?local(target):L?[328,1310]:[239,1264])
    const {W,art}=pull(c,C,E,G,side,key(.76,.92,1,1))
    front+=sleeve(c,add(S,[0,20]),C,L?59:54,side)
    hands+=art
    for(const [name,p] of Object.entries({shoulder:S,elbow:E,wrist:W,grip:G}))at[name+id]=p
  }
  let face=''
  if(h.mode!=='off'){
    const centre=pt([806,436],[826,292],[498,838],[442,1034],[-21,32])
    const pos=screen(centre),x=h.x??pos[0],y=h.y??pos[1]
    // The head comes last: thrown back over her shoulder on take-off, it whips down between the arms once the hands have arrived.
    // The painting measures roll from the opposite bank of the parting.
    const roll=key(-22,18,-118,-(h.roll??150))
    const look=h.look?rot(sub(h.look,[x,y]),-roll*rad):[0,0]
    const head=nellHead({...h,x,y,k:o.k,roll,yaw:h.yaw??3,light:o.light,t:o.t,
      look:look.map(v=>v/Math.max(len(look),1.65*o.k)),hair:'spread',fan:ss(.55,1,jump),ribbon:'joined'})
    const bow=add(local(head.at.neck),rot([0,41],roll*rad))
    const start=add(neck,[7,12]),end=local(head.at.neck)
    const v=sub(bow,start),N=normal(unit(v))
    const silk=(w,col,x=0)=>nib([start,add(start,v,.08),between(start,bow,.56),bow,add(end,sub(end,bow),.36)].map((p,i)=>[...add(p,N,x),i===0?w*.65:w]),col)
    const ribbon=silk(17,ink)+silk(12.5,'#133034')+silk(8,'#285449',-1)+silk(2,'#75936e',-4)
    face=head.back+c.wrap(ribbon)+head.front+c.wrap(place(knot(c,true),...bow,.25,.25,turn(v)))
    for(const name of ['chin','mouth','eyeL','eyeR'])at[name]=head.at[name]
  }
  return {front,hands,face}
}

// Work in the projection of each shot, then carry all layers and acting
// points through the same camera translation and scale exactly once.
export function lastPose(o){
  const dive=o.pose==='lunge', anchor=dive?[775,790]:[400,1290], scale=o.k/(dive?230:255)
  const origin=sub([o.x,o.y],anchor.map(x=>x*scale))
  const screen=p=>add(origin,p,scale), local=p=>sub(p,origin).map(x=>x/scale)
  const wrap=s=>s?'<g stroke-linecap="round" stroke-linejoin="round" transform="translate('+origin.join(' ')+') scale('+scale+')">'+s+'</g>':''
  const c=colours({o,screen,local,wrap,at:{}})
  const {front,hands,face=''}=dive?lunge(c):slump(c)
  const at=Object.fromEntries(Object.entries(c.at).map(([k,p])=>[k,/^(chin|eye|mouth)/.test(k)?p:screen(p)]))
  return {back:'',front:wrap('<defs>'+c.defs+'</defs>'+front)+face,hands:wrap(hands),head:'',at,miss:null}
}

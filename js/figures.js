"use strict";
/* 3D figures as building blocks: movement x implement x bench angle. One movement serves many exercises. */
/* ---------- implements, held in the hands ---------- */
const dbAt=(w,ax)=>{const o=k=>ax==='x'?[k,0,0]:ax==='y'?[0,k,0]:[0,0,k];return[R(J_(w,o(-.09)),J_(w,o(.09)),.03,'frame'),R(J_(w,o(-.11)),J_(w,o(-.07)),.12,'load'),R(J_(w,o(.07)),J_(w,o(.11)),.12,'load')]};
const DBS=ax=>[...dbAt('wR',ax),...dbAt('wL',ax)];
const BARB=(d=.34,r=.5)=>[R(J_('wM',[0,0,-.72]),J_('wM',[0,0,.72]),.03,'frame'),...LR(R(J_('wM',[0,0,r]),J_('wM',[0,0,r+.06]),d,'load'))];
const EZB=()=>[R(J_('wM',[0,0,-.42]),J_('wM',[0,0,.42]),.03,'frame'),...LR(R(J_('wM',[0,0,.28]),J_('wM',[0,0,.33]),.2,'load'))];
const NECKBAR=(x,y)=>[R(J_('sh',[x,y,-.72]),J_('sh',[x,y,.72]),.03,'frame'),...LR(R(J_('sh',[x,y,.52]),J_('sh',[x,y,.58]),.36,'load'))];
const GRIPS=()=>LR(R(J_('wR',[0,-.05,0]),J_('wR',[0,.05,0]),.035));
/* ---------- cable towers ---------- */
const tower=(x,z=0)=>[R([x,0,z],[x,2.3,z],.07),R([x-.2,.04,z],[x+.2,.04,z],.06)];
const cabHi=(x,...w)=>[...tower(x),PU([x-.12,2.2,0],.06),ST(x+.22),...w.map(j=>CB(J_(j),[x-.12,2.2,0])),CB([x-.12,2.2,0],[x+.22,2.2,0],J_('st'))];
const cabLo=(x,...w)=>[...tower(x),PU([x-.12,.16,0],.06),ST(x+.22),...w.map(j=>CB(J_(j),[x-.12,.16,0]))];
const cabMid=(x,y,...w)=>[...tower(x),PU([x-.12,y,0],.06),ST(x+.22),...w.map(j=>CB(J_(j),[x-.12,y,0]))];
const backLo=(x,...w)=>[...tower(x),PU([x+.12,.16,0],.06),ST(x-.22),...w.map(j=>CB(J_(j),[x+.12,.16,0]))];
const dual=(x,y,cross)=>[...LR(R([x,0,1.05],[x,2.3,1.05],.07),R([x-.2,.04,1.05],[x+.2,.04,1.05],.06)),PU([x,y,.98],.06),PU([x,y,-.98],.06),R([x,2.3,-1.05],[x,2.3,1.05],.06),CB(J_('wR'),[x,y,cross?-.98:.98]),CB(J_('wL'),[x,y,cross?.98:-.98])];
/* ---------- basic poses ---------- */
const UP={p:[0,.94],t:0,h:0,F:[.02,.08,.12],K:[1,.2,.1],fp:0,E:[-.6,-1,.2],H:[.1,.89,.2]};
const BENT={p:[-.17,.9],t:72,h:-35,F:[.02,.08,.14],K:[1,.3,.1],fp:0,E:[-1,.3,.4],H:[.33,.53,.16]};
const KNEEL={p:[0,.53],t:0,h:0,F:[.4,.08,.11],K:[.6,1,.1],fp:0,G:[-.42,.06,.11],KG:[.5,-1,0],fpG:70};
const fig=(c,s,hl,a,b,props,v)=>mk(c,s,v||-28,hl,a,b,props);
const C0=[.1,1.05,0];
/* ---------- bench: t is the torso angle, -90 flat, less = head up, more = head down ---------- */
function bench(t){
  const r=t*D2R,u=[Math.sin(r),Math.cos(r)],n=[Math.cos(r),-Math.sin(r)],y=t<-95?.7:.54,p=[0,y],sh=[u[0]*TO,y+u[1]*TO];
  const at=(a,b,z)=>[p[0]+u[0]*a+n[0]*b,p[1]+u[1]*a+n[1]*b,z];
  const pad=QD([at(-.1,-.13,.17),at(-.1,-.13,-.17),at(.84,-.13,-.17),at(.84,-.13,.17)]),seat=t>-80?[BX([-.12,y-.16,-.17],[.28,y-.1,.17])]:t<-95?[BX([.05,y-.2,-.17],[.35,y-.1,.17])]:[BX([-.1,y-.2,-.17],[.16,y-.11,.17])];
  const f=at(.62,-.15,0);
  return{sh,n,u,base:{p,t,h:0,F:t<-95?[.46,.36,.16]:[.42,.09,.26],K:t<-95?[.8,1,.1]:[1,.6,.3],fp:0},
    props:[pad,...seat,...LR(R([f[0],0,.14],[f[0],f[1],.14],.05),R([.1,0,.14],[.1,y-.14,.14],.05),R([f[0],.04,.14],[.1,.04,.14],.05))]}}
const ANG={flat:-90,inc:-55,dec:-114};
function pressOn(t,w,wTop,impl){const b=bench(t),s=b.sh;
  return fig([-.05,.75,0],2.7,['ch','ua','sd'],{...b.base,H:[s[0]+b.n[0]*.2+.02,s[1]+b.n[1]*.2,w],E:[.1,-.6,1]},{H:[s[0]+.04,s[1]+.53,wTop],E:[0,-.3,1]},[...b.props,...impl])}
function flyOn(t){const b=bench(t),s=b.sh;
  return fig([-.05,.75,0],2.8,['ch','sd'],{...b.base,H:[s[0]+.02,s[1]+.12,.68],E:[0,-1,.6]},{H:[s[0]+.03,s[1]+.52,.08],E:[0,-.2,1]},[...b.props,...DBS('x')])}
/* ---------- movements, each with any implement ---------- */
const curlM=(impl,w=.2,hl)=>fig(C0,2.9,hl||['ua','fa'],{...UP,H:[.13,.89,w]},{H:[.27,1.36,w]},impl);
const pressUp=impl=>fig([0,1.2,0],3.2,['sd','ua'],{...UP,H:[.1,1.5,.3],E:[.1,-1,.5]},{H:[.02,1.97,.22],E:[0,-.3,1]},impl);
const frontR=impl=>fig(C0,2.9,['sd'],{...UP,H:[.18,.91,.16],E:[-.5,-1,.3]},{H:[.55,1.43,.15]},impl);
const latR=impl=>fig(C0,2.9,['sd'],{...UP,H:[.06,.89,.25],E:[-.3,-.5,.6]},{H:[.08,1.43,.74]},impl);
const uprow=impl=>fig(C0,2.9,['sd','ua'],{...UP,H:[.17,.91,.13],E:[-.2,-.5,1]},{H:[.17,1.36,.15],E:[0,.6,1]},impl);
const shrug=(impl,x=.06,w=.25)=>fig(C0,2.9,['sd'],{...UP,H:[x,.885,w],E:[-1,-.2,.3]},{p:[0,.945],H:[x,.955,w],E:[-1,0,.5]},impl);
const ohext=(impl,y=2)=>fig([0,1.25,0],3.2,['ua'],{...UP,H:[-.2,1.62,.08],E:[.5,1,.3]},{H:[.02,1.99,.08],E:[.6,.4,.3]},impl);
const hinge=(impl,w,hl,x)=>fig([.05,.85,0],2.9,hl||['th','gl','lw'],{...UP,p:[-.26,.9],t:76,h:-30,H:[.18,.48,w],E:[-1,0,.3]},{p:[0,.94],t:0,h:0,H:[x||.12,.88,w]},impl);
const squat=(H,impl,o)=>fig([0,.95,0],3.1,['th','gl'],{...UP,F:[.02,.08,.17],H,E:[-.6,-1,.3],...o},{p:[-.25,.48],t:36,h:-15,K:[1,.1,.35]},impl);
const split=(G,H,impl,o)=>fig([0,.9,0],3.1,['th','gl'],{...UP,p:[0,.84],F:[.36,.08,.1],K:[1,.3,0],G,KG:[.6,-1,0],fpG:55,H,...o},{p:[.02,.52],...(o&&o.bH?{H:o.bH}:{})},impl);
const CH=w=>[.0,-.02,w,'c'];
Object.assign(SC,{
 /* dumbbells */
 dbpress:pressOn(ANG.flat,.32,.2,DBS('z')),dbpressI:pressOn(ANG.inc,.32,.2,DBS('z')),dbpressD:pressOn(ANG.dec,.32,.2,DBS('z')),
 dbfly:flyOn(ANG.flat),dbflyI:flyOn(ANG.inc),dbflyD:flyOn(ANG.dec),
 dbshould:pressUp(DBS('z')),dblat:latR(DBS('x')),dbfront:frontR(DBS('z')),
 dbrear:fig([.1,.85,0],2.8,['sd','ch'],{...BENT,H:[.33,.53,.1],E:[0,.3,1]},{H:[.34,1.07,.71],E:[-.2,.5,1]},DBS('x')),
 dbrow:fig([.1,.75,0],2.8,['ch','ua'],{...BENT,H:[.5,.52,.19],E:[0,-.5,1],HR:[.34,.5,.2],ER:[-1,.5,.3]},{HR:[.06,.9,.2],ER:[-1,.8,.3]},[BX([.3,.38,-.36],[.95,.47,-.06]),R([.4,0,-.2],[.4,.38,-.2],.05),R([.85,0,-.2],[.85,.38,-.2],.05),...dbAt('wR','x')]),
 dbshrug:shrug(DBS('x')),dbuprow:uprow(DBS('z')),
 dbcurl:curlM(DBS('z')),dbrcurl:curlM(DBS('z'),.2,['fa','ua']),dbhammer:curlM(DBS('x')),
 dbconc:fig([.1,.7,0],2.5,['ua','fa'],{p:[0,.5],t:42,h:-10,F:[.36,.08,.3],K:[1,.6,.6],fp:0,H:[.4,.55,.28],E:[-.4,-.2,1],HR:[.4,.36,.1],ER:[-.6,-1,.6]},{HR:[.42,.82,.16],ER:[-.2,-1,.5]},[BX([-.35,.32,-.22],[.15,.42,.22]),...LR(R([-.28,0,.15],[-.28,.32,.15],.05)),...dbAt('wR','z')]),
 dboh:ohext(dbAt('wM','y')),
 dbkick:fig([.05,.8,0],2.7,['ua'],{...BENT,H:[.1,.79,.21],E:[-1,.5,.1]},{H:[-.23,1.03,.21],E:[-1,.8,.1]},DBS('x')),
 goblet:squat([-.12,.19,.06,'c'],dbAt('wM','y')),
 dblunge:split([-.45,.12,.1],[.02,.8,.26],DBS('x'),{bH:[.04,.49,.26]}),
 bulg:split([-.52,.45,.1],[.02,.8,.26],[BX([-.78,.3,-.25],[-.38,.39,.25]),...LR(R([-.58,0,.18],[-.58,.3,.18],.05)),...DBS('x')],{bH:[.04,.49,.26],fpG:80}),
 stepup:fig([.1,1.1,0],3.3,['th','gl'],{...UP,p:[-.12,.92],t:12,F:[.2,.42,.11],K:[1,.5,0],G:[-.2,.08,.11],KG:[1,.2,0],H:[0,.86,.26]},{p:[.2,1.28],t:0,G:[.2,.42,.11],H:[.23,1.23,.26]},[BX([.02,0,-.3],[.5,.34,.3]),...DBS('x')]),
 dbrdl:hinge(DBS('z'),.2,['th','gl']),
 dbleg:fig([-.1,.6,0],2.8,['th','sn'],{p:[0,.52],t:90,h:-20,H:[.6,.34,.2],E:[.2,-.5,1],F:[-.86,.56,.06],K:[0,-1,0],fp:60},{F:[-.5,.92,.06],fp:-20},[BX([-.4,.3,-.18],[.85,.4,.18]),...LR(R([-.3,0,.14],[-.3,.3,.14],.05),R([.7,0,.14],[.7,.3,.14],.05)),...dbAt('aM','y')]),
 sumo:fig([0,.9,0],3,['th','gl'],{...UP,p:[0,.88],F:[.02,.08,.36],K:[.6,.2,1],H:[.12,.84,.05]},{p:[-.1,.5],t:14,H:[.12,.43,.05]},dbAt('wM','y')),
 /* barbell */
 bbpress:pressOn(ANG.flat,.32,.3,BARB()),bbpressI:pressOn(ANG.inc,.32,.3,BARB()),bbpressD:pressOn(ANG.dec,.32,.3,BARB()),
 bbclose:(()=>{const b=bench(-90),s=b.sh;return fig([-.05,.75,0],2.7,['ua','ch'],{...b.base,H:[s[0]+.1,s[1]+.22,.12],E:[.8,-.8,.4]},{H:[s[0]+.03,s[1]+.54,.12],E:[.5,-.3,.6]},[...b.props,...BARB()])})(),
 bbshould:pressUp(BARB(.3)),bbuprow:uprow(BARB(.28,.36)),bbshrug:shrug(BARB(),.15,.24),
 bbrow:fig([.05,.85,0],2.8,['ch','ua'],{...UP,p:[-.22,.88],t:58,h:-25,H:[.22,.62,.24],E:[-1,.3,.5]},{H:[.02,.9,.24],E:[-1,.6,.5]},BARB()),
 dead:fig([.05,.85,0],3,['lw','gl','th'],{...UP,p:[-.26,.58],t:52,h:-20,K:[1,.4,.2],H:[.17,.36,.24],E:[-1,0,.3]},{p:[0,.94],t:0,h:0,H:[.13,.88,.24]},BARB(.42)),
 bbrdl:hinge(BARB(.4),.24,['th','gl']),
 bbsquat:squat(CH(.32),NECKBAR(-.07,.02),{E:[-.6,-1,.3]}),
 fsquat:squat([.0,.14,.16,'c'],NECKBAR(.13,.02),{E:[1,-.2,.5]}),
 bblunge:split([-.45,.12,.1],CH(.32),NECKBAR(-.07,.02)),
 gmorning:fig([.05,1,0],3.1,['th','lw'],{...UP,H:CH(.32),E:[-.4,-1,.3]},{p:[-.24,.91],t:70,h:-25},NECKBAR(-.06,.03)),
 bbcalf:fig([0,1.05,0],3.1,['sn','ft'],{...UP,H:CH(.32),F:[0,.08,.12],K:[1,0,.1],fp:0},{p:[.03,1.02],F:[0,.16,.12],fp:40},NECKBAR(-.07,.02)),
 /* EZ-bar */
 szcurl:curlM(EZB(),.13),szrcurl:curlM(EZB(),.13,['fa','ua']),
 szpreach:fig([.15,.85,0],2.6,['ua','fa'],{p:[0,.5],t:12,h:5,H:[.5,.68,.13],E:[.5,-1,.1],F:[.4,.1,.16],K:[1,.5,.15],fp:0},{H:[.36,1.1,.13]},[sSeat(),...sBase(-.35,.6),QD([[.12,.94,.23],[.12,.94,-.23],[.44,.64,-.23],[.44,.64,.23]]),R([.3,.05,0],[.3,.72,0],.08),...EZB()]),
 szskull:(()=>{const b=bench(-90),s=b.sh;return fig([-.1,.75,0],2.7,['ua'],{...b.base,H:[s[0]-.2,s[1]+.24,.12],E:[.3,1,.1]},{H:[s[0]-.08,s[1]+.54,.12],E:[.4,1,.1]},[...b.props,...EZB()])})(),
 szoh:ohext(EZB()),szuprow:uprow(EZB()),
 /* upper cable */
 kncable:fig([.35,1,0],3.2,['ch','ua'],{...KNEEL,t:12,H:[.36,.6,.14],E:[-.4,-.3,1],HR:[.5,1.34,.14],ER:[-.2,-1,.4]},{t:0,HR:[.14,.94,.2],ER:[-1,-.8,.3]},[...cabHi(1.05,'wR'),R(J_('wR',[0,-.05,0]),J_('wR',[0,.05,0]),.04)]),
 strarm:fig([.4,1.15,0],3.2,['ch','ua'],{...UP,p:[-.08,.92],t:22,h:-10,H:[.6,1.58,.16],E:[-.2,-.4,1]},{t:12,H:[.16,.86,.16]},[...cabHi(1.05,'wM'),R(J_('wM',[0,0,-.25]),J_('wM',[0,0,.25]),.035)]),
 onepull:fig([.35,1,0],3.2,['ch','ua'],{...KNEEL,H:[.3,.66,.14],E:[-.4,-.3,1],HR:[.3,1.53,.17],ER:[.1,-1,.5]},{t:-8,HR:[.1,1.02,.26],ER:[-.5,-1,.5]},[...cabHi(.75,'wR'),R(J_('wR',[0,-.05,0]),J_('wR',[0,.05,0]),.04)]),
 rope:fig([.35,1.15,0],3.2,['ua','fa'],{...TRI,H:[.31,1.14,.05]},{H:[.2,.88,.13]},[...cabHi(.85,'wR','wL'),...LR(R(J_('wR',[0,.06,0]),J_('wR',[0,-.05,0]),.04))]),
 facepull:fig([.35,1.15,0],3.2,['sd','ch'],{...UP,t:-4,H:[.52,1.52,.06],E:[-.1,-.2,1]},{t:-8,H:[.12,1.56,.27],E:[-.3,.2,1]},[...cabMid(1.1,1.75,'wR','wL'),...GRIPS()]),
 cabcrunch:fig([.25,1,0],3.2,['lw'],{p:[-.1,.5],t:18,h:10,F:[-.5,.06,.1],K:[.5,-1,0],fp:70,H:[.16,.13,.08,'c'],E:[.6,-1,.5]},{p:[-.16,.48],t:82,h:30},cabHi(.85,'wR','wL')),
 /* lower cable */
 ccurl:curlM([...cabLo(.75,'wM'),R(J_('wM',[0,0,-.22]),J_('wM',[0,0,.22]),.035)],.13),
 crcurl:curlM([...cabLo(.75,'wM'),R(J_('wM',[0,0,-.22]),J_('wM',[0,0,.22]),.035)],.13,['fa','ua']),
 chammer:curlM([...cabLo(.75,'wR','wL'),...GRIPS()],.08),
 clat:fig([0,1.05,0],3.1,['sd'],{...UP,H:[.02,.95,.18],E:[-1,-.2,.6],HR:[.12,.9,.04],ER:[-.4,-.5,.6]},{HR:[.08,1.43,.74]},[R([.05,0,-.95],[.05,2.2,-.95],.07),PU([.05,.16,-.86],.06),CB(J_('wR'),[.05,.16,-.86])]),
 cfront:frontR([...backLo(-.75,'wM'),R(J_('wM',[0,0,-.22]),J_('wM',[0,0,.22]),.035)]),
 coh:fig([-.15,1.2,0],3.3,['ua'],{...UP,p:[0,.93],t:10,H:[-.12,1.66,.08],E:[.6,1,.3]},{H:[.2,1.96,.1],E:[.6,.4,.3]},[...backLo(-.8,'wR','wL'),...GRIPS()]),
 onerow:fig([.4,1,0],3.1,['ch','ua'],{...UP,p:[-.06,.88],t:18,K:[1,.4,.1],H:[.2,.84,.2],E:[-1,-.2,.5],HR:[.58,1.12,.14],ER:[-.3,-1,.3]},{t:10,HR:[.06,1.06,.22],ER:[-1,-.3,.4]},[...cabMid(1.15,.75,'wR'),R(J_('wR',[0,-.05,0]),J_('wR',[0,.05,0]),.04)]),
 ckick:fig([.15,.95,0],3,['gl','th'],{...UP,p:[-.02,.93],t:24,h:-15,H:[.48,1.12,.18],E:[-.2,-1,.4],G:[.06,.14,.12],KG:[1,.1,0],fpG:10},{G:[-.6,.34,.12],KG:[.4,-.8,0],fpG:50},[...tower(.62),PU([.5,.16,.1],.06),R([.56,1.12,-.25],[.56,1.12,.25],.04),CB(J_('aR'),[.5,.16,.1])]),
 cpull:fig([-.1,.9,0],3.1,['gl','th'],{...UP,p:[-.24,.88],t:72,h:-30,F:[.02,.08,.2],H:[-.04,.62,.06],E:[-.5,-.5,.5]},{p:[0,.94],t:0,h:0,H:[.12,.88,.08]},[...backLo(-1,'wR','wL'),...GRIPS()]),
 cabd:fig([.1,.95,0],3,['gl','th'],{...UP,H:[.46,1.18,.16],E:[-.2,-1,.4],G:[.04,.14,.06],KG:[1,0,.1]},{G:[.04,.28,.6],KG:[1,0,.3]},[R([.55,1.18,-.3],[.55,1.18,.3],.04),R([.55,0,-.3],[.55,1.18,-.3],.06),R([.55,0,.3],[.55,1.18,.3],.06),PU([.04,.16,-.8],.06),R([.04,0,-.88],[.04,1.6,-.88],.07),CB(J_('aR'),[.04,.16,-.8])],-52),
 cadd:fig([.1,.95,0],3,['th'],{...UP,H:[.46,1.18,.16],E:[-.2,-1,.4],G:[.04,.26,.55],KG:[1,0,.3]},{G:[.14,.14,-.02],KG:[1,0,.1]},[R([.55,1.18,-.3],[.55,1.18,.3],.04),R([.55,0,-.3],[.55,1.18,-.3],.06),R([.55,0,.3],[.55,1.18,.3],.06),PU([.04,.16,.95],.06),R([.04,0,1.03],[.04,1.6,1.03],.07),CB(J_('aR'),[.04,.16,.95])],-52),
 cuprow:uprow([...cabLo(.7,'wM'),R(J_('wM',[0,0,-.28]),J_('wM',[0,0,.28]),.035)]),
 /* dual cable */
 cfly:fig([.1,1.15,0],3.5,['ch','sd'],{...UP,t:8,H:[.16,1.36,.73],E:[-.4,-.6,1]},{H:[.55,1.2,.06],E:[-.2,-.3,1]},[...dual(-.15,1.5),...GRIPS()]),
 cflyU:fig([.1,1.15,0],3.5,['ch','sd'],{...UP,t:5,H:[.08,1,.5],E:[-.4,-.4,1]},{H:[.52,1.46,.06],E:[-.2,-.6,1]},[...dual(-.15,.2),...GRIPS()]),
 cflyD:fig([.1,1.15,0],3.5,['ch','sd'],{...UP,t:14,H:[.14,1.56,.7],E:[-.3,-.4,1]},{H:[.42,.95,.06],E:[-.3,.2,1]},[...dual(-.15,2.15),...GRIPS()]),
 cchest:fig([.1,1.15,0],3.5,['ch','ua'],{...UP,t:8,H:[.2,1.3,.32],E:[-.6,-.1,1]},{H:[.58,1.3,.14],E:[-.2,-.2,1]},[...dual(-.45,1.4),...GRIPS()]),
 crear:fig([.2,1.15,0],3.5,['sd','ch'],{...UP,H:[.5,1.45,.08],E:[0,-.2,1]},{H:[.06,1.46,.74],E:[-.2,0,1]},[...dual(.8,1.6,true),...GRIPS()]),
 cdual:fig([0,1.2,0],3.5,['ua','fa'],{...UP,H:[.06,1.46,.74],E:[0,-.4,.6]},{H:[.1,1.62,.36],E:[0,-.6,1]},[...dual(0,1.75),...GRIPS()]),
});
/* which figure an exercise shows */
for(const[sc,ids]of Object.entries({dbpress:'dumbbell-bench-press',dbpressI:'incline-dumbbell-press',dbpressD:'decline-dumbbell-press',dbfly:'dumbbell-fly',dbflyI:'incline-dumbbell-fly',dbflyD:'decline-dumbbell-fly',dbshould:'dumbbell-shoulder-press',dblat:'dumbbell-lateral-raise',dbfront:'dumbbell-front-raise',dbrear:'dumbbell-rear-delt-raise',dbrow:'one-arm-dumbbell-row',dbshrug:'dumbbell-shrug',dbuprow:'dumbbell-upright-row',dbcurl:'dumbbell-curl',dbrcurl:'dumbbell-reverse-curl',dbhammer:'hammer-curl',dbconc:'concentration-curl',dboh:'overhead-dumbbell-extension',dbkick:'dumbbell-kickback',goblet:'goblet-squat',dblunge:'walking-lunges',bulg:'bulgarian-split-squat',stepup:'step-ups',dbrdl:'dumbbell-rdl',dbleg:'dumbbell-leg-curl',sumo:'sumo-squat',
 bbpress:'barbell-bench-press',bbpressI:'incline-barbell-press',bbpressD:'decline-barbell-press',bbclose:'close-grip-bench-press',bbshould:'barbell-overhead-press',bbuprow:'barbell-upright-row',bbshrug:'barbell-shrug',bbrow:'barbell-row',dead:'deadlift',bbrdl:'romanian-deadlift',bbsquat:'barbell-squat',fsquat:'front-squat',bblunge:'barbell-lunges',gmorning:'good-morning',bbcalf:'barbell-calf-raise',
 szcurl:'sz-underhand-curl',szrcurl:'ezc',szpreach:'sz-preacher-curl sz-preacher-reverse',szskull:'sz-skullcrusher',szoh:'sz-overhead-extension',szuprow:'sz-upright-row',
 kncable:'kneeling-cable-row',strarm:'straight-arm-pulldown',onepull:'one-arm-pulldown',rope:'rope-pushdown',facepull:'cable-face-pull',cabcrunch:'cable-crunch',ccurl:'cbic',crcurl:'cable-reverse-curl',chammer:'cable-hammer-curl',clat:'cable-lateral-raise',cfront:'cable-front-raise',coh:'cable-overhead-extension',onerow:'one-arm-cable-row',ckick:'cable-kickback',cpull:'cable-pull-through',cabd:'cable-abduction',cadd:'cable-adduction',cuprow:'neck',cfly:'cable-fly',cflyU:'cable-fly-up',cflyD:'cable-fly-down',cchest:'cable-chest-press',crear:'cable-rear-delt-fly',cdual:'dual-cable-curl'}))for(const id of ids.split(' '))EX[id].scene=sc;

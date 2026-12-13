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
const hinge=(impl,w,hl,x)=>fig([.05,.85,0],2.9,hl||['th','gl','lw'],{...UP,p:[-.26,.9],t:76,h:-30,H:[.18,.56,w],E:[-1,0,.3]},{p:[0,.94],t:0,h:0,H:[x||.12,.9,w]},impl);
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
/* ---------- bodyweight, bands, and machines that used to borrow another figure ---------- */
const MAT=[BX([-1,0,-.4],[.95,.03,.4])],line=(ax,ay,deg,o)=>{const r=deg*D2R;return{p:[ax+.855*Math.cos(r),ay+.855*Math.sin(r)],t:90-deg,...o}};
const PU_=(z,E)=>({F:[-.8,.09,.11],K:[0,1,0],fp:35,h:18,H:[.48,.04,z],E:E||[-1,.1,.6]});
const pushClose=z=>fig([.1,.42,0],2.6,['ua','ch','sd'],{p:[.012,.392],t:69,...PU_(z,[-1,.1,.4])},{p:[.069,.16],t:85,E:[-1,.5,.3]},MAT);
const BAND=(a,b)=>R(J_(a),J_(b),.02,'load');
const bar=(y,x=0)=>[R([x,y,-.55],[x,y,.55],.035),...LR(R([x,0,.6],[x,y,.6],.06),R([x-.35,.04,.6],[x+.35,.04,.6],.06))];
const SEAT0={p:[0,.5],t:0,h:0,F:[.42,.1,.15],K:[1,.5,.15],fp:0};
Object.assign(SC,{
 puInc:fig([0,.55,0],2.6,['ch','sd','ua'],line(-.72,.09,38,{...PU_(.21),F:[-.72,.09,.11],H:[.5,.44,.21]}),{...line(-.72,.09,25),E:[-.5,.7,.8]},[BX([.32,0,-.4],[.75,.4,.4])]),
 puDec:fig([0,.45,0],2.7,['ch','sd','ua'],line(-.8,.49,5,{...PU_(.21),F:[-.8,.49,.11],H:[.58,.06,.21]}),{...line(-.8,.49,-9),E:[-.5,.7,.8]},[BX([-1.1,0,-.3],[-.66,.42,.3])]),
 puKnee:fig([.05,.35,0],2.5,['ch','sd','ua'],{p:[-.05,.3],t:57,h:20,F:[-.79,.27,.1],K:[0,-1,0],fp:-20,H:[.45,.04,.21],E:[-1,.1,.6]},{p:[.01,.16],t:78,E:[-.5,.7,.8]},MAT),
 puClose:pushClose(.1),puDia:pushClose(.04),
 plank:fig([0,.3,0],2.5,['lw','ch'],{p:[.047,.22],t:80,h:10,F:[-.8,.09,.1],K:[0,1,0],fp:35,H:[.78,.05,.16],E:[-.2,-1,0]},{p:[.04,.275],t:87},MAT),
 copen:fig([0,.45,0],2.7,['th','lw'],{p:[0,.52],t:90,h:0,roll:90,ry:.52,F:[-.8,.52,.36],K:[0,-1,0],fp:0,G:[-.855,.52,.1],KG:[0,-1,0],H:[.78,.5,.4],E:[-.2,0,1],HR:[.1,.5,.24],ER:[0,1,.5]},{F:[-.85,.52,.12]},[BX([-1.1,.34,-.2],[-.7,.43,.2]),...LR(R([-1,0,.15],[-1,.34,.15],.05),R([-.78,0,.15],[-.78,.34,.15],.05))]),
 sideleg:fig([0,.35,0],2.6,['gl','th'],{p:[0,.24],t:90,h:0,roll:90,ry:.24,F:[-.855,.24,.1],K:[0,-1,0],fp:0,G:[-.855,.24,.1],KG:[0,-1,0],H:[.92,.24,.18],E:[.1,-1,0],HR:[.34,-.1,-.17],ER:[0,-1,1]},{G:[-.69,.24,.58]},MAT),
 superman:fig([0,.3,0],2.8,['lw','gl'],{p:[0,.13],t:90,h:0,F:[-.85,.1,.1],K:[0,-1,0],fp:60,H:[1.02,.08,.2],E:[0,0,1]},{t:74,h:-10,F:[-.8,.38,.1],H:[.98,.44,.2]},MAT),
 ballcurl:fig([.1,.4,0],2.6,['th','gl'],{p:[0,.3],t:-111,h:0,F:[.8,.48,.1],K:[0,1,0],fp:-70,H:[-.1,.05,.36],E:[0,0,1]},{p:[0,.36],t:-118,F:[.38,.48,.1]},[...MAT,DS(J_('aM',[0,-.26,0]),[0,0,1],.21)]),
 nordic:fig([0,.6,0],2.6,['th','gl'],{p:[0,.5],t:0,h:0,F:[-.42,.1,.1],K:[.5,-1,0],fp:70,H:[-.12,.26,.18,'c'],E:[0,-1,.6]},{p:[.36,.3],t:56,H:[.0,.36,.2,'c']},[...MAT,R([-.46,.2,-.25],[-.46,.2,.25],.09,'pad'),...LR(R([-.46,.03,.25],[-.46,.2,.25],.05))]),
 sissy:fig([.05,.85,0],2.8,['th'],{...UP,H:[-.22,.16,.1,'c'],E:[0,-1,.6]},{p:[.04,.6],t:-32,h:10,F:[.02,.15,.12],K:[1,.35,0],fp:50},MAT),
 bandwalk:fig([0,.85,0],2.8,['gl','th'],{...UP,p:[-.14,.8],t:26,h:-10,K:[1,.3,.2],F:[.02,.08,.14],G:[.02,.08,.14],KG:[1,.3,.2],H:[-.1,.28,.06,'c'],E:[0,-1,.8]},{G:[.02,.08,.46],KG:[1,.3,.5]},[BAND('aL','aR')]),
 lieraise:fig([.05,.5,0],2.7,['lw','th'],{p:[0,.12],t:-90,h:0,F:[.855,.12,.08],K:[.2,1,0],fp:-70,H:[.02,.05,.28],E:[0,0,1]},{F:[.08,.96,.08],K:[1,.2,0],fp:0},MAT),
 hangknee:fig([0,1.12,0],3.2,['lw','th'],{p:[0,1.05],t:0,h:0,H:[0,2.06,.26],E:[-.2,-.4,1],F:[-.04,.2,.09],K:[1,0,0],fp:30},{F:[.28,.78,.09],K:[1,.8,0]},bar(2.1)),
 benchdip:fig([.25,.55,0],2.6,['ua','ch'],{p:[.14,.5],t:-3,h:0,H:[-.02,.45,.22],E:[-1,0,.3],F:[.9,.08,.12],K:[0,1,0],fp:-50},{p:[.16,.22],t:2,E:[-1,.3,.3]},[BX([-.4,.3,-.4],[.02,.4,.4]),...LR(R([-.32,0,.3],[-.32,.3,.3],.05),R([-.06,0,.3],[-.06,.3,.3],.05))]),
 adip:{...SC.dip,props:[...SC.dip.props,R(J_('kL',[0,-.1,-.06]),J_('kR',[0,-.1,.06]),.1,'pad'),ST(-.75)]},
 apull:{...SC.pullup,b:{...SC.pullup.b,F:[-.35,.82,.09],K:[1,-.2,0]},props:[...SC.pullup.props,R(J_('kL',[0,-.1,-.06]),J_('kR',[0,-.1,.06]),.1,'pad'),ST(-.75)]},
 bpull:{...SC.pullup,props:[...SC.pullup.props,CB([0,2.1,.1],J_('aM')),CB([0,2.1,-.1],J_('aM'))]},
 invrow:fig([.15,.6,0],2.7,['ch','ua'],{p:[.137,.344],t:-72,h:0,H:[-.25,1.03,.26],E:[0,-.6,1],F:[.95,.08,.11],K:[0,1,0],fp:-70},{p:[.232,.546],t:-57,E:[-.2,-1,.8]},bar(1.06,-.25)),
 bandapart:fig(C0,2.9,['sd','ch'],{...UP,H:[.52,1.42,.14],E:[0,-.4,1]},{H:[.12,1.44,.68],E:[-.2,-.3,1]},[BAND('wL','wR')]),
 bandlat:fig(C0,2.9,['sd'],{...UP,H:[.06,.89,.25],E:[-.3,-.5,.6]},{H:[.08,1.43,.74]},LR(CB(J_('wR'),J_('aR')))),
 gbridge:fig([.05,.4,0],2.4,['gl','th'],{p:[0,.12],t:-90,h:0,F:[.42,.06,.14],K:[0,1,.1],fp:0,H:[.02,.05,.28],E:[0,0,1]},{p:[0,.39],t:-122},MAT),
 hipbw:{...SC.thrust,b:{...SC.thrust.b},props:SC.thrust.props.filter(o=>!JSON.stringify(o).includes('"pel"'))},
 donkey:fig([0,.5,0],2.5,['gl','th'],{p:[-.2,.5],t:80,h:-30,F:[-.62,.08,.1],K:[.3,-1,0],fp:70,G:[-.62,.08,.1],KG:[.3,-1,0],fpG:70,H:[.3,.06,.19],E:[-.6,0,.4]},{G:[-.62,.92,.1],KG:[-1,-.2,0],fpG:-40},MAT),
 calf1:fig([0,1,0],3,['sn','ft'],{...UP,F:[0,.08,.06],K:[1,0,.1],fp:0,G:[-.3,.42,.1],KG:[1,-.4,0],fpG:50},{p:[.03,1.02],F:[0,.16,.06],fp:40,G:[-.27,.5,.1],H:[.13,.97,.2]},MAT),
 seatcalf:fig([.15,.7,0],2.5,['sn','ft'],{...SEAT0,F:[.42,.09,.12],H:[.36,.62,.14],E:[-.3,-.5,.8]},{F:[.42,.19,.12],fp:38},[sSeat(),...sBase(-.4,.6),R(J_('kL',[-.02,.1,-.06]),J_('kR',[-.02,.1,.06]),.1,'pad')]),
 presscalf:{...SC.lpress,hl:['sn','ft'],a:{...SC.lpress.a,F:[.565,.915,.12],fp:-150},b:{...SC.lpress.b,F:[.605,.955,.12],fp:-105}},
 hack:fig([.1,.85,0],2.9,['th','gl'],{p:[-.06,.86],t:-24,h:10,F:[.25,.12,.15],K:[1,.4,.1],fp:-10,H:[-.02,.12,.26,'c'],E:[.3,-1,.5]},{p:[.1,.5]},[QD([J_('pel',[-.2,-.1,.2]),J_('pel',[-.2,-.1,-.2]),J_('sh',[-.2,.2,-.2]),J_('sh',[-.2,.2,.2])]),...LR(R([-.62,1.75,.32],[.3,.06,.32],.06),R([-.62,0,.32],[-.62,1.75,.32],.06)),QD([[.12,.02,.3],[.12,.02,-.3],[.5,.16,-.3],[.5,.16,.3]]),...LR(R(J_('sh',[-.12,.08,.36]),J_('sh',[-.12,.08,.48]),.26,'load'))]),
 mcrunch:fig([.1,.85,0],2.6,['lw'],{...SEAT0,t:-4,H:[.04,.16,.2,'c'],E:[0,-1,.5]},{t:42},[sSeat(),...sBase(-.45,.6),R([-.28,.05,0],[-.28,1.3,0],.09),R(J_('ch',[.08,0,-.2]),J_('ch',[.08,0,.2]),.1,'pad'),ST(-.7)]),
 bicycle:fig([.1,.4,0],2.6,['lw','th'],{p:[0,.12],t:-62,h:0,w:-24,F:[.36,.4,.1],K:[0,1,0],G:[.82,.26,.1],KG:[0,1,0],H:[.2,-.06,.12,'c'],E:[0,.5,1],fp:-40},{w:24,F:[.82,.26,.1],G:[.36,.4,.1]},MAT),
 mback:fig([.05,.85,0],2.6,['lw','gl'],{...SEAT0,t:38,h:-10,H:[-.18,.2,.1,'c'],E:[0,-1,.6]},{t:-16,h:0},[sSeat(),...sBase(-.5,.6),R(J_('sh',[-.17,-.06,-.22]),J_('sh',[-.17,-.06,.22]),.1,'pad'),...LR(R([-.3,.05,.3],[-.1,.5,.3],.05),R([-.1,.5,.3],J_('sh',[-.17,-.06,.3]),.04)),ST(-.75)]),
 trxrow:{...SC.trx,hl:['ch','ua'],b:{...SC.trx.b,H:[-.24,1.3,.2],E:[-.6,-1,.3]}},
});
/* ---------- v20: ten new devices, and corrections from photos of the real machines ---------- */
const smith=x=>[...LR(R([x,0,.64],[x,2.15,.64],.05),R([x-.45,.04,.64],[x+.45,.04,.64],.06)),R([x,2.15,-.64],[x,2.15,.64],.06)];
const SMBAR=j=>{const o=typeof j==='string'?[j,0,0]:j;return[R(J_(o[0],[o[1],o[2],-.8]),J_(o[0],[o[1],o[2],.8]),.03,'frame'),...LR(R(J_(o[0],[o[1],o[2],.7]),J_(o[0],[o[1],o[2],.76]),.3,'load'))]};
/* kettlebell hanging in line with the forearm (h.) or straight down */
const KB=w=>[R(w,J_(w.replace('w','h')),.05,'frame'),R(J_(w.replace('w','h')),J_(w.replace('w','h'),[0,-.001,0]),.19,'load')];
const KBD=w=>[R(w,J_(w,[0,-.07,0]),.06,'frame'),R(J_(w,[0,-.14,0]),J_(w,[0,-.141,0]),.19,'load')];
const COL=(x,z)=>[R([x,.05,z||0],[x,1.75,z||0],.08)];
Object.assign(SC,{
 mshould:fig([.05,.95,0],3,['sd','ua'],{...SEAT0,t:-4,H:[.1,1.1,.27],E:[.1,-1,.5]},{H:[.02,1.5,.2],E:[0,-.4,1]},[sSeat(),sBack(-.15,.45,-.2,1.35),...sBase(-.6,.55),...LR(R([-.4,1.25,.36],J_('wR'),.035),R([-.4,.05,.36],[-.4,1.25,.36],.07)),ST(-.75)]),
 smsquat:squat(CH(.32),[...smith(.01),...SMBAR(['sh',-.06,.02])],{E:[-.6,-1,.3]}),
 smpress:(()=>{const b=bench(-90),s=b.sh;return fig([-.05,.95,0],3.2,['ch','ua','sd'],{...b.base,H:[s[0]+.05,s[1]+.2,.32],E:[.1,-.6,1]},{H:[s[0]+.05,s[1]+.52,.3],E:[0,-.3,1]},[...b.props,...smith(s[0]+.05),...SMBAR('wM')])})(),
 smpressI:(()=>{const b=bench(-55),s=b.sh;return fig([-.05,.95,0],3.2,['ch','ua','sd'],{...b.base,H:[s[0]+.13,s[1]+.2,.32],E:[.1,-.7,1]},{H:[s[0]+.13,s[1]+.5,.3],E:[0,-.3,1]},[...b.props,...smith(s[0]+.13),...SMBAR('wM')])})(),
 smshould:fig([.05,1,0],3.3,['sd','ua'],{...SEAT0,t:-4,H:[.12,1.12,.32],E:[.1,-1,.5]},{H:[.12,1.48,.28],E:[0,-.4,1]},[sSeat(),sBack(-.15,.45,-.2,1.25),...sBase(-.4,.55),...smith(.12),...SMBAR('wM')]),
 smrow:fig([.05,1,0],3.2,['ch','ua'],{...UP,p:[-.22,.88],t:58,h:-25,H:[.14,.6,.24],E:[-1,.3,.5]},{H:[.14,.88,.24],E:[-1,.6,.5]},[...smith(.14),...SMBAR('wM')]),
 smlunge:split([-.45,.12,.1],CH(.32),[...smith(.01),...SMBAR(['sh',-.06,.02])]),
 smcalf:fig([0,1.05,0],3.2,['sn','ft'],{...UP,H:CH(.32),F:[0,.14,.12],K:[1,0,.1],p:[0,.995],fp:-12},{p:[.02,1.07],F:[0,.22,.12],fp:40},[BX([0,0,-.35],[.25,.09,.35]),...smith(.0),...SMBAR(['sh',-.06,.02])]),
 tbar:fig([-.05,.85,0],2.9,['ch','ua'],{...UP,p:[-.24,.88],t:60,h:-28,F:[0,.08,.22],H:[.22,.58,.07],E:[-1,.2,.4]},{H:[.14,.86,.1],E:[-1,.5,.5]},[R([-1.1,.05,0],J_('wM',[.26,.02,0]),.04),R('wL','wR',.035),R([-1.15,.04,-.15],[-1.15,.04,.15],.07),DS(J_('wM',[.2,0,0]),[1,.35,0],.19)]),
 mpreach:fig([.15,.85,0],2.7,['ua','fa'],{p:[0,.5],t:12,h:5,H:[.5,.68,.14],E:[.5,-1,.1],F:[.4,.1,.16],K:[1,.5,.15],fp:0},{H:[.36,1.1,.14]},[sSeat(),...sBase(-.35,.7),QD([[.12,.94,.23],[.12,.94,-.23],[.44,.64,-.23],[.44,.64,.23]]),R([.3,.05,0],[.3,.72,0],.08),R(J_('wL',[0,0,-.05]),J_('wR',[0,0,.05]),.035),...LR(R([.3,.76,.29],J_('wR',[0,0,.06]),.035),R([.3,.05,.29],[.3,.76,.29],.05)),ST(.8)]),
 mtri:fig([.15,.85,0],2.7,['ua','fa'],{...SEAT0,t:10,H:[.3,1.12,.14],E:[.6,-1,.1]},{H:[.56,.66,.14],E:[.4,-1,.1]},[sSeat(),...sBase(-.35,.7),sBack(-.16,.45,-.06,1.2),QD([[.14,.9,.22],[.14,.9,-.22],[.42,.72,-.22],[.42,.72,.22]]),R([.28,.05,0],[.28,.76,0],.08),R(J_('wL',[0,0,-.05]),J_('wR',[0,0,.05]),.035),...LR(R([.3,.82,.29],J_('wR',[0,0,.06]),.035),R([.3,.05,.29],[.3,.82,.29],.05)),ST(-.65)]),
 mpull:fig([.05,.95,0],3,['ch','ua'],{...SEAT0,t:-8,H:[.06,1.52,.15],E:[1,.3,.5]},{H:[.34,.7,.17],E:[.2,-.4,1]},[sSeat(),sBack(-.14,.45,-.26,1.4),...sBase(-.5,.6),R(J_('wL',[0,0,-.12]),J_('wR',[0,0,.12]),.035),...LR(R([-.07,1,.34],J_('wR',[0,0,.14]),.04),R([-.07,.05,.34],[-.07,1,.34],.07)),ST(-.75)]),
 lyingcurl:fig([-.1,.6,0],2.8,['th','sn'],{p:[0,.56],t:90,h:-15,H:[.6,.4,.2],E:[.2,-.5,1],F:[-.86,.6,.09],K:[0,-1,0],fp:60},{F:[-.5,.96,.09],fp:-20},[BX([-.38,.34,-.2],[.82,.44,.2]),...LR(R([-.3,.05,.16],[-.3,.34,.16],.06),R([.7,.05,.16],[.7,.34,.16],.06),R([-.5,.05,.26],[.8,.05,.26],.06)),R(J_('aL',[0,.08,-.08]),J_('aR',[0,.08,.08]),.08,'pad'),...LR(R([-.44,.5,.26],J_('aR',[0,.08,.14]),.04),R([-.44,.05,.26],[-.44,.5,.26],.06)),ST(1.1)]),
 /* standing calf machine: shoulder pads on levers from a column behind */
 calf:fig([-.1,1.05,0],3.1,['sn','ft'],{...UP,p:[0,.96],H:[.14,1.36,.2],E:[0,-1,.5],F:[0,.1,.12],K:[1,0,.1],fp:-18},{p:[.02,1.09],H:[.16,1.49,.2],F:[0,.235,.12],fp:45},[BX([0,0,-.3],[.3,.1,.3]),...LR(R(J_('sh',[-.1,.08,.17]),J_('sh',[.12,.08,.17]),.09,'pad'),R([-.6,1.3,.17],J_('sh',[-.1,.1,.17]),.045),R([-.6,.05,.17],[-.6,1.45,.17],.07),R([-.7,.05,.25],[.3,.05,.25],.06)),ST(-.85)]),
 chinup:{...SC.pullup,a:{...SC.pullup.a,H:[0,2.07,.17],E:[.4,-.4,.6]},b:{...SC.pullup.b,H:[0,2.07,.17],E:[.6,-1,.15]}},
 /* kettlebell */
 kbswing:fig([.1,.95,0],3.1,['gl','th'],{...UP,p:[-.27,.85],t:62,h:-28,F:[.02,.08,.2],K:[1,.3,.2],H:[-.05,.6,.04],E:[-.4,0,.6]},{p:[0,.93],t:-3,h:0,H:[.52,1.34,.05],E:[0,-.6,.8]},KB('wM')),
 kbsquat:squat([-.1,.2,.06,'c'],KBD('wM')),
 kbpress:fig([0,1.2,0],3.2,['sd','ua'],{...UP,H:[.05,.9,.25],E:[-.6,-.8,.4],HR:[.14,1.46,.24],ER:[.1,-1,.3]},{HR:[.02,1.97,.2],ER:[0,-.3,1]},[R('wR',J_('wR',[0,0,.07]),.05,'frame'),R(J_('wR',[-.02,-.04,.13]),J_('wR',[-.02,-.041,.13]),.19,'load')]),
 kbrow:{...SC.dbrow,a:{...SC.dbrow.a,HR:[.34,.54,.2]},props:[...SC.dbrow.props.slice(0,3),...KBD('wR')]},
 kbdead:{...SC.sumo,a:{...SC.sumo.a},b:{...SC.sumo.b,H:[.12,.44,.05]},props:KBD('wM')},
 /* PO photos: D4, plates on arms that hang from the top; D8, arms from high behind; fly arms from above; F2, facing the column */
 d4:fig([.1,.95,0],3.1,['ch','sd','ua'],{p:[0,.5],t:-12,h:6,H:[.14,.95,.34],E:[-.5,-.3,1],F:[.44,.1,.2],K:[1,.5,.2],fp:0},{H:[.42,1.02,.2]},[sSeat(),sBack(-.16,.48,-.36,1.35),R([0,.05,0],[0,.36,0],.07),...LR(R([-.45,.05,.62],[-.3,1.9,.62],.07),R([-.45,.05,.62],[.5,.05,.5],.06),R([-.3,1.9,.62],[.1,1.9,.5],.06),R([.1,1.9,.5],J_('wR',[.02,.1,.1]),.05),R(J_('wR',[.02,.1,.1]),J_('wR',[0,0,-.06]),.04),R(J_('wR',[.02,.46,.16]),J_('wR',[.02,.46,.27]),.34,'load')),R([-.3,1.9,-.62],[-.3,1.9,.62],.06),R([-.45,.05,-.62],[-.45,.05,.62],.06)]),
 d8:fig([0,.95,0],3.1,['ch','sd','ua'],{p:[-.1,.5],t:-25,h:12,H:[.0,1,.27],E:[-.4,-.8,1],F:[.34,.1,.16],K:[1,.5,.15],fp:0},{H:[.06,1.4,.14]},[sSeat(-.3,.1),sBack(-.2,.45,-.6,1.3),...sBase(-.8,.45),...LR(R([-.7,.05,.34],[-.62,1.6,.34],.07),R([-.62,1.6,.34],J_('wR',[0,.02,.08]),.05),R(J_('wR',[0,0,-.08]),J_('wR',[0,0,.09]),.04)),R([-.62,1.6,-.34],[-.62,1.6,.34],.07),ST(-.95)]),
 pec:fig([.1,1,0],3,['ch','sd'],{...SEAT0,H:[.1,1.02,.55],E:[-.1,0,1]},{H:[.4,1.02,.07]},[sSeat(),BX([-.26,.46,-.17],[-.15,1.15,.17]),...sBase(-.5,.6),R([-.3,.05,0],[-.3,1.8,0],.08),R([-.3,1.8,0],[.02,1.8,0],.08),...LR(R([.02,1.8,0],J_('wR',[0,.62,.02]),.05),R(J_('wR',[0,.62,.02]),J_('wR',[0,-.1,.02]),.05),R(J_('wR',[0,-.1,0]),J_('wR',[0,.1,0]),.06,'pad')),ST(-.8)]),
 rfly:fig([.15,1,0],3,['sd','ch'],{p:[0,.5],t:6,h:0,H:[.43,1.02,.1],E:[.2,0,1],F:[.3,.1,.15],K:[1,.6,.2],fp:0},{H:[-.02,1.02,.68]},[sSeat(),BX([.2,.62,-.15],[.28,1.06,.15]),...sBase(-.4,.6),R([.4,.05,0],[.4,1.8,0],.08),R([.4,1.8,0],[.05,1.8,0],.08),...LR(R([.05,1.8,0],J_('wR',[0,.62,.02]),.05),R(J_('wR',[0,.62,.02]),J_('wR',[0,-.1,.02]),.05),R(J_('wR',[0,-.09,0]),J_('wR',[0,.09,0]),.06,'pad')),ST(.8)]),
 latr:fig([.15,.95,0],2.8,['sd','ua'],{p:[0,.5],t:4,h:0,H:[.28,.8,.24],E:[-.5,-1,.5],F:[.3,.1,.2],K:[1,.5,.2],fp:0},{H:[.27,1.04,.46],E:[-.2,.1,1]},[sSeat(),...sBase(-.35,.6),R([.5,.05,0],[.42,1.25,0],.09),...LR(R([.42,1.25,.1],J_('eR',[.1,.07,0]),.045),R(J_('eR',[-.05,.08,0]),J_('eR',[.17,.08,0]),.085,'pad'),R(J_('wR',[0,-.05,0]),J_('wR',[0,.05,0]),.035)),R([.42,1.25,-.1],[.42,1.25,.1],.06),ST(.85)]),
 ethrust:{...SC.thrust,props:[...SC.thrust.props.filter(o=>!JSON.stringify(o).includes('"pel"')),R(J_('pel',[0,.13,-.24]),J_('pel',[0,.13,.24]),.1,'pad'),...LR(R([.45,.32,.36],J_('pel',[0,.13,.26]),.045),R([.45,.04,.36],[.45,.32,.36],.06),R([-.9,.04,.36],[.5,.04,.36],.06)),ST(-1.2)]},
 szpreachO:{...SC.szpreach,hl:['fa','ua']},
});
/* corrections of single poses */
const fix=(k,a,b,o)=>{const s=SC[k];SC[k]={...s,a:{...s.a,...a},b:{...s.b,...a,...b},...o}};
fix('pushup',{},{p:[.069,.165],t:84,h:6,E:[-.5,.6,.8]});
fix('crunch',{},{t:-58,h:22,w:22});
fix('donkey',{F:[-.62,.13,.1],G:[-.62,.13,.1]},{G:[-.62,.92,.1]});
for(const k of['kncable','onepull'])fix(k,{G:[-.42,.13,.11],p:[0,.55]},k==='kncable'?{}:{});
fix('cabcrunch',{F:[-.5,.13,.1],p:[-.1,.53]},{p:[-.16,.51]});
fix('nordic',{F:[-.42,.14,.1],p:[0,.53]},{p:[.36,.33]});
fix('superman',{p:[0,.17],F:[-.85,.13,.1]},{F:[-.8,.4,.1]});
for(const k of['addu','abdu'])fix(k,{},{},{v:-58,s:2.4});
for(const k of['b4'])SC[k]={...SC[k],props:SC[k].props.map(o=>o.t==='box'&&o.b[1]>1.2?{...o,b:[o.b[0],1.08,o.b[2]]}:o)};
/* which way the hand holds: u = thumbs outside (underhand), o = thumbs inside (overhand) */
for(const[k,g]of Object.entries({szcurl:'u',szrcurl:'o',ccurl:'u',crcurl:'o',dbcurl:'u',dbrcurl:'o',szpreach:'u',szpreachO:'o',pullup:'o',chinup:'u',bpull:'o',apull:'o'}))SC[k]={...SC[k],grip:g};
/* which figure an exercise shows */
for(const[sc,ids]of Object.entries({dbpress:'dumbbell-bench-press',dbpressI:'incline-dumbbell-press',dbpressD:'decline-dumbbell-press',dbfly:'dumbbell-fly',dbflyI:'incline-dumbbell-fly',dbflyD:'decline-dumbbell-fly',dbshould:'dumbbell-shoulder-press',dblat:'dumbbell-lateral-raise',dbfront:'dumbbell-front-raise',dbrear:'dumbbell-rear-delt-raise',dbrow:'one-arm-dumbbell-row',dbshrug:'dumbbell-shrug',dbuprow:'dumbbell-upright-row',dbcurl:'dumbbell-curl',dbrcurl:'dumbbell-reverse-curl',dbhammer:'hammer-curl',dbconc:'concentration-curl',dboh:'overhead-dumbbell-extension',dbkick:'dumbbell-kickback',goblet:'goblet-squat',dblunge:'walking-lunges',bulg:'bulgarian-split-squat',stepup:'step-ups',dbrdl:'dumbbell-rdl',dbleg:'dumbbell-leg-curl',sumo:'sumo-squat',
 bbpress:'barbell-bench-press',bbpressI:'incline-barbell-press',bbpressD:'decline-barbell-press',bbclose:'close-grip-bench-press',bbshould:'barbell-overhead-press',bbuprow:'barbell-upright-row',bbshrug:'barbell-shrug',bbrow:'barbell-row',dead:'deadlift',bbrdl:'romanian-deadlift',bbsquat:'barbell-squat',fsquat:'front-squat',bblunge:'barbell-lunges',gmorning:'good-morning',bbcalf:'barbell-calf-raise',
 szcurl:'sz-underhand-curl',szrcurl:'ezc',szpreach:'sz-preacher-curl',szpreachO:'sz-preacher-reverse',szskull:'sz-skullcrusher',szoh:'sz-overhead-extension',szuprow:'sz-upright-row',
 kncable:'kneeling-cable-row',strarm:'straight-arm-pulldown',onepull:'one-arm-pulldown',rope:'rope-pushdown',facepull:'cable-face-pull',cabcrunch:'cable-crunch',ccurl:'cbic',crcurl:'cable-reverse-curl',chammer:'cable-hammer-curl',clat:'cable-lateral-raise',cfront:'cable-front-raise',coh:'cable-overhead-extension',onerow:'one-arm-cable-row',ckick:'cable-kickback',cpull:'cable-pull-through',cabd:'cable-abduction',cadd:'cable-adduction',cuprow:'neck',cfly:'cable-fly',cflyU:'cable-fly-up',cflyD:'cable-fly-down',cchest:'cable-chest-press',crear:'cable-rear-delt-fly',cdual:'dual-cable-curl',
 puInc:'incline-push-ups',puDec:'decline-push-ups',puKnee:'knee-push-ups',puClose:'close-grip-push-ups',puDia:'diamond-push-ups',plank:'plank',copen:'copenhagen-plank',sideleg:'side-lying-leg-raise',superman:'superman-hold',ballcurl:'stability-ball-leg-curl',nordic:'nordic-curl',sissy:'sissy-squat',bandwalk:'band-lateral-walk',lieraise:'lying-leg-raise',hangknee:'hanging-knee-raise',benchdip:'bench-dips',adip:'assisted-dip-machine',apull:'assisted-pull-up-machine',bpull:'band-assisted-pull-up',invrow:'inverted-row',bandapart:'band-pull-apart',bandlat:'band-lateral-raise',gbridge:'glute-bridge',hipbw:'hip-thrust',donkey:'bodyweight-donkey-kick',calf1:'single-leg-calf-raise',seatcalf:'seated-calf-raise',presscalf:'leg-press-calf-raise',hack:'hack-squat-machine',mcrunch:'machine-crunch',bicycle:'bicycle-crunch',mback:'back-extension-machine',trxrow:'trx-row',
 mshould:'machine-shoulder-press',smsquat:'smith-squat',smpress:'smith-bench-press',smpressI:'smith-incline-press',smshould:'smith-shoulder-press',smrow:'smith-row',smlunge:'smith-lunges',smcalf:'smith-calf-raise',tbar:'t-bar-row',mpreach:'machine-preacher-curl',mtri:'machine-triceps-extension',mpull:'machine-pullover',lyingcurl:'lying-leg-curl',chinup:'chin-up',kbswing:'kettlebell-swing',kbsquat:'kettlebell-squat',kbpress:'kettlebell-press',kbrow:'kettlebell-row',kbdead:'kettlebell-deadlift',d4:'d4',d8:'d8',ethrust:'thrust'}))for(const id of ids.split(' '))EX[id].scene=sc;
/* ---------- v30: stretches. Start pose a, the stretch itself b; held positions, so the move is small. ---------- */
const POST=(x,z)=>[R([x,0,z],[x,2.1,z],.05)],WALL=x=>[QD([[x,0,-.7],[x,0,.7],[x,2,.7],[x,2,-.7]],'frame')];
const STAND={...UP,H:[.08,.86,.24],E:[-.3,-1,.3]};
const SUP={p:[0,.12],t:-90,h:0,F:[.42,.06,.14],K:[0,1,.1],fp:0,H:[.02,.05,.28],E:[0,0,1]};
const SIT={p:[0,.14],t:5,h:0,F:[.75,.06,.12],K:[0,1,0],fp:-10,H:[-.2,.1,.26],E:[-1,0,.4]};
Object.assign(SC,{
 sChest:fig([.1,1.15,0],2.8,['ch'],{...STAND,w:0,HR:[.02,1.71,.49],ER:[0,-1,1]},{p:[.15,.94],t:4,w:-16,HR:[.02,1.71,.49]},POST(-.03,.55),140),
 sShould:fig(C0,2.8,['sd','ch'],{...STAND,H:[-.18,.9,.07],E:[1,0,.2]},{t:4,h:-6,H:[-.26,1.0,.07]},[],8),
 sRear:fig([.1,1.2,0],2.4,['sd'],{...STAND,HR:[.3,1.38,-.04],ER:[1,0,.2],H:[.26,1.34,-.05],E:[-.2,-1,-.6]},{HR:[.2,1.38,-.3],H:[.24,1.36,-.1]},[],-20),
 sTri:fig([.05,1.3,0],2.4,['ua'],{...STAND,HR:[-.04,1.7,.1],ER:[0,1,.3],H:[.02,1.76,-.1],E:[0,-.3,-1]},{HR:[-.14,1.56,.03],H:[.02,1.8,-.14]},[],-20),
 sBack:fig([.25,.9,0],2.8,['ch'],{p:[-.1,.9],t:48,h:-20,F:[.16,.08,.12],K:[1,.4,.1],fp:0,H:[.72,.98,.12],E:[0,-1,.3]},{p:[-.3,.8],t:72,h:-35},POST(.75,0)),
 sTraps:fig([0,1.3,0],2.3,['sd'],{...STAND,hs:0,HR:[.04,.92,.24],H:[.06,1.7,.0],E:[0,.6,1]},{hs:-30,HR:[.04,.88,.25],H:[.02,1.66,.02]},[],-85),
 sBi:fig([0,1.15,0],2.8,['ua'],{...STAND,w:0,HR:[-.34,1.42,.63],ER:[0,-1,0]},{w:-22,HR:[-.34,1.42,.63]},[QD([[-1,0,.64],[.8,0,.64],[.8,2,.64],[-1,2,.64]],'frame')],-100),
 sLow:fig([-.1,.35,0],2.6,['lw'],SUP,{F:[-.02,.52,.1],K:[-1,1,0],H:[-.22,.52,.12],E:[0,-1,1]},MAT,-8),
 sGlute:fig([-.05,.35,0],2.6,['gl'],{...SUP,K:[0,1,0],G:[.22,.52,-.04],KG:[0,1,1],H:[-.04,.32,.1],E:[0,-1,1]},{F:[.14,.56,.14],K:[-1,1,0],G:[.0,.6,-.04],H:[-.06,.44,.12]},MAT,-14),
 sQuad:fig(C0,2.8,['th'],{...STAND,F:[.02,.08,.1],G:[-.2,.84,.1],KG:[0,-1,0],fpG:-80,HR:[-.2,.88,.16],ER:[-1,.2,.3],H:[.12,1.02,.34]},{p:[.05,.94],G:[-.26,.95,.1],HR:[-.26,.99,.16]},[]),
 sHam:fig([.2,1,0],2.9,['th'],{...STAND,F:[.0,.08,.12],G:[.72,.46,.1],KG:[0,1,0],fpG:-60,H:[.22,.95,.15]},{t:36,h:-15,H:[.36,.78,.15]},[BX([.5,0,-.05],[.86,.42,.25])],-18),
 sAdd:fig([.15,.35,0],2.3,['th'],{...SIT,t:12,F:[.42,.08,.03],K:[0,.6,1],fp:0,H:[.37,.13,.08],E:[-.5,-.5,.6]},{t:22,h:-12,K:[0,.05,1],H:[.42,.12,.08]},MAT),
 sAbd:fig([.2,.4,0],2.3,['gl'],{...SIT,w:0,F:[.75,.06,.1],G:[.34,.08,-.16],KG:[0,1,.2],HR:[-.22,.16,.24],ER:[-1,0,.3],H:[.28,.44,-.04],E:[0,-1,-.4]},{w:28,H:[.3,.46,-.06]},MAT,-62),
 sCalf:fig([.15,1,0],2.9,['sn'],{...UP,p:[.06,.86],F:[.2,.08,.12],K:[1,.3,.1],G:[-.3,.08,.12],H:[.55,1.3,.2],E:[0,-1,.5]},{p:[.12,.8],t:14,K:[1,.6,.1]},WALL(.6),-8),
 sAbs:fig([.1,.35,0],2.6,['lw'],{p:[0,.12],t:84,h:0,F:[-.84,.12,.1],K:[0,-1,0],fp:50,H:[.42,.05,.2],E:[-1,1,.3]},{t:38,h:-18,H:[.3,.05,.2],E:[-1,0,.2]},MAT),
});

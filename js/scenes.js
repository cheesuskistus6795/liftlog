"use strict";
/* 3D movement animations, carried over unchanged from the prototype. */
// A small 3D mannequin. Each pose gives the pelvis position, torso lean and hand/foot targets; the arms and legs
// are solved with 2-bone IK, then an orbiting camera draws the figure together with the machine around it.
// Pose keys: p pelvis [x,y] · t torso lean in degrees (0 upright, + forward) · h head tilt · hs head tilt to the side (+ right) · w torso twist
//   H hand target [x,y,half-width] (a 4th item 'c' measures from the chest) · E elbow direction
//   F/G left/right foot target [x,y,half-width] · K/KG knee direction · fp toes-down angle
// World axes: x = the way the person faces, y = up, z = sideways (+z is the person's right).
const D2R=Math.PI/180,AR1=.30,AR2=.27,TH=.44,SK=.43,TO=.5,SW=.19,HW=.10,FT=.14;
const vadd=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],vsub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],vmul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],vdot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],vlen=a=>Math.hypot(a[0],a[1],a[2]),vcross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],vnorm=a=>{const l=vlen(a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
function ik(r,t,l1,l2,pole){
  const d=vsub(t,r),L=vlen(d),Lc=Math.min(Math.max(L,Math.abs(l1-l2)+.001),l1+l2-.0005),dir=L>1e-6?vmul(d,1/L):[1,0,0];
  const a=(l1*l1-l2*l2+Lc*Lc)/(2*Lc),h=Math.sqrt(Math.max(0,l1*l1-a*a));
  let pv=vsub(pole,vmul(dir,vdot(pole,dir)));
  if(vlen(pv)<1e-3)pv=vsub([0,1,0],vmul(dir,dir[1]));
  if(vlen(pv)<1e-3)pv=[0,0,1];
  pv=vnorm(pv);const end=vadd(r,vmul(dir,Lc));
  return[vadd(vadd(r,vmul(dir,a)),vmul(pv,h)),end,vlen(vsub(t,end))]}
const lerp=(a,b,k)=>typeof a==='number'?a+(b-a)*k:Array.isArray(a)?a.map((v,i)=>typeof v==='string'?v:lerp(v,b[i],k)):a;
/* a number that only the end pose has (a head tilt, a twist) starts from 0, so it moves too */
const mix=(A,B,k)=>{const o={};for(const key in A)o[key]=lerp(A[key],B[key]===undefined?A[key]:B[key],k);
  for(const key in B)if(!(key in A)&&typeof B[key]==='number')o[key]=lerp(0,B[key],k);return o};
function rig(P){
  const tr=P.t*D2R,su=Math.sin(tr),cu=Math.cos(tr),u=[su,cu,0],n=[cu,-su,0],pel=[P.p[0],P.p[1],0],sh=vadd(pel,vmul(u,TO));
  const tw=(P.w||0)*D2R,e=[u[1]*Math.sin(tw),-u[0]*Math.sin(tw),Math.cos(tw)],hr=(P.t+(P.h||0))*D2R;
  const J={pel,sh,u,n,err:0};
  J.head=vadd(sh,[Math.sin(hr)*.25,Math.cos(hr)*.25,0]);J.neck=vadd(sh,[Math.sin(hr)*.07,Math.cos(hr)*.07,0]);
  J.nose=vadd(J.head,[Math.cos(hr)*.115,-Math.sin(hr)*.115,0]);
  if(P.hs){const a=P.hs*D2R,c=Math.cos(a),s=Math.sin(a),side=v=>{const d=vsub(v,sh);return vadd(sh,[d[0],d[1]*c-d[2]*s,d[1]*s+d[2]*c])};for(const k of['head','neck','nose'])J[k]=side(J[k])}
  J.ch=vadd(vadd(sh,vmul(n,.17)),vmul(u,-.1));
  for(const[s,N]of[[1,'R'],[-1,'L']]){
    J['s'+N]=vadd(sh,vmul(e,SW*s));J['i'+N]=[pel[0],pel[1],HW*s];
    const H=s>0&&P.HR?P.HR:P.H,Eh=s>0&&P.ER?P.ER:P.E,tg=H[3]==='c'?vadd(vadd(vadd(sh,vmul(u,H[0])),vmul(n,H[1])),[0,0,H[2]*s]):[H[0],H[1],H[2]*s];
    const a=ik(J['s'+N],tg,AR1,AR2,[Eh[0],Eh[1],Eh[2]*s]);J['e'+N]=a[0];J['w'+N]=a[1];J.err=Math.max(J.err,a[2]);
    const F=(s>0&&P.G)?P.G:P.F,Kp=(s>0&&P.KG)?P.KG:P.K,fp=((s>0&&P.fpG!==undefined)?P.fpG:(P.fp||0))*D2R;
    const l=ik(J['i'+N],[F[0],F[1],F[2]*s],TH,SK,[Kp[0],Kp[1],Kp[2]*s]);J['k'+N]=l[0];J['a'+N]=l[1];J.err=Math.max(J.err,l[2]);
    J['t'+N]=vadd(l[1],[Math.cos(fp)*FT,-Math.sin(fp)*FT,0]);
  }
  if(P.roll){const r=P.roll*D2R,c=Math.cos(r),s=Math.sin(r),o=P.ry||0,turn=(v,y0)=>[v[0],y0+(v[1]-y0)*c+v[2]*s,-(v[1]-y0)*s+v[2]*c];for(const k in J)if(Array.isArray(J[k]))J[k]=turn(J[k],k==='u'||k==='n'?0:o)}
  for(const N of['R','L'])J['h'+N]=vadd(J['w'+N],vmul(vnorm(vsub(J['w'+N],J['e'+N])),.16));
  J.hM=vmul(vadd(J.hR,J.hL),.5);J.wM=vmul(vadd(J.wR,J.wL),.5);J.aM=vmul(vadd(J.aR,J.aL),.5);
  return J}

/* props: R rod · BX box · QD flat panel · CB cable · PU pulley · ST weight stack · DS disc (plate/wheel) */
const R=(a,b,w,col)=>({t:'rod',a,b,w:w||.04,col:col||'frame'}),BX=(a,b,col)=>({t:'box',a,b,col:col||'pad'}),QD=(p,col)=>({t:'quad',p,col:col||'pad'}),CB=(...p)=>({t:'cable',p}),PU=(p,r)=>({t:'pulley',p,r:r||.05}),ST=(x,z)=>({t:'stack',x,z:z||0}),DS=(c,n,r)=>({t:'disc',c,n,r}),J_=(j,o)=>({j,o:o||[0,0,0]});
const mzp=s=>Array.isArray(s)?[s[0],s[1],-s[2]]:typeof s==='string'?s:{j:s.j.replace(/[RL]$/,m=>m==='R'?'L':'R'),o:s.o&&[s.o[0],s.o[1],-s.o[2]]};
const mz=o=>{const r={...o};for(const k of['a','b','c'])if(o[k]!==undefined&&typeof o[k]!=='number')r[k]=mzp(o[k]);if(o.p)r.p=o.p.map(mzp);return r};
const LR=(...a)=>a.flatMap(o=>[o,mz(o)]);
const mk=(c,s,v,hl,a,b,props)=>({c,s,v,hl,a,b:{...a,...b},props});
const SEATF={F:[.42,.1,.15],K:[1,.5,.15],fp:0};
const sSeat=(x0,x1)=>BX([x0===undefined?-.2:x0,.36,-.21],[x1===undefined?.2:x1,.44,.21]);
const sBack=(bx,by,tx,ty)=>QD([[bx,by,.21],[bx,by,-.21],[tx,ty,-.21],[tx,ty,.21]]);
const sBase=(x0,x1)=>LR(R([x0,.05,.32],[x1,.05,.32],.06));
const TRI={p:[0,.94],t:8,h:0,H:[.3,1.15,.12],E:[-1,0,.4],F:[.02,.08,.12],K:[1,.2,.1],fp:0};
const triFrame=()=>[...LR(R([.62,0,.26],[.62,2.3,.26],.07)),R([.62,2.3,-.26],[.62,2.3,.26],.07),R([.35,2.3,0],[.62,2.3,0],.05),PU([.35,2.25,0],.06),PU([.9,2.3,0],.06),ST(.9)];
const CURL={p:[0,.94],t:0,h:0,H:[.1,.88,.12],E:[-.6,-1,.2],F:[.02,.08,.12],K:[1,.2,.1],fp:0};
const HIPS={p:[0,.5],t:0,h:0,H:[.1,.62,.3],E:[0,-1,.5],fp:0};

const SC={
 pushup:mk([.1,.42,0],2.6,-28,['ch','sd','ua'],
  {p:[.012,.392],t:69,h:18,H:[.48,.04,.21],E:[-1,.1,.6],F:[-.8,.09,.11],K:[0,1,0],fp:35},
  {p:[.069,.126],t:87,E:[-.5,.7,.8]},
  [BX([-1,0,-.4],[.85,.03,.4])]),
 bench:mk([0,.78,0],2.7,-28,['ch','ua','sd'],
  {p:[0,.54],t:-90,h:0,H:[-.5,.78,.28],E:[0,-1,1],F:[.42,.09,.3],K:[1,.6,.3],fp:0},
  {H:[-.5,1.06,.28],E:[0,-.3,1]},
  [BX([-.95,.34,-.17],[.15,.44,.17]),...LR(R([-.85,0,.14],[-.85,.34,.14],.05),R([.05,0,.14],[.05,.34,.14],.05),R([-.5,0,.64],[-.5,1.15,.64],.05)),
   R(J_('wL',[0,0,-.2]),J_('wR',[0,0,.2]),.03,'load'),...LR(R(J_('wR',[0,0,.22]),J_('wR',[0,0,.27]),.32,'load'))]),
 cpress:mk([.2,.8,0],2.9,-28,['ch','sd','ua'],
  {p:[0,.5],t:-3,h:0,H:[.2,.99,.22],E:[-.4,-.3,1],...SEATF},{H:[.47,.99,.13]},
  [sSeat(),sBack(-.15,.45,-.23,1.4),...sBase(-.5,.55),...LR(R([-.3,1.02,.34],J_('wR'),.035),R([-.3,.05,.34],[-.3,1.02,.34],.07)),ST(-.72)]),
 ipress:mk([.1,.85,0],2.9,-28,['ch','sd','ua'],
  {p:[-.1,.5],t:-12,h:0,H:[.05,.95,.22],E:[-.5,-.8,1],...SEATF},{H:[.16,1.38,.16]},
  [sSeat(-.3,.1),sBack(-.22,.45,-.4,1.33),...sBase(-.6,.55),...LR(R([-.32,1.12,.36],J_('wR'),.035),R([-.32,.05,.36],[-.32,1.12,.36],.07)),ST(-.8)]),
 tri:mk([.4,1.15,0],3.2,-28,['ua','fa'],TRI,{H:[.12,.88,.11]},
  [...triFrame(),CB(J_('wR'),[.35,2.25,0],[.9,2.3,0],J_('st')),CB(J_('wL'),[.35,2.25,0]),...LR(R(J_('wR',[0,-.05,0]),J_('wR',[0,.05,0]),.035))]),
 trib:mk([.4,1.15,0],3.2,-28,['ua','fa'],TRI,{H:[.12,.88,.11]},
  [...triFrame(),CB(J_('wM'),[.35,2.25,0],[.9,2.3,0],J_('st')),R(J_('wL',[0,0,-.07]),J_('wR',[0,0,.07]),.03)]),
 latr:mk([0,.9,0],2.6,-28,['sd','ua'],
  {p:[0,.5],t:0,h:0,H:[.05,.56,.27],E:[-.5,-.5,.3],...SEATF},{H:[.05,1.02,.75]},
  [sSeat(),BX([-.26,.46,-.21],[-.15,1.5,.21]),...sBase(-.5,.5),...LR(R([-.1,.05,.4],[-.1,1,.4],.07),R([-.1,1,.4],J_('wR'),.035)),ST(-.7)]),
 pec:mk([.15,.9,0],2.7,-28,['ch','sd'],
  {p:[0,.5],t:0,h:0,H:[.1,1.02,.55],E:[-.1,0,1],...SEATF},{H:[.38,1.02,.07]},
  [sSeat(),BX([-.26,.46,-.21],[-.15,1.5,.21]),...sBase(-.5,.6),...LR(R([.56,.05,.42],[.56,1.02,.42],.07),R([.56,1.02,.42],J_('wR'),.04),R(J_('wR',[0,-.13,0]),J_('wR',[0,.13,0]),.07,'pad')),ST(-.7)]),
 pullup:mk([0,1.12,0],3.1,-28,['ch','ua','sd'],
  {p:[0,1.05],t:0,h:0,H:[0,2.07,.38],E:[-.2,-.4,1],F:[-.35,.45,.09],K:[1,-.2,0],fp:0},
  {p:[.07,1.405],t:-8,h:-10,H:[0,2.07,.38],E:[-.5,-1,.6],F:[-.3,.8,.09],K:[1,0,0]},
  [R([0,2.1,-.5],[0,2.1,.5],.035),...LR(R([0,0,.62],[0,2.1,.62],.06),R([0,2.1,.5],[0,2.1,.62],.04),R([-.4,.04,.62],[.4,.04,.62],.06))]),
 latpd:mk([.05,1.33,0],3.4,-28,['ch','ua','sd'],
  {p:[0,.5],t:-5,h:0,H:[.05,1.52,.36],E:[0,-1,.5],F:[.42,.09,.17],K:[1,.5,.1],fp:0},
  {t:-18,H:[.18,1.12,.34],E:[-.4,-1,.6]},
  [sSeat(),BX([.2,.6,-.2],[.36,.68,.2]),...sBase(-.5,.6),...LR(R([-.85,.05,.32],[-.85,2.6,.32],.07)),R([-.85,2.6,-.32],[-.85,2.6,.32],.07),R([-.85,2.6,0],[.1,2.6,0],.06),
   PU([.1,2.54,0],.07),PU([-.85,2.54,0],.07),ST(-.85),R(J_('wL',[0,0,-.1]),J_('wR',[0,0,.1]),.035),CB(J_('wM'),[.1,2.54,0],[-.85,2.54,0],J_('st'))]),
 crow:mk([.62,.7,0],2.9,-28,['ch','ua','sd'],
  {p:[0,.38],t:22,h:-12,H:[.6,.62,.07],E:[-.3,-.3,1],F:[.8,.36,.14],K:[0,1,.15],fp:-80},
  {t:-8,h:0,H:[.1,.62,.12],E:[-1,.2,.5]},
  [BX([-.22,.28,-.2],[.2,.35,.2]),BX([-.25,.05,-.12],[.9,.13,.12]),QD([[.88,.12,.3],[.88,.12,-.3],[.88,.62,-.3],[.88,.62,.3]]),
   R(J_('wL'),J_('wR'),.04),PU([1.05,.45,0],.06),ST(1.5),CB(J_('wM'),[1.05,.45,0],J_('st')),...LR(R([1.5,.05,.2],[1.5,.7,.2],.06))]),
 backext:mk([.1,.7,0],2.6,-28,['lw','gl'],
  {p:[0,.88],t:160,h:-60,H:[-.12,.13,.13,'c'],E:[0,-1,.5],F:[-.85,.9,.11],K:[0,1,.1],fp:0},
  {t:92,h:-40},
  [BX([-.6,.7,-.2],[.08,.8,.2]),...LR(R([0,0,.2],[0,.7,.2],.06),R([-.8,0,.2],[-.8,.7,.2],.06),R([-.8,.05,.2],[0,.05,.2],.06)),
   R([-.85,1,-.16],[-.85,1,.16],.08,'pad'),R([-.85,.8,-.16],[-.85,.8,.16],.08,'pad'),{...DS('ch','n',.16),top:1}]),
 rfly:mk([.15,.9,0],2.6,-28,['sd','ch'],
  {p:[0,.5],t:6,h:0,H:[.43,1.02,.1],E:[.2,0,1],F:[.3,.1,.15],K:[1,.6,.2],fp:0},{H:[-.02,1.02,.68]},
  [sSeat(),BX([.2,.76,-.18],[.3,1.32,.18]),...sBase(-.4,.55),...LR(R([.36,.05,.14],[.36,1.02,.14],.07),R([.36,1.02,.14],J_('wR'),.04),R(J_('wR',[0,-.12,0]),J_('wR',[0,.12,0]),.07,'pad')),ST(-.7)]),
 curl:mk([.1,1.05,0],3,-28,['ua','fa'],CURL,{H:[.26,1.36,.11]},
  [R(J_('wL',[0,0,-.1]),J_('wR',[0,0,.1]),.03,'load'),...LR(R(J_('wR',[0,0,.13]),J_('wR',[0,0,.17]),.2,'load'))]),
 ccurl:mk([.35,1.05,0],3.1,-28,['ua','fa'],CURL,{H:[.26,1.36,.11]},
  [R(J_('wL',[0,0,-.08]),J_('wR',[0,0,.08]),.03),PU([.6,.14,0],.06),R([.6,0,0],[.6,.14,0],.05),ST(1),CB(J_('wM'),[.6,.14,0],J_('st'))]),
 mcurl:mk([.1,.85,0],2.7,-28,['ua','fa'],
  {p:[0,.5],t:5,h:0,H:[.38,.6,.12],E:[.5,-1,.3],...SEATF},{H:[.26,1,.12]},
  [sSeat(),BX([-.26,.46,-.21],[-.15,1.5,.21]),...sBase(-.5,.5),QD([[.06,.93,.21],[.06,.93,-.21],[.3,.68,-.21],[.3,.68,.21]]),R([.28,.05,0],[.28,.68,0],.1),R(J_('wL'),J_('wR'),.035),...LR(R([.3,.7,.27],J_('wR'),.03)),ST(-.7)]),
 b4:mk([.2,.85,0],2.7,-28,['ch','sd','ua'],
  {p:[0,.5],t:8,h:0,H:[.52,.95,.14],E:[-.5,-.5,1],F:[.4,.1,.15],K:[1,.5,.15],fp:0},{H:[.14,.92,.3],E:[-1,0,.5]},
  [sSeat(),BX([.22,.7,-.2],[.32,1.28,.2]),...sBase(-.4,.6),...LR(R(J_('wR'),[.64,.95,.32],.04),R([.64,.05,.32],[.64,.95,.32],.07),R(J_('wR',[0,-.09,0]),J_('wR',[0,.09,0]),.04)),ST(-.65)]),
 neck:mk([.45,1.05,0],3.1,-28,['sd','ua'],
  {p:[0,.94],t:0,h:0,H:[.2,.92,.1],E:[-.2,-.5,1],F:[.02,.08,.12],K:[1,.2,.1],fp:0},{H:[.18,1.4,.17],E:[0,.5,1]},
  [R(J_('wL',[0,0,-.12]),J_('wR',[0,0,.12]),.03),PU([.6,.14,0],.06),R([.6,0,0],[.6,.14,0],.05),ST(1),CB(J_('wM'),[.6,.14,0],J_('st'))]),
 trx:mk([.1,1.1,0],3.1,-28,['sd','ch'],
  {p:[-.536,.766],t:-38,h:20,H:[-.43,1.52,.17],E:[0,-.3,1],F:[0,.08,.12],K:[1,.2,.1],fp:0},
  {p:[-.269,.907],t:-18,H:[-.3,1.5,.44],E:[-.3,.3,1]},
  [R([.5,2.3,-.14],[.5,2.3,.14],.05),R([.62,0,0],[.62,2.3,0],.08),R([.2,0,0],[1,0,0],.06),R([.5,2.3,0],[.62,2.3,0],.05),...LR(CB([.5,2.3,.1],J_('wR')),R(J_('wR',[0,-.07,0]),J_('wR',[0,.07,0]),.035))]),
 lpress:mk([.35,.75,0],2.8,-28,['th','gl'],
  {p:[0,.35],t:-52,h:35,H:[-.1,.5,.3],E:[.3,-1,.5],F:[.375,.725,.12],K:[.3,1,.3],fp:-135},{F:[.587,.937,.12]},
  [BX([-.12,.18,-.21],[.18,.26,.21]),QD([[-.06,.28,.21],[-.06,.28,-.21],[-.61,.71,-.21],[-.61,.71,.21]]),
   ...LR(R([.1,.2,.4],[1.16,1.26,.4],.05),R([-.7,.05,.4],[1.2,.05,.4],.06),R([.1,.05,.4],[.1,.2,.4],.06),R([-.4,.05,.4],[-.4,.3,.4],.06)),
   QD([J_('aM',[-.113,.283,.3]),J_('aM',[-.113,.283,-.3]),J_('aM',[.283,-.113,-.3]),J_('aM',[.283,-.113,.3])]),
   ...LR(R(J_('aM',[.12,.12,.3]),J_('aM',[.12,.12,.5]),.22,'load'))]),
 lcurl:mk([.35,.75,0],2.7,-28,['th','sn'],
  {p:[0,.56],t:-15,h:0,H:[.05,.62,.3],E:[0,-1,.5],F:[.86,.52,.1],K:[1,1,.1],fp:0},{F:[.3,.12,.1]},
  [BX([-.2,.4,-.21],[.2,.48,.21]),sBack(-.13,.5,-.376,1.42),BX([.2,.64,-.2],[.34,.72,.2]),...sBase(-.5,.6),
   R(J_('aL',[0,.08,-.06]),J_('aR',[0,.08,.06]),.07,'pad'),...LR(R(J_('aR',[0,.08,.06]),[.4,.3,.28],.04),R([.4,.05,.28],[.4,.3,.28],.06)),ST(-.7)]),
 thrust:mk([0,.55,0],2.6,-28,['gl','th'],
  {p:[-.14,.263],t:-55,h:-35,H:[-.1,.42,.3],E:[0,.3,1],F:[.4,.08,.14],K:[1,1,.2],fp:0},{p:[-.05,.55],t:-90,h:0,H:[-.05,.66,.32]},
  [BX([-.95,.34,-.22],[-.4,.44,.22]),...LR(R([-.9,0,.15],[-.9,.34,.15],.06),R([-.45,0,.15],[-.45,.34,.15],.06)),
   R(J_('pel',[0,.13,-.62]),J_('pel',[0,.13,.62]),.035),R(J_('pel',[0,.11,-.14]),J_('pel',[0,.11,.14]),.1,'pad'),...LR(R(J_('pel',[0,.13,.5]),J_('pel',[0,.13,.56]),.34,'load'))]),
 calf:mk([.05,1.3,0],3.3,-28,['sn','ft'],
  {p:[0,.954],t:0,h:0,H:[0,.22,.28,'c'],E:[0,-1,.5],F:[0,.084,.12],K:[1,0,.1],fp:-15},{p:[0,1.105],F:[0,.235,.12],fp:55},
  [BX([-.15,0,-.3],[.25,.12,.3]),R(J_('sh',[0,.07,-.22]),J_('sh',[0,.07,.22]),.1,'pad'),...LR(R(J_('sh',[0,.07,.22]),J_('sh',[0,.95,.22]),.05),R(J_('sh',[0,.95,.22]),J_('sh',[0,.95,.3]),.3,'load')),R(J_('sh',[0,.95,-.22]),J_('sh',[0,.95,.22]),.05)]),
 lext:mk([.35,.75,0],2.7,-28,['th'],
  {p:[0,.5],t:-8,h:0,H:[.05,.62,.3],E:[0,-1,.5],F:[.44,.09,.1],K:[1,1,.1],fp:0},{F:[.86,.55,.1],fp:-30},
  [sSeat(),sBack(-.13,.44,-.21,1.4),...sBase(-.5,.6),R(J_('aL',[.06,.07,-.06]),J_('aR',[.06,.07,.06]),.07,'pad'),...LR(R(J_('aR',[.06,.07,.06]),[.3,.35,.28],.04),R([.3,.05,.28],[.3,.35,.28],.06)),ST(-.7)]),
 abdu:mk([.25,.75,0],2.6,-28,['gl','th'],
  {...HIPS,F:[.42,.1,.14],K:[1,.4,.4]},{F:[.34,.1,.46],K:[1,.4,1]},
  [sSeat(),sBack(-.13,.44,-.13,1.4),...sBase(-.4,.6),...LR(R(J_('kR',[0,0,.07]),J_('kR',[0,0,.14]),.15,'pad'),R(J_('kR',[0,0,.14]),[.1,.25,.34],.04))]),
 addu:mk([.25,.75,0],2.6,-28,['th'],
  {...HIPS,F:[.34,.1,.46],K:[1,.4,1]},{F:[.42,.1,.14],K:[1,.4,.4]},
  [sSeat(),sBack(-.13,.44,-.13,1.4),...sBase(-.4,.6),...LR(R(J_('kR',[0,0,-.07]),J_('kR',[0,0,-.14]),.15,'pad'),R(J_('kR',[0,0,-.14]),[.1,.25,.2],.04))]),
 kick:mk([.2,1.05,0],3,-28,['gl','th'],
  {p:[0,.95],t:30,h:-25,H:[.52,1.02,.15],E:[0,-1,.5],F:[0,.08,.12],G:[.15,.55,.12],K:[1,.3,.1],KG:[1,.2,.1],fp:0,fpG:40},{G:[-.72,.62,.12],KG:[.3,-1,.1]},
  [BX([-.3,0,-.3],[.6,.04,.3]),BX([.38,1.12,-.2],[.48,1.62,.2]),R([.56,0,0],[.56,1.7,0],.1),...LR(R(J_('wR',[0,-.08,0]),J_('wR',[0,.08,0]),.04)),
   R(J_('aR',[-.05,-.04,-.08]),J_('aR',[-.05,-.04,.08]),.1,'pad'),R(J_('aR',[-.05,-.04,0]),[.5,.8,.2],.04),ST(.9)]),
 legraise:mk([.3,1.05,0],3,-28,['lw','th'],
  {p:[0,1.05],t:0,h:0,H:[.28,1.32,.2],E:[-.5,-1,.3],F:[.02,.19,.1],K:[1,0,0],fp:0},{F:[.85,1,.1],fp:-20},
  [BX([-.2,.85,-.2],[-.11,1.95,.2]),BX([-.05,1.19,.12],[.32,1.25,.3]),BX([-.05,1.19,-.3],[.32,1.25,-.12]),
   ...LR(R([-.2,0,.3],[-.2,1.9,.3],.07),R([-.2,.05,.3],[.5,.05,.3],.06),R([.1,.05,.3],[.1,1.19,.3],.05),R(J_('wR'),J_('wR',[0,.12,0]),.04))]),
 wheel:mk([.5,.5,0],2.9,-28,['lw','ch'],
  {p:[0,.51],t:70,h:-20,H:[.46,.14,.1],E:[-.5,.5,.5],F:[-.43,.08,.1],K:[1,-1,0],fp:35},{p:[.36,.33],t:75,h:-15,H:[1.3,.14,.1]},
  [BX([-.8,0,-.35],[.3,.03,.35]),R(J_('wL'),J_('wR'),.03),DS(J_('wM',[0,-.06,0]),[0,0,1],.08)]),
 crunch:mk([0,.4,0],2.8,-28,['lw'],
  {p:[0,.12],t:-85,h:0,H:[.2,-.06,.12,'c'],E:[0,.5,1],F:[.46,.06,.14],K:[0,1,.3],fp:0,w:0},{t:-40,w:35,h:20},
  [BX([-1,0,-.4],[.8,.03,.4])]),
 dip:mk([0,1.1,0],2.9,-28,['ua','ch','sd'],
  {p:[-.087,1.058],t:10,h:0,H:[0,1.03,.22],E:[-1,0,.4],F:[-.4,.55,.1],K:[.5,-1,0],fp:0},{p:[-.141,.8],t:20,E:[-1,-.2,.5],F:[-.42,.4,.1]},
  [...LR(R([-.3,1,.22],[.3,1,.22],.035),R([-.3,0,.22],[-.3,1,.22],.05),R([.3,0,.22],[.3,1,.22],.05),R([-.45,.04,.22],[.45,.04,.22],.06))])
};

/* camera + painter */
const HEXC={},hex=s=>HEXC[s]||(HEXC[s]=(()=>{let x=s.trim();if(x[0]==='#'){if(x.length===4)x='#'+[...x.slice(1)].map(c=>c+c).join('');return[1,3,5].map(i=>parseInt(x.slice(i,i+2),16))}return(x.match(/[\d.]+/g)||[128,128,128]).slice(0,3).map(Number)})());
const mixc=(a,b,t)=>{const A=hex(a),B=hex(b);return'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')+')'};
const cam=(W,H,sc,t,still)=>{
  const yaw=(sc.v*D2R)+(still?0:Math.sin(t*.55)*.5),pit=.24,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit),K=W/sc.s,c=sc.c;
  return p=>{const x=p[0]-c[0],y=p[1]-c[1],z=p[2]-c[2],x1=x*cy+z*sy,z1=-x*sy+z*cy,y2=y*cp-z1*sp,z2=y*sp+z1*cp,f=7/(7-z2);return[W/2+x1*K*f,H*.56-y2*K*f,f,z2]}};
function paint(cv,sc,t,C,still){
  const g=cv.getContext('2d'),W=cv.width,Hh=cv.height;
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,Hh);g.lineCap=g.lineJoin='round';
  const u=W/320,k=still?0:(1-Math.cos(t*2.1))/2,pa=mix(sc.a,sc.b,k),J=rig(pa),P=cam(W,Hh,sc,t,still),K=W/sc.s,hl=new Set(sc.hl);
  const pal={body:mixc(C.ink,C.bg,.1),hl:C.acc,frame:mixc(C.line,C.ink,.32),pad:mixc(C.sf,C.line,.55),load:mixc(C.acc,C.ink,.4),cable:mixc(C.ink,C.bg,.45)};
  const OUT='rgba(0,0,0,.7)',fade=(c,d)=>mixc(c,C.bg,Math.min(.5,Math.max(0,.2-d*.25)));
  const poly=a=>{g.beginPath();a.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath()};
  // floor, grid and shadow
  const cx=sc.c[0];g.fillStyle=C.sf;poly([P([cx-1.9,0,-1.1]),P([cx+1.9,0,-1.1]),P([cx+1.9,0,1.1]),P([cx-1.9,0,1.1])]);g.fill();
  g.strokeStyle=C.line;g.lineWidth=u;
  for(let x=Math.ceil((cx-1.9)/.4)*.4;x<=cx+1.9;x+=.4){const a=P([x,0,-1.1]),b=P([x,0,1.1]);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()}
  for(let z=-1.1;z<=1.11;z+=.4){const a=P([cx-1.9,0,z]),b=P([cx+1.9,0,z]);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()}
  g.fillStyle='rgba(0,0,0,.5)';poly(Array.from({length:28},(_,i)=>P([J.pel[0]+Math.cos(i/28*6.283)*.45,0,Math.sin(i/28*6.283)*.22])));g.fill();
  const items=[];let GH=false;
  const cap=(a,b,ra,rb,tag)=>{const gh=GH,A=P(a),B=P(b),d=(A[3]+B[3])/2,r1=ra*K*A[2],r2=rb*K*B[2],c=hl.has(tag)?pal.hl:pal.body;
   items.push({d,f(){const dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,fc=gh?mixc(c,C.bg,.74):fade(c,d);
    for(let ps=0;ps<2;ps++){const e=ps?0:(gh?0:1.5*u);g.fillStyle=ps?fc:OUT;
     g.beginPath();g.moveTo(A[0]+nx*(r1+e),A[1]+ny*(r1+e));g.lineTo(B[0]+nx*(r2+e),B[1]+ny*(r2+e));g.lineTo(B[0]-nx*(r2+e),B[1]-ny*(r2+e));g.lineTo(A[0]-nx*(r1+e),A[1]-ny*(r1+e));g.closePath();g.fill();
     g.beginPath();g.arc(A[0],A[1],r1+e,0,7);g.fill();g.beginPath();g.arc(B[0],B[1],r2+e,0,7);g.fill()}
    if(gh)return;const s=ny<0?1:-1;g.strokeStyle='rgba(255,255,255,.15)';g.lineWidth=Math.max(u,(r1+r2)*.3);
    g.beginPath();g.moveTo(A[0]+nx*s*r1*.38,A[1]+ny*s*r1*.38);g.lineTo(B[0]+nx*s*r2*.38,B[1]+ny*s*r2*.38);g.stroke()}})};
  const sph=(p,r,tag,own)=>{const gh=GH,A=P(p),rr=r*K*A[2],d=A[3]+.01,c=own||(hl.has(tag)?pal.hl:pal.body);
   items.push({d,f(){g.fillStyle=gh?'rgba(0,0,0,0)':OUT;g.beginPath();g.arc(A[0],A[1],rr+(gh?0:1.5*u),0,7);g.fill();g.fillStyle=gh?mixc(c,C.bg,.74):fade(c,d);g.beginPath();g.arc(A[0],A[1],rr,0,7);g.fill();
    if(!gh){g.fillStyle='rgba(255,255,255,.18)';g.beginPath();g.arc(A[0]-rr*.3,A[1]-rr*.3,rr*.45,0,7);g.fill()}}})};
  const figure=J=>{
    const mid=vadd(J.pel,vmul(J.u,.26));
    cap(J.pel,mid,.105,.12,'lw');cap(mid,J.sh,.12,.135,'ch');cap(J.iL,J.iR,.09,.09,'gl');cap(J.sL,J.sR,.062,.062,'sd');cap(J.sh,J.neck,.045,.045,'');
    sph(J.head,.115,'');sph(J.nose,.026,'');
    for(const N of['R','L']){
      cap(J['s'+N],J['e'+N],.052,.043,'ua');cap(J['e'+N],J['w'+N],.043,.033,'fa');sph(J['w'+N],.042,'fa');if(sc.grip)sph(vadd(J['w'+N],[0,0,(N==='R'?1:-1)*(sc.grip==='u'?.058:-.058)]),.026,'');
      cap(J['i'+N],J['k'+N],.076,.058,'th');cap(J['k'+N],J['a'+N],.058,.042,'sn');cap(J['a'+N],J['t'+N],.04,.03,'ft')}};
  // equipment
  const pt=s=>Array.isArray(s)?s:typeof s==='string'?J[s]:vadd(J[s.j],s.o||[0,0,0]);
  const lift=k*.16,cols=o=>pal[o.col]||o.col;
  for(const o of sc.props)if(o.t==='stack')J.st=[o.x,.06+9*.052+lift,o.z];
  for(const o of sc.props){
    if(o.t==='rod'){const A=P(pt(o.a)),B=P(pt(o.b)),d=(A[3]+B[3])/2,w=Math.max(1.6*u,o.w*K*(A[2]+B[2])/2);items.push({d,f(){
      g.lineCap='round';g.strokeStyle=OUT;g.lineWidth=w+2.4*u;g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.stroke();
      g.strokeStyle=fade(cols(o),d);g.lineWidth=w;g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.stroke()}})}
    else if(o.t==='cable'){const q=o.p.map(s=>P(pt(s))),d=q.reduce((a,b)=>a+b[3],0)/q.length;items.push({d,f(){g.strokeStyle=fade(pal.cable,d);g.lineWidth=1.6*u;g.beginPath();q.forEach((a,i)=>i?g.lineTo(a[0],a[1]):g.moveTo(a[0],a[1]));g.stroke()}})}
    else if(o.t==='pulley'){const A=P(o.p),rr=o.r*K*A[2];items.push({d:A[3],f(){g.fillStyle=OUT;g.beginPath();g.arc(A[0],A[1],rr+1.5*u,0,7);g.fill();g.fillStyle=fade(pal.frame,A[3]);g.beginPath();g.arc(A[0],A[1],rr,0,7);g.fill();g.fillStyle=OUT;g.beginPath();g.arc(A[0],A[1],rr*.3,0,7);g.fill()}})}
    else if(o.t==='quad'){const q=o.p.map(s=>P(pt(s))),d=q.reduce((a,b)=>a+b[3],0)/4;items.push({d,f(){poly(q);g.fillStyle=fade(cols(o),d);g.fill();g.strokeStyle=fade(pal.frame,d);g.lineWidth=2*u;g.stroke()}})}
    else if(o.t==='box'){const a=pt(o.a),b=pt(o.b),V=[];for(let i=0;i<8;i++)V.push(P([i&1?b[0]:a[0],i&2?b[1]:a[1],i&4?b[2]:a[2]]));
      const F=[[2,3,7,6,1.18],[0,1,3,2,1],[0,1,5,4,.78],[4,5,7,6,1],[0,2,6,4,.9],[1,3,7,5,.95]].map(f=>({q:f.slice(0,4).map(i=>V[i]),s:f[4],d:f.slice(0,4).reduce((x,i)=>x+V[i][3],0)/4})).sort((x,y)=>x.d-y.d);
      const d=V.reduce((x,v)=>x+v[3],0)/8,flat=b[1]<=.13&&a[1]<=.01;items.push({d:flat?-99:d,f(){for(const fc of F){poly(fc.q);g.fillStyle=fade(mixc(cols(o),fc.s>1?C.ink:'#000',Math.abs(fc.s-1)*.5),d);g.fill();g.strokeStyle=fade(pal.frame,d);g.lineWidth=1.4*u;g.stroke()}}})}
    else if(o.t==='disc'){const c=pt(o.c),n=vnorm(typeof o.n==='string'?J[o.n]:o.n),a0=vnorm(vcross(n,Math.abs(n[1])>.9?[1,0,0]:[0,1,0])),b0=vcross(n,a0);
      const q=Array.from({length:24},(_,i)=>P(vadd(c,vadd(vmul(a0,Math.cos(i/24*6.283)*o.r),vmul(b0,Math.sin(i/24*6.283)*o.r))))),h=P(c),d=h[3]+(o.top?.3:0);
      items.push({d,f(){poly(q);g.fillStyle=fade(pal.load,d);g.fill();g.strokeStyle=OUT;g.lineWidth=2*u;g.stroke();g.fillStyle=OUT;g.beginPath();g.arc(h[0],h[1],o.r*K*h[2]*.2,0,7);g.fill()}})}
    else if(o.t==='stack'){for(let i=0;i<9;i++){const y=.06+i*.052+(i>=4?lift:0),sel=i===4;
      const a=[o.x-.1,y,o.z-.13],b=[o.x+.1,y+.045,o.z+.13],V=[];for(let j=0;j<8;j++)V.push(P([j&1?b[0]:a[0],j&2?b[1]:a[1],j&4?b[2]:a[2]]));
      const F=[[2,3,7,6,1.18],[0,1,3,2,1],[0,1,5,4,.78],[4,5,7,6,1],[0,2,6,4,.9],[1,3,7,5,.95]].map(f=>({q:f.slice(0,4).map(i2=>V[i2]),s:f[4],d:f.slice(0,4).reduce((x,i2)=>x+V[i2][3],0)/4})).sort((x,y)=>x.d-y.d),d=V.reduce((x,v)=>x+v[3],0)/8;
      items.push({d,f(){for(const fc of F){poly(fc.q);g.fillStyle=sel?fade(pal.load,d):fade(mixc(pal.frame,fc.s>1?C.ink:'#000',Math.abs(fc.s-1)*.5),d);g.fill();g.strokeStyle=OUT;g.lineWidth=u;g.stroke()}}})}}
  }
  if(still){GH=true;figure(rig(mix(sc.a,sc.b,1)));GH=false}
  figure(J);
  items.sort((a,b)=>a.d-b.d);for(const it of items)it.f();
}
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function loop(ts){
  const cs=getComputedStyle(document.documentElement),V=n=>cs.getPropertyValue(n).trim(),C={bg:V('--bg'),ink:V('--ink'),line:V('--line'),acc:V('--accent'),sf:V('--surface')};
  document.querySelectorAll('canvas.fig').forEach(cv=>{const r=cv.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>innerHeight)return;const sc=SC[cv.dataset.m];if(sc)paint(cv,sc,ts/1000,C,RM)});
  requestAnimationFrame(loop)}


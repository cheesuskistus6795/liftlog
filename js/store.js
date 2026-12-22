"use strict";
/* The one shared, versioned data store. Every plane reads and writes through S and save()/commit().
   Rules: never overwrite data we could not read; never report success when a write failed.
   v1: fixed plan. v2: exercises per split. v3: exercises per session (= training day of the cycle). v4: machines. v5: muscles. v6: cable stations and free weights as devices, bench versions. v7: doubled exercises merged. v8: gym number per device, own rest per exercise. v9: goal (part of the plan); plane 1 got the goal as step 1. v10: own weight step per device. v11: declined suggestions of the coach (skip; not in backups). v12: no more rest days in the cycle; the coach also names missing muscles. v13: own exercise can be a warm-up; an open exercise can be skipped for today. v14: Basic or Advanced (mode); new installations start in Basic, older data stays Advanced. v15: any exercise can be a warm-up (warm, a list of exercise ids, part of backups); the mark moved out of own exercises. v16: hip adductor and abductor are one exercise on one machine; the two machines merge. v17: leg curl lying/seated is one card on one machine; the data of the leg curl moves to lying. */
const KEY='fithack.v1',VERSION=17;
let S=null;
const Store={
  backend:null,        // localStorage, or a stand-in during tests
  problem:'',          // '' | 'corrupt' | 'newer' | 'blocked' | 'full' | 'move'
  locked:false,        // true = writing would destroy something we could not read or copy
};
const uid=()=>'x'+Date.now().toString(36)+Math.random().toString(36).slice(2,10);
const isObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const clone=o=>JSON.parse(JSON.stringify(o));

/* The default plan. IDs equal those of v1, so an open workout stays open during the move. */
function defaultPlan(){
  return{splits:DEFAULT_PLAN.map(p=>({id:p.id,name:{...p.name}})),spare:{},
    cycle:DEFAULT_PLAN.map(p=>({id:p.id,split:p.id,slots:p.slots.map(s=>({id:s.ex,ex:s.ex,sets:s.sets,reps:s.reps,rest:s.rest,alts:[...s.alts]}))})),pos:DEFAULT_PLAN[0].id,goal:'',devices:gearFor(DEFAULT_PLAN.flatMap(p=>p.slots.map(s=>s.ex)))}}
/* A new device starts empty: one ticked split and all devices, nothing planned. */
/* v26: the usual splits, offered as ticks in plane 1. IDs are permanent; also = other names that mean the same */
const PRESETS=[
  {id:'fullbody',name:{en:'Full body',de:'Ganzkörper',fr:'Corps entier'},also:['fullbody','full-body','ganzkoerper']},
  {id:'push',name:{en:'Push',de:'Push',fr:'Push'},also:[]},
  {id:'pull',name:{en:'Pull',de:'Pull',fr:'Pull'},also:[]},
  {id:'legs',name:{en:'Legs',de:'Beine',fr:'Jambes'},also:['leg day','beintag']},
  {id:'upper',name:{en:'Upper body',de:'Oberkörper',fr:'Haut du corps'},also:['upper','oberkoerper']},
  {id:'lower',name:{en:'Lower body',de:'Unterkörper',fr:'Bas du corps'},also:['lower','unterkoerper']}];
const FULL='fullbody';
const fullSplit=()=>({id:FULL,name:{...PRESETS[0].name}});
const emptyPlan=()=>({splits:[fullSplit()],spare:{},cycle:[],pos:'',goal:'',devices:clone(GEAR)});
function freshState(){
  return{v:VERSION,lang:'',mode:'basic',view:'plan',step:1,sec:1,edit:'',...emptyPlan(),own:{},muscle:{},warm:[],done:{},cur:{},saved:[],later:0,skip:{},
    hist:SEED.map((h,i)=>({id:'seed-'+i,date:0,seed:true,session:h.session,
      ex:h.ex.map(e=>({id:e.id,sets:e.sets.map(s=>({...s}))}))}))}}

/* ---------- validation, shared by loading and restoring ---------- */
const isId=v=>typeof v==='string'&&/^[a-z0-9][a-z0-9-]{0,79}$/.test(v);
const isKey=v=>isId(v)&&!(v in{});                     // also safe as an object key
const okText=v=>typeof v==='string'&&v.trim()!==''&&v.length<=70;
const okName=v=>okText(v)||(isObj(v)&&['en','de','fr'].every(l=>okText(v[l])));
const okReps=v=>typeof v==='string'&&/^[1-9]\d{0,2}(–[1-9]\d{0,2})?$/.test(v);
const okInt=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
const uniq=a=>new Set(a.map(x=>x.id)).size===a.length;
const PAUSES=[45,60,90,120,150,180];                            // what can be chosen; no pause = automatic
const okNr=v=>v===undefined||(okText(v)&&v.length<=20);
const okSlot=s=>isObj(s)&&isKey(s.id)&&isId(s.ex)&&okInt(s.sets,1,20)&&okReps(s.reps)&&okInt(s.rest,0,900)&&(s.pause===undefined||PAUSES.includes(s.pause))&&Array.isArray(s.alts)&&s.alts.every(isId);
const okSlots=a=>Array.isArray(a)&&a.every(okSlot)&&uniq(a);
const okSplit=p=>isObj(p)&&isKey(p.id)&&okName(p.name);
function okPlan3(d){
  if(!isObj(d)||!Array.isArray(d.splits)||!Array.isArray(d.cycle)||!d.splits.every(okSplit)||!uniq(d.splits)||!isObj(d.spare))return false;
  const ids=new Set(d.splits.map(p=>p.id));
  return d.cycle.every(c=>isObj(c)&&isKey(c.id)&&(c.split===null||ids.has(c.split))&&okSlots(c.slots))&&uniq(d.cycle)
    &&Object.entries(d.spare).every(([k,a])=>isKey(k)&&okSlots(a))}
const okDevice=d=>isObj(d)&&isKey(d.id)&&okName(d.name)&&['m','c','f'].includes(d.type)&&okNr(d.nr)&&okStep(d.step)&&Array.isArray(d.exs)&&d.exs.every(isId)&&new Set(d.exs).size===d.exs.length;
const okPlan=d=>okPlan3(d)&&Array.isArray(d.devices)&&d.devices.every(okDevice)&&uniq(d.devices);
/* plans written by v2: slots sit in the split */
const okPlan2=d=>isObj(d)&&Array.isArray(d.splits)&&Array.isArray(d.cycle)&&d.splits.every(p=>okSplit(p)&&okSlots(p.slots))&&uniq(d.splits)
  &&d.cycle.every(c=>isObj(c)&&isKey(c.id)&&(c.split===null||d.splits.some(p=>p.id===c.split)))&&uniq(d.cycle);
/* Every session gets its own copy of its split's exercises. A split that is not in the cycle keeps its exercises in spare. */
function planFrom2(d){
  const of=id=>clone(d.splits.find(p=>p.id===id).slots),spare={};
  for(const p of d.splits)if(p.slots.length&&!d.cycle.some(c=>c.split===p.id))spare[p.id]=clone(p.slots);
  return{splits:d.splits.map(p=>({id:p.id,name:p.name})),spare,cycle:d.cycle.map(c=>({id:c.id,split:c.split,slots:c.split?of(c.split):[]})),pos:d.pos}}
/* any older plan as a current plan: the machines its exercises need are already chosen */
const planOk=(v,d)=>(v===2?okPlan2:v===3?okPlan3:okPlan)(d)&&(v<9||okGoal(d.goal));
function planUp(v,d){const p=v===2?planFrom2(d):d;const q={...p,devices:v<4?gearFor(exsOfPlan(aliPlan({...p,devices:[]}))):v<6?devicesUp(p.devices):p.devices};const r=v<7?aliPlan(q):q,t=v<8?{...r,devices:numberUp(r.devices)}:r;const u=v<16?{...t,devices:hipUp(t.devices)}:t;return v<17?{...aliPlan(u,CURL_MOVE),devices:curlUp(u.devices)}:u}
/* v14: two ways to see the app. Basic shows the essentials only; Advanced everything. Not part of backups, like the language. */
const MODES=['basic','adv'];
const isBasic=()=>S.mode==='basic';
/* v15: warm-ups, by the id of the card (base exercise); before v15 only own exercises could be one (own[].warm) */
const okWarm=a=>Array.isArray(a)&&a.every(isId)&&new Set(a).size===a.length;
const warmOfOwn=o=>Object.keys(o).filter(k=>isObj(o[k])&&o[k].warm===true);
const okOwn=o=>isObj(o)&&Object.entries(o).every(([k,e])=>/^own-/.test(k)&&isKey(k)&&isObj(e)&&okText(e.name)&&['','m','c'].includes(e.type)&&typeof e.bw==='boolean'&&(e.warm===undefined||typeof e.warm==='boolean'));
/* copy only known fields */
const cleanName=n=>isObj(n)?{en:n.en,de:n.de,fr:n.fr}:n;
const cleanSlots=a=>a.map(s=>({id:s.id,ex:s.ex,sets:s.sets,reps:s.reps,rest:s.rest,...(s.pause?{pause:s.pause}:{}),alts:[...s.alts]}));
const cleanPlan=d=>({splits:d.splits.map(p=>({id:p.id,name:cleanName(p.name)})),
  spare:Object.fromEntries(Object.entries(d.spare).map(([k,a])=>[k,cleanSlots(a)])),
  cycle:d.cycle.filter(c=>c.split).map(c=>({id:c.id,split:c.split,slots:cleanSlots(c.slots)})),pos:d.cycle.some(c=>c.split&&c.id===d.pos)?d.pos:'',
  ...(d.goal===undefined?{}:{goal:okGoal(d.goal)?d.goal:''}),
  devices:d.devices.map(x=>({id:x.id,name:cleanName(x.name),type:x.type,...(x.nr?{nr:x.nr}:{}),...(x.step?{step:x.step}:{}),exs:[...x.exs]}))});
const cleanOwn=o=>Object.fromEntries(Object.entries(o).map(([k,e])=>[k,{name:e.name,type:e.type,bw:e.bw,gone:!!e.gone}]));
const validSet=s=>isObj(s)&&['w','a','r'].every(k=>typeof s[k]==='string');
function validState(d){
  return isObj(d)&&typeof d.v==='number'&&isObj(d.cur)&&Array.isArray(d.hist)
    &&d.hist.every(h=>isObj(h)&&typeof h.session==='string'&&typeof h.date==='number'&&(h.name===undefined||okName(h.name))&&Array.isArray(h.ex)
      &&h.ex.every(e=>isObj(e)&&typeof e.id==='string'&&Array.isArray(e.sets)&&e.sets.every(validSet)))
    &&Object.values(d.cur).every(c=>isObj(c)&&Object.values(c).every(e=>isObj(e)&&Array.isArray(e.sets)&&e.sets.every(validSet)&&(e.skip===undefined||typeof e.skip==='boolean')))
    &&(d.v<2||(planOk(d.v,d)&&okOwn(d.own)&&(d.v<5||okMuscle(d.muscle))))&&(d.v<11||okSkip(d.skip))&&(d.v<14||MODES.includes(d.mode))&&(d.v<15||okWarm(d.warm))}
/* Puts raw under its own key and proves it arrived. */
function keepCopy(k,raw){try{Store.backend.setItem(k,raw);return Store.backend.getItem(k)===raw}catch(e){return false}}
/* v7: an exercise that existed under two names becomes one. Nothing is dropped: sets of both are kept, in order. */
/* v17 (app v39): the data of the leg curl (drawn seated) moves to the lying leg curl, as the PO always did it lying. The same helpers move it. */
const CURL_MOVE={lcurl:'lying-leg-curl'};
const ali=(ex,M=ALIAS)=>has(M,ex)?M[ex]:ex;
const aliList=(a,M=ALIAS)=>[...new Set(a.map(x=>ali(x,M)))];
const aliSlots=(a,M=ALIAS)=>a.map(s=>({...s,ex:ali(s.ex,M),alts:aliList(s.alts,M)}));
const aliHist=(h,M=ALIAS)=>h.map(w=>{const m=new Map();for(const e of w.ex){const id=ali(e.id,M);m.set(id,[...(m.get(id)||[]),...e.sets])}return{...w,ex:[...m].map(([id,sets])=>({id,sets}))}});
const aliPlan=(p,M=ALIAS)=>({...p,spare:Object.fromEntries(Object.entries(p.spare).map(([k,a])=>[k,aliSlots(a,M)])),cycle:p.cycle.map(c=>({...c,slots:aliSlots(c.slots,M)})),devices:p.devices.map(d=>({...d,exs:aliList(d.exs,M)}))});
const aliMuscle=(m,M=ALIAS)=>{const o={};for(const[k,v]of Object.entries(m))if(!has(M,k))o[k]=v;for(const[k,v]of Object.entries(m))if(has(M,k)&&!has(o,M[k]))o[M[k]]=v;return o};
const aliCur=(c,M=ALIAS)=>Object.fromEntries(Object.entries(c).map(([d,m])=>[d,Object.fromEntries(Object.entries(m).map(([k,e])=>[k,e.alt?{...e,alt:ali(e.alt,M)}:e]))]));
/* Older data -> v17. History, open workouts, own exercises and saved marks are taken over as they are. */
function migrate(d){
  const n={...freshState(),...d,...(d.v===1?(p=>({...p,devices:numberUp(p.devices)}))(defaultPlan()):planUp(d.v,d)),v:VERSION,muscle:d.v<5?{}:d.muscle};
  n.hist=aliHist(n.hist);n.muscle=aliMuscle(n.muscle);n.cur=aliCur(n.cur);
  if(d.v===1&&DEFAULT_PLAN.some(p=>p.id===d.session))n.pos=d.session;
  delete n.session;delete n.hv;
  if(d.v<5){n.edit='';if(n.step===3&&n.view==='plan')n.view='ex';n.step=n.sec=1}
  if(d.v<9){if(n.step===1||n.step===2)n.step++;n.goal=''}   // v9: the goal became step 1, split and cycle moved one on
  if(d.v<14)n.mode='adv';                                  // v14: whoever used the app before keeps everything (Advanced)
  if(d.v<17){n.hist=aliHist(n.hist,CURL_MOVE);n.muscle=aliMuscle(n.muscle,CURL_MOVE);n.cur=aliCur(n.cur,CURL_MOVE)}   // v17: leg curl data to lying
  if(d.v<15){n.warm=warmOfOwn(n.own);n.own=cleanOwn(n.own)}   // v15: the warm-up mark leaves the own exercises
  if(d.v<17)n.warm=aliList(n.warm,CURL_MOVE);
  if(d.v<12){const rest=n.cycle.filter(c=>!c.split).map(c=>c.id);n.cycle=n.cycle.filter(c=>c.split);for(const k of rest){delete n.cur[k];delete n.done[k]}}   // v12: rest days go
  return n}
function fixPos(){
  const t=S.cycle.filter(c=>c.split);
  if(!t.some(c=>c.id===S.pos))S.pos=t.length?t[0].id:'';
  for(const k of Object.keys(S.done))if(!t.some(c=>c.id===k))delete S.done[k];
  if(!t.some(c=>c.id===S.edit))S.edit=t.length?t[0].id:''}
function load(backend){
  Store.problem='';Store.locked=false;Store.backend=null;
  try{Store.backend=backend||window.localStorage}catch(e){}
  let raw=null;
  try{raw=Store.backend.getItem(KEY)}catch(e){Store.problem='blocked';Store.locked=true}
  S=freshState();
  if(raw!==null){
    let d=null;try{d=JSON.parse(raw)}catch(e){}
    if(isObj(d)&&d.v>VERSION){Store.problem='newer';Store.locked=true}
    else if(d&&d.v===VERSION&&validState(d))S=Object.assign(S,d);
    else if(d&&(d.v>=1&&d.v<VERSION)&&validState(d)){
      S=migrate(d);dropUntouched();
      if(!keepCopy(KEY+'.before-v'+VERSION,raw)){Store.problem='move';Store.locked=true}
    }else{
      Store.problem='corrupt';
      // keep the unreadable original under its own key before anything may overwrite it
      if(!keepCopy(KEY+'.corrupt.'+Date.now(),raw))Store.locked=true;
    }
  }
  if(!Array.isArray(S.saved))S.saved=[];
  if(!Number.isFinite(S.later))S.later=0;
  if(!isObj(S.done))S.done={};
  if(!['plan','ex','train','more'].includes(S.view))S.view='train';
  if(![1,2,3].includes(S.step))S.step=1;if(![1,2,3].includes(S.sec))S.sec=1;
  if(!['en','de','fr'].includes(S.lang))S.lang=/^de/i.test(navigator.language)?'de':/^fr/i.test(navigator.language)?'fr':'en';
  fixPos();
}
/* Returns true only if the data really is in storage. */
function save(){
  if(Store.locked)return false;
  try{const t=JSON.stringify(S);Store.backend.setItem(KEY,t);
    if(Store.problem==='full'||Store.problem==='blocked')Store.problem='';return true}
  catch(e){Store.problem='full';return false}}
/* All or nothing: fn changes S; if saving fails, S is as it was before. */
function commit(fn){const before=clone(S);fn();fixPos();if(save())return true;S=before;return false}

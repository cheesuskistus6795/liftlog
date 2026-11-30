"use strict";
/* The one shared, versioned data store. Every plane reads and writes through S and save()/commit().
   Rules: never overwrite data we could not read; never report success when a write failed.
   v1: fixed plan. v2: own splits, own exercises, free cycle. */
const KEY='fithack.v1',VERSION=2;
let S=null;
const Store={
  backend:null,        // localStorage, or a stand-in during tests
  problem:'',          // '' | 'corrupt' | 'newer' | 'blocked' | 'full' | 'move'
  locked:false,        // true = writing would destroy something we could not read or copy
};
const uid=()=>'x'+Date.now().toString(36)+Math.random().toString(36).slice(2,10);
const isObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const clone=o=>JSON.parse(JSON.stringify(o));

/* The default plan as editable splits. IDs equal those of v1, so an open workout stays open during the move. */
function defaultPlan(){
  return{splits:DEFAULT_PLAN.map(p=>({id:p.id,name:{...p.name},slots:p.slots.map(s=>({id:s.ex,ex:s.ex,sets:s.sets,reps:s.reps,rest:s.rest,alts:[...s.alts]}))})),
    cycle:DEFAULT_PLAN.map(p=>({id:p.id,split:p.id})),pos:DEFAULT_PLAN[0].id}}
function freshState(){
  return{v:VERSION,lang:'',view:'train',hv:'ex',edit:'',...defaultPlan(),own:{},done:{},cur:{},saved:[],later:0,
    hist:SEED.map((h,i)=>({id:'seed-'+i,date:0,seed:true,session:h.session,
      ex:h.ex.map(e=>({id:e.id,sets:e.sets.map(s=>({...s}))}))}))}}

/* ---------- validation, shared by loading and restoring ---------- */
const isId=v=>typeof v==='string'&&/^[a-z0-9][a-z0-9-]{0,79}$/.test(v);
const isKey=v=>isId(v)&&!(v in{});                     // also safe as an object key
const okText=v=>typeof v==='string'&&v.trim()!==''&&v.length<=60;
const okName=v=>okText(v)||(isObj(v)&&['en','de','fr'].every(l=>okText(v[l])));
const okReps=v=>typeof v==='string'&&/^[1-9]\d{0,2}(–[1-9]\d{0,2})?$/.test(v);
const okInt=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
const uniq=a=>new Set(a.map(x=>x.id)).size===a.length;
const okSlot=s=>isObj(s)&&isKey(s.id)&&isId(s.ex)&&okInt(s.sets,1,20)&&okReps(s.reps)&&okInt(s.rest,0,900)&&Array.isArray(s.alts)&&s.alts.every(isId);
const okSplit=p=>isObj(p)&&isKey(p.id)&&okName(p.name)&&Array.isArray(p.slots)&&p.slots.every(okSlot)&&uniq(p.slots);
function okPlan(d){
  if(!isObj(d)||!Array.isArray(d.splits)||!Array.isArray(d.cycle)||!d.splits.every(okSplit)||!uniq(d.splits))return false;
  const ids=new Set(d.splits.map(p=>p.id));
  return d.cycle.every(c=>isObj(c)&&isKey(c.id)&&(c.split===null||ids.has(c.split)))&&uniq(d.cycle)}
const okOwn=o=>isObj(o)&&Object.entries(o).every(([k,e])=>/^own-/.test(k)&&isKey(k)&&isObj(e)&&okText(e.name)&&['','m','c'].includes(e.type)&&typeof e.bw==='boolean');
/* copy only known fields */
const cleanName=n=>isObj(n)?{en:n.en,de:n.de,fr:n.fr}:n;
const cleanPlan=d=>({splits:d.splits.map(p=>({id:p.id,name:cleanName(p.name),
    slots:p.slots.map(s=>({id:s.id,ex:s.ex,sets:s.sets,reps:s.reps,rest:s.rest,alts:[...s.alts]}))})),
  cycle:d.cycle.map(c=>({id:c.id,split:c.split})),pos:d.cycle.some(c=>c.id===d.pos)?d.pos:''});
const cleanOwn=o=>Object.fromEntries(Object.entries(o).map(([k,e])=>[k,{name:e.name,type:e.type,bw:e.bw,gone:!!e.gone}]));
const validSet=s=>isObj(s)&&['w','a','r'].every(k=>typeof s[k]==='string');
function validState(d){
  return isObj(d)&&typeof d.v==='number'&&isObj(d.cur)&&Array.isArray(d.hist)
    &&d.hist.every(h=>isObj(h)&&typeof h.session==='string'&&typeof h.date==='number'&&(h.name===undefined||okName(h.name))&&Array.isArray(h.ex)
      &&h.ex.every(e=>isObj(e)&&typeof e.id==='string'&&Array.isArray(e.sets)&&e.sets.every(validSet)))
    &&Object.values(d.cur).every(c=>isObj(c)&&Object.values(c).every(e=>isObj(e)&&Array.isArray(e.sets)&&e.sets.every(validSet)))
    &&(d.v<2||(okPlan(d)&&okOwn(d.own)))}
/* Puts raw under its own key and proves it arrived. */
function keepCopy(k,raw){try{Store.backend.setItem(k,raw);return Store.backend.getItem(k)===raw}catch(e){return false}}
/* v1 -> v2. Nothing is dropped except the old 'session' pointer, which becomes the cycle position. */
function migrate(d){
  const n={...freshState(),...d,v:2,...defaultPlan()};
  if(DEFAULT_PLAN.some(p=>p.id===d.session))n.pos=d.session;
  delete n.session;return n}
function fixPos(){
  const t=S.cycle.filter(c=>c.split);
  if(!t.some(c=>c.id===S.pos))S.pos=t.length?t[0].id:'';
  for(const k of Object.keys(S.done))if(!t.some(c=>c.id===k))delete S.done[k];
  if(!S.splits.some(p=>p.id===S.edit))S.edit=S.splits.length?S.splits[0].id:''}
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
    else if(d&&d.v===1&&validState(d)){
      S=migrate(d);
      if(!keepCopy(KEY+'.before-v2',raw)){Store.problem='move';Store.locked=true}
    }else{
      Store.problem='corrupt';
      // keep the unreadable original under its own key before anything may overwrite it
      if(!keepCopy(KEY+'.corrupt.'+Date.now(),raw))Store.locked=true;
    }
  }
  if(!Array.isArray(S.saved))S.saved=[];
  if(!Number.isFinite(S.later))S.later=0;
  if(!isObj(S.done))S.done={};
  if(!['train','history','cycle','plan'].includes(S.view))S.view='train';
  if(!['ex','wk'].includes(S.hv))S.hv='ex';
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

"use strict";
/* The one shared, versioned data store. Every plane reads and writes through S and save().
   Rules: never overwrite data we could not read; never report success when a write failed. */
const KEY='fithack.v1',VERSION=1;
let S=null;
const Store={
  backend:null,        // localStorage, or a stand-in during tests
  problem:'',          // '' | 'corrupt' | 'newer' | 'blocked' | 'full'
  locked:false,        // true = writing would destroy something we could not read
};
function freshState(){
  return{v:VERSION,lang:'',view:'train',hv:'ex',session:DEFAULT_PLAN[0].id,cur:{},saved:[],later:0,
    hist:SEED.map((h,i)=>({id:'seed-'+i,date:0,seed:true,session:h.session,
      ex:h.ex.map(e=>({id:e.id,sets:e.sets.map(s=>({...s}))}))}))}}
const isObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const validSet=s=>isObj(s)&&['w','a','r'].every(k=>typeof s[k]==='string');
function validState(d){
  return isObj(d)&&typeof d.v==='number'&&isObj(d.cur)&&Array.isArray(d.hist)
    &&d.hist.every(h=>isObj(h)&&typeof h.session==='string'&&typeof h.date==='number'&&Array.isArray(h.ex)
      &&h.ex.every(e=>isObj(e)&&typeof e.id==='string'&&Array.isArray(e.sets)&&e.sets.every(validSet)))
    &&Object.values(d.cur).every(c=>isObj(c)&&Object.values(c).every(e=>isObj(e)&&Array.isArray(e.sets)&&e.sets.every(validSet)))}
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
    else{
      Store.problem='corrupt';
      // keep the unreadable original under its own key before anything may overwrite it
      try{const k=KEY+'.corrupt.'+Date.now();Store.backend.setItem(k,raw);if(Store.backend.getItem(k)!==raw)throw 0}
      catch(e){Store.locked=true}
    }
  }
  if(!DEFAULT_PLAN.some(p=>p.id===S.session))S.session=DEFAULT_PLAN[0].id;
  if(!Array.isArray(S.saved))S.saved=[];
  if(!Number.isFinite(S.later))S.later=0;
  if(!['train','history'].includes(S.view))S.view='train';
  if(!['ex','wk'].includes(S.hv))S.hv='ex';
  if(!['en','de','fr'].includes(S.lang))S.lang=/^de/i.test(navigator.language)?'de':/^fr/i.test(navigator.language)?'fr':'en';
}
/* Returns true only if the data really is in storage. */
function save(){
  if(Store.locked)return false;
  try{const t=JSON.stringify(S);Store.backend.setItem(KEY,t);
    if(Store.problem==='full'||Store.problem==='blocked')Store.problem='';return true}
  catch(e){Store.problem='full';return false}}

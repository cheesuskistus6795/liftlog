"use strict";
/* Training logic without any page access, so it can be tested on its own. */
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tx=k=>{const t=Object.prototype.hasOwnProperty.call(TXT,k)&&TXT[k],i={de:0,fr:1}[S.lang];return t&&i!==undefined?t[i]:k};
const LOC=()=>({de:'de-CH',fr:'fr-CH'}[S.lang]||'en-GB');
const L10=n=>n[S.lang]||n.en;
const exName=id=>Object.prototype.hasOwnProperty.call(EX,id)?L10(EX[id].name):id;
const getPlan=()=>DEFAULT_PLAN;                       // Plane 2 will supply user-built plans here
const sessionOf=id=>getPlan().find(p=>p.id===id);
const curSession=()=>sessionOf(S.session);
const slotOf=id=>curSession().slots.find(x=>x.ex===id);

/* Accepts 49.5 and 49,5. Returns '' for empty and null for anything that is not a number. */
function num(v){v=String(v).trim().replace(',','.');if(v==='')return'';return/^(\d+\.?\d*|\.\d+)$/.test(v)?String(+v):null}
const reps=v=>{const n=num(v);return n!==null&&n!==''&&!Number.isInteger(+n)?null:n};

/* newest logged sets of an exercise, whichever session they were logged in */
function lastSets(id){
  for(let i=S.hist.length-1;i>=0;i--){const e=S.hist[i].ex.find(x=>x.id===id);if(e&&e.sets.length)return e.sets}
  return null}
const prev=(id,i)=>{const l=lastSets(id);return l&&l[Math.min(i,l.length-1)]};
const newSet=a=>({w:'',a:a||'',r:'',d:false});
const addOnOf=(id,i)=>{const p=prev(id,i);return p&&EX[id].type?p.a:''};
function entry(slot,sess){
  sess=sess||S.session;const c=S.cur[sess]||(S.cur[sess]={});
  return c[slot.ex]||(c[slot.ex]={alt:null,open:false,sets:Array.from({length:slot.sets},(_,i)=>newSet(addOnOf(slot.ex,i)))})}
const activeEx=(slot,en)=>en.alt&&EX[en.alt]?en.alt:slot.ex;
const defReps=slot=>slot.reps.split('–')[0];

function pick(slot,id){
  const en=entry(slot);en.alt=id===slot.ex?null:id;en.open=false;
  en.sets.forEach((s,i)=>{if(!s.d){s.a=addOnOf(id,i);s.w='';s.r=''}})}
/* Returns false when the typed values are not numbers. */
function toggleDone(slot,i){
  const en=entry(slot),s=en.sets[i];
  if(s.d){s.d=false;return true}
  const w=num(s.w),r=reps(s.r);if(w===null||r===null)return false;
  const p=prev(activeEx(slot,en),i);
  s.w=w===''?(p?p.w:''):w;s.r=r===''?((p&&p.r)||defReps(slot)):r;s.d=true;return true}
function addSet(slot){const en=entry(slot),l=en.sets[en.sets.length-1];en.sets.push(newSet(l&&l.a))}
/* Removes the last set that is not ticked. Ticked sets are never removed. */
function removeSet(slot){
  const en=entry(slot);if(en.sets.length<2)return false;
  const i=en.sets.map(s=>s.d).lastIndexOf(false);if(i<0)return false;
  en.sets.splice(i,1);return true}

/* dice: faces 3,3,4,4,5,6 */
const FACES=[3,3,4,4,5,6];
function rnd(n){try{const a=new Uint32Array(1),lim=Math.floor(4294967296/n)*n;do crypto.getRandomValues(a);while(a[0]>=lim);return a[0]%n}catch(e){return Math.floor(Math.random()*n)}}
function applyDice(slot,n,sess){
  const en=entry(slot,sess);en.dice=n;
  while(en.sets.length>n){const i=en.sets.map(x=>x.d).lastIndexOf(false);if(i<0)break;en.sets.splice(i,1)}
  while(en.sets.length<n){const l=en.sets[en.sets.length-1];en.sets.push(newSet(l&&l.a))}}

/* What finishing would save. loose = sets with typed values that were not ticked. */
function review(){
  const c=S.cur[S.session]||{},r={done:0,loose:0,bad:0};
  for(const slot of curSession().slots){const en=c[slot.ex];if(!en)continue;
    for(const s of en.sets){
      const typed=s.w.trim()!==''||s.r.trim()!=='';
      if(s.d){r.done++;if(num(s.w)===null||!reps(s.r))r.bad++}
      else if(typed)r.loose++}}
  return r}
/* Saves the workout. 'ok' | 'empty' | 'bad' | 'unsaved'. If storage fails, the workout stays open. */
function finishWorkout(withLoose){
  const sess=S.session,c=S.cur[sess]||{},by=new Map();let bad=false;
  for(const slot of curSession().slots){const en=c[slot.ex];if(!en)continue;const id=activeEx(slot,en);
    en.sets.forEach((s,i)=>{
      const typed=s.w.trim()!==''||s.r.trim()!=='';
      if(!s.d&&!(withLoose&&typed))return;
      let w=num(s.w),r=reps(s.r);
      if(!s.d){const p=prev(id,i);if(w==='')w=p?p.w:'';if(r==='')r=(p&&p.r)||defReps(slot)}
      if(w===null||!r){bad=true;return}
      if(!by.has(id))by.set(id,[]);by.get(id).push({w,a:EX[id].type?s.a:'',r})})}
  if(bad)return'bad';
  if(!by.size)return'empty';
  const before=S.cur[sess],view=S.view,now=Date.now();
  S.hist.push({id:now.toString(36)+rnd(1e6).toString(36),date:now,session:sess,ex:[...by].map(([id,sets])=>({id,sets}))});
  S.cur[sess]={};S.view='history';
  if(save())return'ok';
  S.hist.pop();S.cur[sess]=before;S.view=view;return'unsaved'}
/* kg of a set: stack plus add-on */
const kg=s=>(+s.w||0)+(+s.a||0);

"use strict";
/* Training logic without any page access, so it can be tested on its own. */
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const tx=k=>{const t=has(TXT,k)&&TXT[k],i={de:0,fr:1}[S.lang];return t&&i!==undefined?t[i]:k};
/* a text with gaps {0}, {1}: the gaps are filled with the values as given, so escape them first */
const fill=(k,...a)=>tx(k).replace(/\{(\d)\}/g,(_,i)=>a[+i]);
const LOC=()=>({de:'de-CH',fr:'fr-CH'}[S.lang]||'en-GB');
const L10=n=>typeof n==='string'?n:n[S.lang]||n.en;
/* any exercise: catalogue, own, or one this version does not know */
const exOf=id=>has(EX,id)?EX[id]:has(S.own,id)?{...S.own[id],scene:''}:{name:id,type:'',bw:false,scene:''};
const exName=id=>L10(exOf(id).name);
const getPlan=()=>S.splits;
const sessionOf=id=>getPlan().find(p=>p.id===id);

/* ---------- cycle: a session is a training day of the cycle; S.pos is the chosen one ---------- */
const dayOf=id=>S.cycle.find(c=>c.id===id);
const sessions=()=>S.cycle.filter(c=>c.split);
/* A split used once keeps its plain name; used several times it is numbered in cycle order: Push 1, Push 2 */
function dayName(c){
  const n=sessionOf(c.split).name,same=S.cycle.filter(x=>x.split===c.split);
  if(same.length<2)return clone(n);
  const k=' '+(same.indexOf(c)+1);return typeof n==='string'?n+k:{en:n.en+k,de:n.de+k,fr:n.fr+k}}
const dayLabel=c=>L10(dayName(c));
const splitAt=day=>{const c=dayOf(day);return c&&c.split?{id:c.split,name:dayName(c),slots:c.slots}:null};
const curSession=()=>splitAt(S.pos)||{id:'',name:'',slots:[]};
const slotOf=id=>curSession().slots.find(x=>x.id===id);
/* the next training day; rests are passed over, the end leads back to the start */
function nextDay(id){
  const i=S.cycle.findIndex(c=>c.id===id),n=S.cycle.length;
  for(let k=1;k<=n;k++){const j=(i+k)%n;if(S.cycle[j].split)return{id:S.cycle[j].id,wrapped:i+k>=n}}
  return null}

/* Accepts 49.5 and 49,5. Returns '' for empty and null for anything that is not a number. */
function num(v){v=String(v).trim().replace(',','.');if(v==='')return'';return/^(\d+\.?\d*|\.\d+)$/.test(v)?String(+v):null}
const reps=v=>{const n=num(v);return n!==null&&n!==''&&!Number.isInteger(+n)?null:n};

/* newest logged sets of an exercise, whichever split they were logged in */
function lastSets(id){
  for(let i=S.hist.length-1;i>=0;i--){const e=S.hist[i].ex.find(x=>x.id===id);if(e&&e.sets.length)return e.sets}
  return null}
const prev=(id,i)=>{const l=lastSets(id);return l&&l[Math.min(i,l.length-1)]};
const newSet=a=>({w:'',a:a||'',r:'',d:false});
const addOnOf=(id,i)=>{const p=prev(id,i);return p&&exOf(id).type?p.a:''};
/* v24: the coach's proposal where there is one, otherwise the last values */
const startAddOn=(slot,id,i)=>{const g=propose(slot,id,i);return g?g.a:addOnOf(id,i)};
function guess(slot,id,i){const g=propose(slot,id,i);if(g)return{w:g.w,r:g.r};const p=prev(id,i),e=!p&&startWeight(id);return{w:p?p.w:e?fmtKg(e.w):'',r:(p&&p.r)||defReps(slot)}}
/* live values belong to a day of the cycle, so the same split twice keeps its values apart */
function entry(slot,day){
  day=day||S.pos;const c=S.cur[day]||(S.cur[day]={});
  return c[slot.id]||(c[slot.id]={alt:null,open:false,sets:Array.from({length:setsOf(slot)},(_,i)=>newSet(startAddOn(slot,slot.ex,i)))})}
const activeEx=(slot,en)=>en.alt||slot.ex;
/* rest between sets: big muscles longer; the last exercise of a muscle longest, if the session has several for it. The goal sets the times. */
const BIG=['Chest','Back','Quads','Hamstrings','Glutes'];
const restOf=slot=>slot.pause||autoRest(slot);
function setPause(day,id,v){const s=dayOf(day).slots.find(s=>s.id===id);if(PAUSES.includes(v))s.pause=v;else delete s.pause}
function autoRest(slot){
  const open=S.cur[S.pos]||{},m=s=>muscleOf(activeEx(s,open[s.id]||{})),k=m(slot),same=curSession().slots.filter(s=>m(s)===k);
  const r=restTable();return same.length>1&&same[same.length-1].id===slot.id?r.last:BIG.includes(k)?r.big:r.small}
/* every set ticked and valid; only then may the card fold, so no error is ever hidden */
const complete=en=>en.sets.every(s=>s.d&&num(s.w)!==null&&!!reps(s.r));
const defReps=slot=>repsOf(slot).split('–')[0];
const filled=s=>s.d||s.w.trim()!==''||s.r.trim()!=='';
/* anything the person did to an open exercise; untouched ones may be rebuilt at any time */
const touched=en=>!!(en.alt||en.dice||en.mod||en.skip||en.sets.some(filled));
function dropUntouched(){for(const d of Object.keys(S.cur)){
  for(const k of Object.keys(S.cur[d]))if(!touched(S.cur[d][k]))delete S.cur[d][k];
  if(!Object.keys(S.cur[d]).length)delete S.cur[d]}}
/* entered values that would be lost; slot narrows it down to one exercise */
const hasValues=(days,slot)=>days.some(d=>has(S.cur,d)&&Object.entries(S.cur[d]).some(([k,en])=>(!slot||k===slot)&&en.sets.some(filled)));

function pick(slot,id){
  const en=entry(slot);en.alt=id===slot.ex?null:id;en.open=false;
  en.sets.forEach((s,i)=>{if(!s.d){s.a=startAddOn(slot,id,i);s.w='';s.r=''}})}
/* Returns false when the typed values are not numbers. */
function toggleDone(slot,i){
  const en=entry(slot),s=en.sets[i];
  if(s.d){s.d=false;return true}
  const w=num(s.w),r=reps(s.r);if(w===null||r===null)return false;
  const g=guess(slot,activeEx(slot,en),i);
  s.w=w===''?g.w:w;s.r=r===''?g.r:r;s.d=true;return true}
function addSet(slot){const en=entry(slot),l=en.sets[en.sets.length-1];en.mod=1;en.sets.push(newSet(l&&l.a))}
/* Removes the last set that is not ticked. Ticked sets are never removed. */
function removeSet(slot){
  const en=entry(slot);if(en.sets.length<2)return false;
  const i=en.sets.map(s=>s.d).lastIndexOf(false);if(i<0)return false;
  en.mod=1;en.sets.splice(i,1);return true}

/* dice: faces 3,3,4,4,5,6 */
const FACES=[3,3,4,4,5,6];
function rnd(n){try{const a=new Uint32Array(1),lim=Math.floor(4294967296/n)*n;do crypto.getRandomValues(a);while(a[0]>=lim);return a[0]%n}catch(e){return Math.floor(Math.random()*n)}}
function applyDice(slot,n,day){
  const en=entry(slot,day);en.dice=n;
  while(en.sets.length>n){const i=en.sets.map(x=>x.d).lastIndexOf(false);if(i<0)break;en.sets.splice(i,1)}
  while(en.sets.length<n){const l=en.sets[en.sets.length-1];en.sets.push(newSet(l&&l.a))}}

/* What finishing would save. loose = sets with typed values that were not ticked. */
function review(){
  const c=S.cur[S.pos]||{},r={done:0,loose:0,bad:0};
  for(const slot of curSession().slots){const en=c[slot.id];if(!en||en.skip)continue;
    for(const s of en.sets){
      if(s.d){r.done++;if(num(s.w)===null||!reps(s.r))r.bad++}
      else if(filled(s))r.loose++}}
  return r}
/* Saves the workout and moves on to the next training day.
   'ok' | 'empty' | 'bad' | 'unsaved'. If storage fails, the workout stays open and the cycle does not move. */
function finishWorkout(withLoose){
  const day=S.pos,split=curSession(),c=S.cur[day]||{},by=new Map();let bad=false;
  for(const slot of split.slots){const en=c[slot.id];if(!en||en.skip)continue;const id=activeEx(slot,en);
    en.sets.forEach((s,i)=>{
      if(!s.d&&!(withLoose&&filled(s)))return;
      let w=num(s.w),r=reps(s.r);
      if(!s.d){const g=guess(slot,id,i);if(w==='')w=g.w;if(r==='')r=g.r}
      if(w===null||!r){bad=true;return}
      if(!by.has(id))by.set(id,[]);by.get(id).push({w,a:exOf(id).type?s.a:'',r})})}
  if(bad)return'bad';
  if(!by.size)return'empty';
  const now=Date.now();
  return commit(()=>{
    S.hist.push({id:now.toString(36)+rnd(1e6).toString(36),date:now,session:split.id,name:clone(split.name),ex:[...by].map(([id,sets])=>({id,sets}))});
    delete S.cur[day];dropUntouched();S.done[day]=true;S.view='train';
    const n=nextDay(day);S.pos=n.id;if(n.wrapped)S.done={}})?'ok':'unsaved'}
/* kg of a set: stack plus add-on */
const kg=s=>(+s.w||0)+(+s.a||0);

"use strict";
/* Plane 2: what belongs to which session */
const editDay=()=>dayOf(S.edit);
const KINDS=[['m','Machine',false],['c','Cable',false],['','Free weights',false],['','Bodyweight',true]];
const ownIds=()=>Object.keys(S.own).filter(k=>!S.own[k].gone);
const byName=(a,b)=>a.n.localeCompare(b.n,LOC());
const allEx=()=>[...Object.keys(EX),...ownIds()].map(id=>({id,n:exName(id)})).sort(byName);
/* rest time and first rep suggestion come from the default plan where it knows the exercise */
function newSlot(ex){const k=DEFAULT_PLAN.flatMap(p=>p.slots).find(s=>s.ex===ex)||{reps:'10',rest:90};return{id:uid(),ex,sets:startSets(ex),reps:k.reps,rest:k.rest,alts:[]}}
const inDay=(day,ex)=>dayOf(day).slots.some(s=>s.ex===ex);
function assign(day,ex){if(!inDay(day,ex))dayOf(day).slots.push(newSlot(ex))}
function delSlot(day,id){const c=dayOf(day);c.slots=c.slots.filter(s=>s.id!==id);if(S.cur[day])delete S.cur[day][id]}
/* an independent copy: later changes to one session never touch the other */
function copyFrom(id){const c=editDay();delete S.cur[c.id];c.slots=clone(dayOf(id).slots).map(s=>({...s,id:uid()}))}
function addOwn(name,kind,muscle,warm){const[type,,bw]=KINDS[kind],id='own-'+uid();S.own[id]={name:name.trim(),type,bw,gone:false,...(warm?{warm:true}:{})};if(muscle)S.muscle[id]=muscle;return id}
function setMuscle(ex,m){if(MUSCLES.includes(m)){const old=muscleOf(ex);for(const v of family(ex))if(muscleOf(v)===old)S.muscle[v]=m}}
/* same split first: Push 2 offers Push 1 as a button, all other sessions are in the list */
function copyHTML(c){
  const o=sessions().filter(x=>x!==c&&x.slots.length),same=o.filter(x=>x.split===c.split),rest=o.filter(x=>x.split!==c.split);
  return (same.length?`<div class="chips">${same.map(x=>`<button class="chip" data-p="copy" data-id="${x.id}">${tx('Copy from')} ${esc(dayLabel(x))}</button>`).join('')}</div>`:'')
   +(rest.length?`<select class="txt" data-pf="copy" aria-label="${tx('Copy from another session')}"><option value="">${tx('Copy from another session')}</option>${rest.map(x=>`<option value="${x.id}">${esc(dayLabel(x))}</option>`).join('')}</select>`:'')}
function doCopy(id){const c=editDay();guard(c.slots.length>0||hasValues([c.id]),tx('The exercises here will be replaced and entered values lost.'),()=>change(()=>copyFrom(id),tx('Copied.')))}
const LOST='Values already entered there will be lost.';
/* a movement counts as assigned in whatever version */
const famOf=ex=>has(VBASE,ex)?VARIANTS[VBASE[ex]]:[ex];
const baseOf=ex=>has(VBASE,ex)?VBASE[ex]:ex;
const slotsOf=(day,ex)=>dayOf(day).slots.filter(s=>famOf(ex).includes(s.ex));
const usedFam=ex=>sessions().filter(c=>slotsOf(c.id,ex).length);
function unassignAll(day,ex){for(const s of slotsOf(day,ex))delSlot(day,s.id)}
/* ---------- the + flow: split, then (only if the plan repeats it) number or all ---------- */
let plus={ex:'',split:''};
const splitDays=split=>sessions().filter(c=>c.split===split);
const plusBtn=ex=>{const on=plus.ex===ex;return `<button class="mini plus" data-q="open" data-x="${ex}" aria-expanded="${on}" aria-label="${esc(`${tx('Assign to a session')}: ${cardName(ex)}`)}">${on?'✕':'+'}</button>`};
function plusHTML(ex){
  if(plus.ex!==ex)return'';
  const n=cardName(ex),chip=(a,v,l,on,st)=>`<button class="chip" data-q="${a}" data-v="${v}" data-x="${ex}" aria-pressed="${on}" aria-label="${esc(`${n}: ${l}`)}">${esc(l)}${st}</button>`;
  const splits=S.splits.filter(p=>splitDays(p.id).length);
  if(!splits.length)return `<div class="flow"><button class="wide" data-step="3">${tx('Set up cycle')}</button></div>`;
  const s1=splits.map(p=>{const d=splitDays(p.id),k=d.filter(c=>slotsOf(c.id,ex).length).length,m=d.length>1;return chip('split',p.id,L10(p.name),m?plus.split===p.id:k>0,k===d.length?' ✓':k?` (${k} ${tx('of')} ${d.length})`:'')}).join('');
  const d=splitDays(plus.split),s2=d.length>1?`<div class="chips two">${d.map((c,i)=>{const on=slotsOf(c.id,ex).length>0;return chip('day',c.id,String(i+1),on,on?' ✓':'')}).join('')}${chip('all',plus.split,tx('all'),d.every(c=>slotsOf(c.id,ex).length),'')}</div>`:'';
  return `<div class="flow" role="group" aria-label="${esc(`${tx('Assign to a session')}: ${n}`)}"><div class="chips">${s1}</div>${s2}</div>`}
/* asks before entered values or several versions of the movement would go */
function takeOut(days,ex,then){
  const many=days.some(d=>slotsOf(d,ex).length>1),lost=days.some(d=>slotsOf(d,ex).some(s=>hasValues([d],s.id)));
  guard(many||lost,`${many?tx('All versions of this exercise will be removed from the session.')+' ':''}${lost?tx(LOST):''}`,()=>{if(then)then();change(()=>{for(const d of days)unassignAll(d,ex)})})}
function plusClick(a,x,v){
  const put=(days,close)=>{const add=days.filter(d=>!slotsOf(d,x).length),shut=()=>{if(close)plus={ex:'',split:''}};
    if(add.length){shut();change(()=>{for(const d of add)assign(d,x)},`${cardName(x)} ✓`)}else takeOut(days,x,shut)};
  if(a==='open'){plus=plus.ex===x?{ex:'',split:''}:{ex:x,split:''};render()}
  else if(a==='split'){const d=splitDays(v);if(d.length===1)put([d[0].id],true);else{plus.split=plus.split===v?'':v;render()}}
  else if(a==='day')put([v],false);
  else if(a==='all')put(splitDays(v).map(c=>c.id),false)}
/* ---------- training: version, copy, order ---------- */
/* keeps the number of sets and the dice; empties the values, because they belong to the other version */
function setVersion(day,id,v){const s=dayOf(day).slots.find(s=>s.id===id),en=S.cur[day]&&S.cur[day][id];s.ex=v;
  if(en){en.alt=null;en.sets=en.sets.map((x,i)=>newSet(startAddOn(s,v,i)))}}
/* v25: the coach's swap. Only this session; the old exercise becomes an alternative, its history stays. */
function swapEx(day,id,v){const s=dayOf(day).slots.find(x=>x.id===id),old=s.ex;s.ex=v;s.alts=[old,...s.alts.filter(a=>a!==old&&a!==v)];if(S.cur[day])delete S.cur[day][id]}
/* a second card of the same movement; if there is an unused version, it starts with that one */
function duplicate(day,id,v){const c=dayOf(day),i=c.slots.findIndex(s=>s.id===id),s=c.slots[i],used=new Set(slotsOf(day,s.ex).map(x=>x.ex));
  const n={...clone(s),id:uid(),ex:v||famOf(s.ex).find(x=>!used.has(x))||s.ex};c.slots.splice(i+1,0,n);return n}
function planClick(a,id){
  if(a==='up'||a==='down')change(()=>move(editDay().slots,id,a==='up'?-1:1));
  else if(a==='del')guard(hasValues([S.edit],id),tx(LOST),()=>change(()=>delSlot(S.edit,id)));
  else if(a==='copy')doCopy(id)}
function planChange(el){
  const id=el.dataset.id,f=el.dataset.pf;
  if(f==='copy'){const v=el.value;el.value='';if(v)doCopy(v)}
  else if(f==='own')nameField(el,()=>S.own[id].name,v=>{S.own[id].name=v});
  else if(f==='muscle')change(()=>setMuscle(id,el.value));}

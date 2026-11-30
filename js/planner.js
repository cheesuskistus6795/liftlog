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
function unassign(day,ex){for(const s of dayOf(day).slots.filter(s=>s.ex===ex))delSlot(day,s.id)}
/* an independent copy: later changes to one session never touch the other */
function copyFrom(id){const c=editDay();delete S.cur[c.id];c.slots=clone(dayOf(id).slots).map(s=>({...s,id:uid()}))}
function addOwn(name,kind,muscle){const[type,,bw]=KINDS[kind],id='own-'+uid();S.own[id]={name:name.trim(),type,bw,gone:false};if(muscle)S.muscle[id]=muscle;return id}
function setMuscle(ex,m){if(MUSCLES.includes(m))for(const v of family(ex))S.muscle[v]=m}
/* same split first: Push 2 offers Push 1 as a button, all other sessions are in the list */
function copyHTML(c){
  const o=sessions().filter(x=>x!==c&&x.slots.length),same=o.filter(x=>x.split===c.split),rest=o.filter(x=>x.split!==c.split);
  return (same.length?`<div class="chips">${same.map(x=>`<button class="chip" data-p="copy" data-id="${x.id}">${tx('Copy from')} ${esc(dayLabel(x))}</button>`).join('')}</div>`:'')
   +(rest.length?`<select class="txt" data-pf="copy" aria-label="${tx('Copy from another session')}"><option value="">${tx('Copy from another session')}</option>${rest.map(x=>`<option value="${x.id}">${esc(dayLabel(x))}</option>`).join('')}</select>`:'')}
function doCopy(id){const c=editDay();guard(c.slots.length>0||hasValues([c.id]),tx('The exercises here will be replaced and entered values lost.'),()=>change(()=>copyFrom(id),tx('Copied.')))}
const LOST='Values already entered there will be lost.';
function planClick(a,id,x){
  if(a==='put'){
    const fam=family(x);
    if(!fam.some(v=>inDay(id,v)))change(()=>assign(id,x),`${exName(x)}: ${dayLabel(dayOf(id))} ✓`);
    else guard(dayOf(id).slots.some(s=>fam.includes(s.ex)&&hasValues([id],s.id)),tx(LOST),()=>change(()=>{for(const v of fam)unassign(id,v)}))}
  else if(a==='var'){
    if(!inDay(id,x))change(()=>assign(id,x));
    else guard(dayOf(id).slots.some(s=>s.ex===x&&hasValues([id],s.id)),tx(LOST),()=>change(()=>unassign(id,x)))}
  else if(a==='up'||a==='down')change(()=>move(editDay().slots,id,a==='up'?-1:1));
  else if(a==='del')guard(hasValues([S.edit],id),tx(LOST),()=>change(()=>delSlot(S.edit,id)));
  else if(a==='copy')doCopy(id)}
function planChange(el){
  const id=el.dataset.id,f=el.dataset.pf;
  if(f==='copy'){const v=el.value;el.value='';if(v)doCopy(v)}
  else if(f==='own')nameField(el,()=>S.own[id].name,v=>{S.own[id].name=v});
  else if(f==='muscle')change(()=>setMuscle(id,el.value));
  else if(f==='day'){fDay=el.value;if(fDay)S.edit=fDay;save();render()}}

"use strict";
/* Plane 2, section 2: the exercises of each session */
let finder=false,query='',group='';   // group = the machine opened in the finder
const editDay=()=>dayOf(S.edit);
const pslot=id=>editDay().slots.find(s=>s.id===id);
const KINDS=[['m','Machine',false],['c','Cable',false],['','Free weights',false],['','Bodyweight',true]];
const ownIds=()=>Object.keys(S.own).filter(k=>!S.own[k].gone);
const byName=(a,b)=>a.n.localeCompare(b.n,LOC());
const allEx=()=>[...Object.keys(EX),...ownIds()].map(id=>({id,n:exName(id)})).sort(byName);
const fold=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
/* only what your gym has: chosen machines, free weights, bodyweight */
const named=ids=>[...new Set(ids)].map(id=>({id,n:exName(id)})).sort(byName);
const found=q=>{const w=fold(q).split(/\s+/).filter(Boolean);return named(groups().flatMap(g=>g.exs)).filter(e=>w.every(x=>fold(e.n).includes(x)))};
function addSlot(ex){const s={id:uid(),ex,sets:3,reps:'10',rest:90,alts:[]};editDay().slots.push(s);return s}
function delSlot(id){const c=editDay();c.slots=c.slots.filter(s=>s.id!==id);if(S.cur[c.id])delete S.cur[c.id][id]}
/* an independent copy: later changes to one session never touch the other */
function copyFrom(id){const c=editDay();delete S.cur[c.id];c.slots=clone(dayOf(id).slots).map(s=>({...s,id:uid()}))}
function addOwn(name,kind){const[type,,bw]=KINDS[kind],id='own-'+uid();S.own[id]={name:name.trim(),type,bw,gone:false};return id}
/* '25-50', '25 – 50' and '10' are fine; anything else is null */
const cleanReps=v=>{v=v.replace(/\s/g,'').replace(/[-—]/,'–');return okReps(v)?v:null};
function setField(s,f,v){
  const x=f==='reps'?cleanReps(v):/^\d{1,3}$/.test(v.trim())?+v:null;
  if(x===null||(f==='sets'&&!okInt(x,1,20))||(f==='rest'&&!okInt(x,0,900)))return false;
  s[f]=x;dropUntouched();return true}

const pb=(a,id,label,sign,off)=>`<button class="mini" data-p="${a}" data-id="${id}" aria-label="${esc(label)}"${off?' disabled':''}>${sign}</button>`;
function slotHTML(s,i,n){
  const nm=exName(s.ex),f=(k,l,m)=>`<label>${tx(l)}<input class="txt" data-pf="${k}" data-id="${s.id}" inputmode="${m}" autocomplete="off" value="${esc(s[k])}" aria-label="${esc(nm)}, ${tx(l)}"></label>`;
  return `<section class="card"><div class="line"><h3>${esc(nm)}</h3>${pb('up',s.id,`${nm}: ${tx('move up')}`,'▲',!i)}${pb('down',s.id,`${nm}: ${tx('move down')}`,'▼',i===n-1)}${pb('del',s.id,`${nm}: ${tx('Delete')}`,'✕')}</div>
   <div class="three">${f('sets','Sets','numeric')}${f('reps','Reps','text')}${f('rest','Rest (s)','numeric')}</div></section>`}
const hits=a=>a.map(e=>`<button data-p="take" data-id="${e.id}">${esc(e.n)}</button>`).join('');
/* search finds exercises on all machines; without a search you go machine by machine */
function resultsHTML(){
  if(query.trim()){const r=found(query);return r.length?hits(r):`<p class="meta">${tx('Nothing found. Add it under its device.')}</p>`}
  return groups().map(g=>`<button class="dev" data-p="group" data-id="${g.id}"><b>${esc(g.name)}</b><small>${nEx(g.exs.length)}</small></button>`).join('')
   +`<button class="wide" data-sec="1">+ ${tx('Add device')}</button>`}
function finderHTML(){
  const g=group&&groups().find(x=>x.id===group);
  if(g)return `<button class="link" data-p="ungroup">‹ ${tx('Back')}</button><h2 class="hd">${esc(g.name)}</h2><p class="meta">${tx('Add to')} ${esc(dayLabel(editDay()))}</p><div class="alts">${hits(named(g.exs))||`<p class="meta">${tx('No exercises on this device yet.')}</p>`}</div>
   ${g.id==='other'?'':`<div class="card"><h3>${tx('New exercise')}</h3><div class="own"><input class="txt" id="ownname" maxlength="60" autocomplete="off" placeholder="${tx('Name')}" aria-label="${tx('Name of the exercise')}"><button class="wide" data-p="own">+ ${tx('Create')}</button></div></div>`}`;
  return `<button class="link" data-p="close">‹ ${tx('Back')}</button><h2 class="hd">${tx('Add to')} ${esc(dayLabel(editDay()))}</h2>
   <input class="txt" id="find" type="search" autocomplete="off" placeholder="${tx('Search')}" aria-label="${tx('Search exercise')}" value="${esc(query)}"><div class="alts" id="found">${resultsHTML()}</div>`}
/* same split first: Push 2 offers Push 1 as a button, all other sessions are in the list */
function copyHTML(c){
  const o=sessions().filter(x=>x!==c&&x.slots.length),same=o.filter(x=>x.split===c.split),rest=o.filter(x=>x.split!==c.split);
  return (same.length?`<div class="chips">${same.map(x=>`<button class="chip" data-p="copy" data-id="${x.id}">${tx('Copy from')} ${esc(dayLabel(x))}</button>`).join('')}</div>`:'')
   +(rest.length?`<select class="txt" data-pf="copy" aria-label="${tx('Copy from another session')}"><option value="">${tx('Copy from another session')}</option>${rest.map(x=>`<option value="${x.id}">${esc(dayLabel(x))}</option>`).join('')}</select>`:'')}
function exercisesHTML(){
  const c=editDay();if(!c)return `<p class="empty">${tx('Your cycle has no training day yet.')}</p>${`<button class="finish" data-step="2">${tx('Set up cycle')}</button>`}`;
  if(finder)return finderHTML();
  return `<div class="chips">${sessions().map(x=>`<button class="chip" data-p="day" data-id="${x.id}" aria-pressed="${x===c}">${esc(dayLabel(x))}${x.slots.length?'':' ○'}</button>`).join('')}</div>
   <h2 class="hd">${esc(dayLabel(c))}</h2>${copyHTML(c)}
   ${c.slots.map((s,i)=>slotHTML(s,i,c.slots.length)).join('')||`<p class="empty">${tx('This session has no exercises yet.')}</p>`}
   <button class="finish" data-p="find">+ ${tx('Add exercise')}</button>`}
function doCopy(id){const c=editDay();guard(c.slots.length>0||hasValues([c.id]),tx('The exercises here will be replaced and entered values lost.'),()=>change(()=>copyFrom(id),tx('Copied.')))}
function take(ex){finder=false;query='';group='';change(()=>addSlot(ex),exName(ex)+' ✓')}
function planClick(a,id){
  if(a==='day'){S.edit=id;save();render()}
  else if(a==='up'||a==='down')change(()=>move(editDay().slots,id,a==='up'?-1:1));
  else if(a==='del')guard(hasValues([S.edit],id),tx('Values already entered there will be lost.'),()=>change(()=>delSlot(id)));
  else if(a==='copy')doCopy(id);
  else if(a==='find'){finder=true;query='';group='';render();scrollTo(0,0)}
  else if(a==='close'){finder=false;query='';render()}
  else if(a==='group'){group=id;render();scrollTo(0,0)}
  else if(a==='ungroup'){group='';render();scrollTo(0,0)}
  else if(a==='take')take(id);
  else if(a==='own'){const n=$('#ownname').value,g=group;
    if(!okText(n)||n.trim().length>60){toast(tx('Please enter a name.'));return}
    let made='';if(!commit(()=>{made=addOwn(n,kindFor(g));if(devOf(g))linkEx(g,made);addSlot(made)})){toast(tx(SAVE_FAILED));showWarn();return}
    finder=false;query='';group='';render();toast(exName(made)+' ✓')}}
function planChange(el){
  const id=el.dataset.id,f=el.dataset.pf;
  if(f==='copy'){const v=el.value;el.value='';if(v)doCopy(v);return}
  if(f==='own'){nameField(el,()=>S.own[id].name,v=>{S.own[id].name=v});return}
  if(!editDay()||!pslot(id))return;let ok=true;
  if(!commit(()=>{ok=setField(pslot(id),f,el.value)}))toast(tx(SAVE_FAILED));
  else if(!ok)toast(tx({sets:'Sets: 1 to 20',reps:'Reps: for example 10 or 8-12',rest:'Rest: 0 to 900 seconds'}[f]));
  el.value=pslot(id)[f];showWarn()}
function planInput(el){query=el.value;$('#found').innerHTML=resultsHTML()}

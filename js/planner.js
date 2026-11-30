"use strict";
/* Plane 2: what is inside each split, and own exercises */
let finder=null;                                       // open search: {slot:'' = new exercise, else alternative for that slot}
let query='';
const split_=()=>sessionOf(S.edit);
const pslot=id=>split_().slots.find(s=>s.id===id);
const KINDS=[['m','Machine',false],['c','Cable',false],['','Free weights',false],['','Bodyweight',true]];
const allEx=()=>[...Object.keys(EX),...Object.keys(S.own).filter(k=>!S.own[k].gone)].map(id=>({id,n:exName(id)})).sort((a,b)=>a.n.localeCompare(b.n,LOC()));
const fold=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const found=q=>{const w=fold(q).split(/\s+/).filter(Boolean);return allEx().filter(e=>w.every(x=>fold(e.n).includes(x)))};
function addSlot(ex){const s={id:uid(),ex,sets:3,reps:'10',rest:90,alts:[]};split_().slots.push(s);return s}
function delSlot(id){const p=split_();p.slots=p.slots.filter(s=>s.id!==id);for(const d of daysOf(p.id))if(S.cur[d])delete S.cur[d][id]}
function delAlt(id,ex){const s=pslot(id);s.alts=s.alts.filter(a=>a!==ex)}
function addOwn(name,kind){const[type,,bw]=KINDS[kind],id='own-'+uid();S.own[id]={name:name.trim(),type,bw,gone:false};return id}
const usedIn=ex=>S.splits.filter(p=>p.slots.some(s=>s.ex===ex||s.alts.includes(ex))).map(p=>L10(p.name));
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
   <div class="three">${f('sets','Sets','numeric')}${f('reps','Reps','text')}${f('rest','Rest (s)','numeric')}</div>
   <p class="meta">${tx('If the machine is taken:')}</p><div class="chips">${s.alts.map(a=>`<button class="chip" data-p="delalt" data-id="${s.id}" data-x="${a}" aria-label="${tx('Remove')}: ${esc(exName(a))}">${esc(exName(a))} ✕</button>`).join('')}<button class="chip" data-p="findalt" data-id="${s.id}" aria-label="${esc(nm)}: ${tx('Add alternative')}">+ ${tx('Alternative')}</button></div></section>`}
const resultsHTML=()=>{const r=found(query);return r.length?r.map(e=>`<button data-p="take" data-id="${e.id}">${esc(e.n)}</button>`).join(''):`<p class="meta">${tx('Nothing found. Create your own exercise below.')}</p>`};
const ownForm=()=>`<h3>${tx('Create own exercise')}</h3><div class="own"><input class="txt" id="ownname" maxlength="60" autocomplete="off" placeholder="${tx('Name')}" aria-label="${tx('Name of the exercise')}"><select class="txt" id="ownkind" aria-label="${tx('Kind')}">${KINDS.map((k,i)=>`<option value="${i}">${tx(k[1])}</option>`).join('')}</select><button class="wide" data-p="own">+ ${tx('Create')}</button></div>`;
function finderHTML(){
  const s=finder.slot&&pslot(finder.slot);
  return `<button class="link" data-p="close">‹ ${tx('Back')}</button><h2 class="hd">${s?`${tx('Alternative for')} ${esc(exName(s.ex))}`:`${tx('Add to')} ${esc(L10(split_().name))}`}</h2>
   <input class="txt" id="find" type="search" autocomplete="off" placeholder="${tx('Search')}" aria-label="${tx('Search exercise')}" value="${esc(query)}"><div class="alts" id="found">${resultsHTML()}</div><div class="card">${ownForm()}</div>`}
function planHTML(){
  const p=split_();
  if(p&&finder&&(!finder.slot||pslot(finder.slot)))return finderHTML();
  finder=null;
  const own=Object.keys(S.own).filter(k=>!S.own[k].gone);
  return `<div class="chips">${S.splits.map(q=>`<button class="chip" data-p="split" data-id="${q.id}" aria-pressed="${q.id===S.edit}"><span data-nm="${q.id}">${esc(L10(q.name))}</span></button>`).join('')}<button class="chip" data-c="addsplit">+ ${tx('New split')}</button></div>
   ${p?`<input class="txt big" data-cf="name" data-id="${p.id}" maxlength="60" value="${esc(L10(p.name))}" aria-label="${tx('Name of the split')}">
   ${p.slots.map((s,i)=>slotHTML(s,i,p.slots.length)).join('')||`<p class="empty">${tx('This split has no exercises yet.')}</p>`}
   <button class="finish" data-p="find">+ ${tx('Add exercise')}</button>${S.cycle.some(c=>c.split===p.id)?'':`<p class="meta">${tx('This split is not in your cycle yet.')} <button class="link" data-view="cycle">${tx('Set up cycle')}</button></p>`}`:''}
   ${own.length?`<h2 class="hd">${tx('Own exercises')}</h2>${own.map(k=>`<div class="line"><input class="txt" data-pf="own" data-id="${k}" maxlength="60" value="${esc(S.own[k].name)}" aria-label="${tx('Name of the exercise')}">${pb('delown',k,`${tx('Delete')}: ${S.own[k].name}`,'✕')}</div>`).join('')}`:''}
   <div class="foot"><button class="link" data-p="reset">${tx('Restore default plan')}</button></div>`}
function take(ex){
  const id=finder.slot;finder=null;query='';
  change(()=>{if(!id)addSlot(ex);else{const s=pslot(id);if(s.ex!==ex&&!s.alts.includes(ex))s.alts.push(ex)}},exName(ex)+' ✓')}
function planClick(a,id,x){
  if(a==='split'){S.edit=id;save();render()}
  else if(a==='up'||a==='down')change(()=>move(split_().slots,id,a==='up'?-1:1));
  else if(a==='del')guard(hasValues(daysOf(S.edit),id),()=>change(()=>delSlot(id)));
  else if(a==='delalt')change(()=>delAlt(id,x));
  else if(a==='find'||a==='findalt'){finder={slot:a==='find'?'':id};query='';render();scrollTo(0,0)}
  else if(a==='close'){finder=null;query='';render()}
  else if(a==='take')take(id);
  else if(a==='own'){const n=$('#ownname').value,k=+$('#ownkind').value;
    if(!okText(n.trim())){toast(tx('Please enter a name.'));return}
    let made='';if(!commit(()=>{made=addOwn(n,k)})){render();toast(tx('Saving failed. Your latest changes are not stored.'));return}
    take(made)}
  else if(a==='delown'){const u=usedIn(id);if(u.length){toast(`${tx('Still used in:')} ${u.join(', ')}`);return}
    ask(`${tx('Delete')}: ${exName(id)}? ${tx('Your history stays.')}`,[['yes','Delete'],['no','Cancel']],k=>{if(k==='yes')change(()=>{S.own[id].gone=true})})}
  else if(a==='reset')ask(tx('Replace all splits and the cycle with the default plan? History and own exercises stay. Open workouts are lost.'),[['yes','Restore default plan'],['no','Cancel']],k=>{if(k==='yes')change(()=>{Object.assign(S,defaultPlan());S.cur={};S.done={};S.edit=''})})}
function planChange(el){
  const id=el.dataset.id,f=el.dataset.pf;
  if(f==='own'){nameField(el,()=>S.own[id].name,v=>{S.own[id].name=v});return}
  const s=pslot(id);if(!s)return;let ok=true;
  if(!commit(()=>{ok=setField(pslot(id),f,el.value)}))toast(tx('Saving failed. Your latest changes are not stored.'));
  else if(!ok)toast(tx({sets:'Sets: 1 to 20',reps:'Reps: for example 10 or 8-12',rest:'Rest: 0 to 900 seconds'}[f]));
  el.value=pslot(id)[f];showWarn()}
function planInput(el){query=el.value;$('#found').innerHTML=resultsHTML()}

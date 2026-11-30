"use strict";
/* Plane 1: splits and the cycle. The app prescribes nothing: any splits, any order, any length. */
const change=(fn,msg)=>{const ok=commit(fn);render();if(!ok)toast(tx('Saving failed. Your latest changes are not stored.'));else if(msg)toast(msg)};
/* asks only if entered values would be lost */
const guard=(lossy,fn)=>lossy?ask(tx('Values already entered there will be lost.'),[['yes','Remove anyway'],['no','Cancel']],k=>{if(k==='yes')fn()}):fn();
const daysOf=split=>S.cycle.filter(c=>c.split===split).map(c=>c.id);
const move=(a,id,by)=>{const i=a.findIndex(x=>x.id===id),j=i+by;if(i<0||j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]]};
const numbered=base=>{const names=new Set(S.splits.map(p=>L10(p.name)));if(!names.has(base))return base;let i=2;while(names.has(`${base} ${i}`))i++;return`${base} ${i}`};
function addSplit(){const id=uid();S.splits.push({id,name:numbered(tx('New split')),slots:[]});S.edit=id;return id}
function copySplit(id){const p=sessionOf(id),n=uid();
  S.splits.splice(S.splits.indexOf(p)+1,0,{id:n,name:numbered(L10(p.name).slice(0,55)),slots:p.slots.map(s=>({...clone(s),id:uid()}))});S.edit=n;return n}
function delSplit(id){for(const d of daysOf(id))delete S.cur[d];S.cycle=S.cycle.filter(c=>c.split!==id);S.splits=S.splits.filter(p=>p.id!==id)}
function addDay(split){S.cycle.push({id:uid(),split})}
function delDay(id){delete S.cur[id];
  if(S.pos===id){const n=nextDay(id);if(n)S.pos=n.id}
  S.cycle=S.cycle.filter(c=>c.id!==id)}
function setDay(id,split){const c=S.cycle.find(c=>c.id===id);if(c.split===split)return;delete S.cur[id];delete S.done[id];c.split=split}
function rename(id,v){sessionOf(id).name=v.trim()}

const btn=(a,id,label,sign,off)=>`<button class="mini" data-c="${a}" data-id="${id}" aria-label="${esc(label)}"${off?' disabled':''}>${sign}</button>`;
function cycleHTML(){
  const n=S.cycle.length,t=S.cycle.filter(c=>c.split).length;
  return `<h2 class="hd">${tx('My splits')}</h2>
  ${S.splits.map(p=>{const nm=L10(p.name);return `<div class="card"><input class="txt" data-cf="name" data-id="${p.id}" maxlength="60" value="${esc(nm)}" aria-label="${tx('Name of the split')}">
   <div class="acts"><button class="link" data-go="${p.id}">${p.slots.length} ${tx('exercises')} ›</button><button class="link" data-c="copy" data-id="${p.id}" aria-label="${tx('Duplicate')}: ${esc(nm)}">${tx('Duplicate')}</button><button class="link" data-c="delsplit" data-id="${p.id}" aria-label="${tx('Delete')}: ${esc(nm)}">${tx('Delete')}</button></div></div>`}).join('')}
  <button class="wide" data-c="addsplit">+ ${tx('New split')}</button>
  <h2 class="hd">${tx('My cycle')}</h2><p class="meta">${n?`${t} ${tx('workouts in')} ${n} ${tx('days')}`:tx('Add the first day below.')}</p>
  ${S.cycle.map((c,i)=>`<div class="line"><span class="no">${i+1}</span><select class="txt" data-cf="day" data-id="${c.id}" aria-label="${tx('Day')} ${i+1}"><option value=""${c.split?'':' selected'}>${tx('Rest day')}</option>${S.splits.map(p=>`<option value="${p.id}"${c.split===p.id?' selected':''}>${esc(L10(p.name))}</option>`).join('')}</select>
   ${btn('up',c.id,`${tx('Day')} ${i+1}: ${tx('move up')}`,'▲',!i)}${btn('down',c.id,`${tx('Day')} ${i+1}: ${tx('move down')}`,'▼',i===n-1)}${btn('delday',c.id,`${tx('Day')} ${i+1}: ${tx('Delete')}`,'✕')}</div>`).join('')}
  <p class="meta">${tx('Add a day:')}</p><div class="chips">${S.splits.map(p=>`<button class="chip" data-c="addday" data-id="${p.id}">+ <span data-nm="${p.id}">${esc(L10(p.name))}</span></button>`).join('')}<button class="chip" data-c="addday" data-id="">+ ${tx('Rest day')}</button></div>`}
function cycleClick(a,id){
  if(a==='addsplit')change(addSplit);
  else if(a==='copy')change(()=>copySplit(id));
  else if(a==='delsplit'){const d=daysOf(id);
    ask(`${tx('Delete')}: ${L10(sessionOf(id).name)}? ${tx('Your history stays.')}${d.length?` ${tx('Cycle days removed with it:')} ${d.length}.`:''}${hasValues(d)?' '+tx('Values already entered there will be lost.'):''}`,[['yes','Delete'],['no','Cancel']],k=>{if(k==='yes')change(()=>delSplit(id))})}
  else if(a==='up'||a==='down')change(()=>move(S.cycle,id,a==='up'?-1:1));
  else if(a==='delday')guard(hasValues([id]),()=>change(()=>delDay(id)));
  else if(a==='addday')change(()=>addDay(id||null))}
/* Text fields never re-render: that would swallow the tap on the next button. */
function nameField(el,old,set){
  const v=el.value.trim();if(!okText(v)){el.value=old();toast(tx('Please enter a name.'));return}
  if(v===old())return;
  if(!commit(()=>set(v))){toast(tx('Saving failed. Your latest changes are not stored.'));el.value=old()}
  document.querySelectorAll('[data-nm]').forEach(n=>{const p=sessionOf(n.dataset.nm);if(p)n.textContent=L10(p.name)});
  document.querySelectorAll('select[data-cf=day] option').forEach(o=>{const p=sessionOf(o.value);if(p)o.textContent=L10(p.name)});
  showWarn()}
function cycleChange(el){
  const id=el.dataset.id;
  if(el.dataset.cf==='name')nameField(el,()=>L10(sessionOf(id).name),v=>rename(id,v));
  else{const v=el.value||null;if(hasValues([id])){el.value=S.cycle.find(c=>c.id===id).split||'';guard(true,()=>change(()=>setDay(id,v)))}else change(()=>setDay(id,v))}}

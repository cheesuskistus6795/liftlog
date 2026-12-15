"use strict";
/* Plane 1, splits and the cycle. The app prescribes nothing: any splits, any order, any length. */
const SAVE_FAILED='Saving failed. Your latest changes are not stored.';
const change=(fn,msg)=>{const ok=commit(fn);render();if(!ok)toast(tx(SAVE_FAILED));else if(msg)toast(msg)};
/* asks only if something would be lost */
const guard=(lossy,text,fn)=>lossy?ask(text,[['yes','Remove anyway'],['no','Cancel']],k=>{if(k==='yes')fn()}):fn();
/* v26: the usual splits are ticks: on = the split exists. A split of the person's own counts as one of them
   if its name is one of theirs, in any language, so nothing is doubled. */
const plainName=n=>n.trim().toLowerCase();
const namesOf=p=>(typeof p.name==='string'?[p.name]:Object.values(p.name)).map(plainName);
function presetOf(q){const k=new Set([...Object.values(q.name),...q.also].map(plainName));
  return S.splits.find(p=>p.id===q.id)||S.splits.find(p=>!PRESETS.some(x=>x.id===p.id)&&namesOf(p).some(n=>k.has(n)))}
const isPreset=p=>PRESETS.some(q=>presetOf(q)===p);
const hasFull=()=>!!presetOf(PRESETS[0]);
/* on: removes the split; off: adds it after the usual splits that come before it */
function togglePreset(id){
  const q=PRESETS.find(x=>x.id===id),p=presetOf(q);if(p){delSplit(p.id);return}
  const pos=PRESETS.indexOf(q);let at=0;S.splits.forEach((s,j)=>{const k=PRESETS.findIndex(x=>presetOf(x)===s);if(k>=0&&k<pos)at=j+1});
  S.splits.splice(at,0,{id:q.id,name:{...q.name}})}
const toggleFull=()=>togglePreset(FULL);
/* how far the plan is: the steps of the menu */
const planReady=()=>sessions().length>0;
const exReady=()=>sessions().some(c=>c.slots.length);
/* where the app opens: at the first unfinished step, afterwards always in training */
function home(){S.view=!planReady()?'plan':!exReady()?'ex':'train';if(S.view==='ex')S.sec=1;if(S.view==='plan'&&!S.splits.length)S.step=2}
const hint=k=>exReady()?'':`<p class="meta">${tx(k)}</p>`;
const daysOf=split=>S.cycle.filter(c=>c.split===split).map(c=>c.id);
const move=(a,id,by)=>{const i=a.findIndex(x=>x.id===id),j=i+by;if(i<0||j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]]};
const numbered=base=>{const names=new Set(S.splits.map(p=>L10(p.name)));if(!names.has(base))return base;let i=2;while(names.has(`${base} ${i}`))i++;return`${base} ${i}`};
/* a split nobody has named yet: its automatic name is only shown elsewhere, the field stays empty */
const isAuto=n=>typeof n==='string'&&['New split',...TXT['New split']].some(b=>n===b||(n.startsWith(b+' ')&&/^\d+$/.test(n.slice(b.length+1))));
function addSplit(){const id=uid();S.splits.push({id,name:numbered(tx('New split'))});return id}
function delSplit(id){for(const d of daysOf(id))delDay(d);S.splits=S.splits.filter(p=>p.id!==id);delete S.spare[id]}
/* the first session of a split that had exercises before gets them back; every other session starts empty */
const startSlots=split=>split&&!daysOf(split).length&&S.spare[split]?clone(S.spare[split]):[];
function addDay(split){const id=uid();S.cycle.push({id,split,slots:startSlots(split)});return id}
function delDay(id){delete S.cur[id];
  if(S.pos===id){const n=nextDay(id);if(n)S.pos=n.id}
  S.cycle=S.cycle.filter(c=>c.id!==id)}
function setDay(id,split){const c=dayOf(id);if(c.split===split)return;delete S.cur[id];delete S.done[id];c.slots=[];c.split=null;c.slots=startSlots(split);c.split=split}
function rename(id,v){sessionOf(id).name=v.trim()}
/* text fields never re-render: that would swallow the tap on the next button */
function nameField(el,old,set){
  const v=el.value.trim();if(!okText(v)||v.length>60){el.value=old();toast(tx('Please enter a name.'));return}
  if(v===old())return;
  if(!commit(()=>set(v))){toast(tx(SAVE_FAILED));el.value=old()}
  showWarn()}

const STEPS=['Goal','Split','Cycle'];
/* v33: Basic has no goal; split and cycle are then numbered 1 and 2 */
const steps=()=>`<div class="steps" role="group" aria-label="${tx('Plan')}">${STEPS.map((s,i)=>[s,i+1]).filter(([,n])=>!isBasic()||n>1).map(([s,n],k)=>`<button data-step="${n}" aria-pressed="${S.step===n}"><small>${k+1}</small>${tx(s)}</button>`).join('')}</div>`;
const next=n=>`<button class="finish" data-step="${n}">${tx('Next:')} ${tx(STEPS[n-1])}</button>`;
const btn=(a,id,label,sign,off)=>`<button class="mini" data-c="${a}" data-id="${id}" aria-label="${esc(label)}"${off?' disabled':''}>${sign}</button>`;
const planHTML=()=>steps()+[goalHTML,splitsHTML,cycleHTML][S.step-1]();
/* step 1: the goal. One for the whole app; the coach (coach.js) turns it into sets, reps and rests. */
const restTxt=r=>r.small===r.big?`${r.big}`:`${r.small}–${r.big}`;
const goalLine=g=>[`${g.reps} ${tx('reps')}`,`${g.sets} ${tx('sets')}`,`${tx('rest')} ${restTxt(g.rest)} s`].map(t=>`<span>${t}</span>`).join(' · ');
function goalHTML(){
  const opt=(id,name,line,note)=>{const on=S.goal===id;return `<button class="full goal" data-g="${id}" aria-pressed="${on}"><i aria-hidden="true">${on?'✓':''}</i><span><b>${tx(name)}</b><small>${line}</small>${note?`<small>${tx(note)}</small>`:''}</span></button>`};
  return `<p class="meta">${tx('What do you want to achieve? Sets, reps and rests follow your goal. Rests you chose yourself stay.')}</p><div role="group" aria-label="${tx('Goal')}">`
   +opt('','No goal',tx('Every exercise keeps its own values.'))+GOAL_IDS.map(id=>{const g=GOALS[id];return opt(id,g.name,goalLine(g),g.note)}).join('')+`</div>${next(2)}`}
/* untouched open exercises are rebuilt, so they start with the sets of the new goal; entered values stay */
function setGoal(g){if(!okGoal(g)||g===S.goal)return;change(()=>{S.goal=g;dropUntouched()},tx(g?'Goal set.':'No goal set.'))}
function splitsHTML(){
  const tick=q=>{const on=!!presetOf(q);return `<button class="full" data-c="preset" data-id="${q.id}" role="checkbox" aria-checked="${on}"><i aria-hidden="true">${on?'✓':''}</i>${esc(L10(q.name))}</button>`};
  return hint('How do you want to divide your training?')+`<div class="presets" role="group" aria-label="${tx('Usual splits')}">${PRESETS.map(tick).join('')}</div>`
   +S.splits.filter(p=>!isPreset(p)).map(p=>{const nm=L10(p.name);return `<div class="line"><input class="txt" data-cf="name" data-id="${p.id}" maxlength="60" value="${isAuto(p.name)?'':esc(nm)}" placeholder="${tx('Enter a name')}" autocomplete="off" aria-label="${tx('Name of the split')}">${btn('delsplit',p.id,`${tx('Delete')}: ${nm}`,'✕')}</div>`}).join('')
   +`<button class="wide" data-c="addsplit">+ ${tx('New split')}</button>${S.splits.length?next(3):''}`}
function cycleHTML(){
  const n=S.cycle.length,t=sessions().length;
  return `<p class="meta">${t?`${tx('Training days in the cycle:')} ${t}`:tx('Add the first day below.')}</p>
  ${S.cycle.map((c,i)=>`<div class="line"><span class="no">${i+1}</span><select class="txt" data-cf="day" data-id="${c.id}" aria-label="${tx('Day')} ${i+1}">${S.splits.map(p=>`<option value="${p.id}"${c.split===p.id?' selected':''}>${esc(c.split===p.id?dayLabel(c):L10(p.name))}</option>`).join('')}</select>
   ${btn('up',c.id,`${tx('Day')} ${i+1}: ${tx('move up')}`,'▲',!i)}${btn('down',c.id,`${tx('Day')} ${i+1}: ${tx('move down')}`,'▼',i===n-1)}${btn('delday',c.id,`${tx('Day')} ${i+1}: ${tx('Delete')}`,'✕')}</div>`).join('')}
  <p class="meta">${tx('Add a day:')}</p><div class="chips">${S.splits.map(p=>`<button class="chip" data-c="addday" data-id="${p.id}">+ ${esc(L10(p.name))}</button>`).join('')}</div>${t?`<button class="finish" data-sec="1">${tx('Next:')} ${tx('Exercises')}</button>`:''}`}
const lossOf=id=>{const c=dayOf(id);return c.slots.length>0||hasValues([id])};
const LOSS='The exercises and entered values of this session will be removed.';
function cycleClick(a,id){
  if(a==='preset'){const q=PRESETS.find(x=>x.id===id);if(!q)return;const p=presetOf(q),d=p?daysOf(p.id):[];
    guard(!!p&&(d.length>0||!!(S.spare[p.id]||[]).length),`${tx('Delete')}: ${p?L10(p.name):''}? ${tx('Your history stays.')} ${tx('Sessions removed with it:')} ${d.length}.`,()=>change(()=>togglePreset(id)))}
  else if(a==='addsplit'){let id='';change(()=>{id=addSplit()});const f=$(`[data-cf=name][data-id="${id}"]`);if(f)f.focus()}
  else if(a==='delsplit'){const d=daysOf(id);
    ask(`${tx('Delete')}: ${L10(sessionOf(id).name)}? ${tx('Your history stays.')}${d.length?` ${tx('Sessions removed with it:')} ${d.length}.`:''}`,[['yes','Delete'],['no','Cancel']],k=>{if(k==='yes')change(()=>delSplit(id))})}
  else if(a==='up'||a==='down')change(()=>move(S.cycle,id,a==='up'?-1:1));
  else if(a==='delday')guard(lossOf(id),tx(LOSS),()=>change(()=>delDay(id)));
  else if(a==='addday'){if(sessionOf(id))change(()=>addDay(id))}}
function cycleChange(el){
  const id=el.dataset.id;
  if(el.dataset.cf==='name'&&!el.value.trim()&&isAuto(sessionOf(id).name))el.value='';
  else if(el.dataset.cf==='name')nameField(el,()=>L10(sessionOf(id).name),v=>rename(id,v));
  else{const v=el.value;if(!sessionOf(v))return;const lossy=lossOf(id);if(lossy)el.value=dayOf(id).split||'';guard(lossy,tx(LOSS),()=>change(()=>setDay(id,v)))}}

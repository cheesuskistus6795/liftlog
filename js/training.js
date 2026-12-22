"use strict";
/* Plane 3: training, with the timeline of the cycle on top */
const PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
const dieFace=n=>Array.from({length:9},(_,i)=>`<i class="${PIPS[n].includes(i)?'on':''}"></i>`).join('');
function figHTML(id){const m=exOf(id).scene,n=esc(exName(id));
  return SC[m]?`<button class="figbtn" data-zoom="${m}" data-title="${n}" aria-label="${tx('Enlarge')}: ${n}"><canvas class="fig" width="320" height="320" data-m="${m}"></canvas></button>`:''}
function rowHTML(slot,id,s,i){
  const p=prev(id,i),x=exOf(id),ty=x.type,at=`data-e="${slot.id}" data-i="${i}"`,lab=k=>`aria-label="${esc(exName(id))}, ${tx(k)}, ${tx('set')} ${i+1}"`;
  const g=guess(slot,id,i),c=propose(slot,id,i),cw=(c&&c.w!=='')||(!p&&!!startWeight(id));   // cw: the coach proposes or estimates a weight, shown white
  const inv=b=>b?' aria-invalid="true"':'';
  const sel=ty?`<select ${lab('Add-on')} ${at} data-k="a">${[...new Set(['',...ADDON[ty].map(String),s.a])].map(v=>`<option value="${esc(v)}"${v===s.a?' selected':''}>+${esc(v||0)}</option>`).join('')}</select>`:'';
  return `<div class="row ${s.d?'d':''} ${ty?'':'na'}"><span>${i+1}</span>
   <input inputmode="decimal" autocomplete="off"${cw?' class="sug"':''} ${lab('Weight')} ${at} data-k="w" value="${esc(s.w)}" placeholder="${esc(cw?g.w:(p&&p.w)||(x.bw?'BW':'kg'))}"${inv(num(s.w)===null)}>${sel}
   <input inputmode="numeric" autocomplete="off" ${lab('Reps')} ${at} data-k="r" value="${esc(s.r)}" placeholder="${esc(g.r)}"${inv(reps(s.r)===null||(s.d&&!reps(s.r)))}>
   <button class="ok" data-done="${slot.id}:${i}" aria-pressed="${!!s.d}" ${lab('Done')}>${s.d?'✓':''}</button></div>`}
/* which cards are turned over, and to what: g = graph, t = table. Only for the moment, never saved. */
const turned={};let lastMode='g';
const tkey=slot=>S.pos+':'+slot.id;
const backBody=(slot,id,n,mode)=>`<div class="fh"><h3>${n}</h3><button class="flipbtn" data-turn="${slot.id}" aria-label="${tx('Back to workout')}: ${n}">↺ ${tx('Workout')}</button></div>
   <div class="seg2" role="group" aria-label="${tx('History')}: ${n}">${[['g','Graph'],['t','Table']].map(([m,l])=>`<button data-mode="${m}" data-id="${slot.id}" aria-pressed="${m===mode}">${tx(l)}</button>`).join('')}</div>${backHTML(id,mode,slot.id)}`;
/* looks like plain text; the real select lies invisibly on top of it */
const pauseHTML=(slot,n)=>`<span class="psel"><span aria-hidden="true">${tx('rest')} ${restOf(slot)}s ▾</span><select data-rest="${slot.id}" aria-label="${n}: ${tx('rest')}"><option value=""${slot.pause?'':' selected'}>${tx('Standard')} (${REST}s)</option>${PAUSES.map(p=>`<option value="${p}"${slot.pause===p?' selected':''}>${p}s</option>`).join('')}</select></span>`;
function pauseChange(el){const id=el.dataset.rest,day=S.pos,v=+el.value;change(()=>setPause(day,id,v))}
/* which card has its tools open; only for the moment */
let tools='';
function toolsHTML(slot,n){
  const a=curSession().slots,i=a.indexOf(slot),b=(k,l,s,off)=>`<button class="mini" data-w="${k}" data-id="${slot.id}" aria-label="${esc(`${n}: ${l}`)}"${off?' disabled':''}>${s}</button>`;
  return `<div class="tools" role="group" aria-label="${esc(n)}">${b('up',tx('move up'),'▲',!i)}${b('down',tx('move down'),'▼',i===a.length-1)}<button class="chip" data-w="dup" data-id="${slot.id}">${tx('Duplicate exercise')}</button><button class="chip" data-w="${entry(slot).skip?'unskip':'skip'}" data-id="${slot.id}">${tx(entry(slot).skip?'Do it after all':'Skip for today')}</button>${warmBtn(isWarm(activeEx(slot,entry(slot))),`data-w="warm" data-id="${slot.id}"`,esc(`${n}: ${tx('Warm-up')}`))}<button class="chip" data-w="rem" data-id="${slot.id}">${tx('Remove exercise')}</button></div>`}
const versHTML=(slot,en)=>{const f=famOf(slot.ex);return f.length<2||en.alt?'':`<div class="vers" role="group" aria-label="${tx('Version')}: ${esc(cardName(baseOf(slot.ex)))}">${f.map(v=>`<button data-ver="${v}" data-id="${slot.id}" aria-pressed="${v===slot.ex}">${tx(VLABELS[v])}</button>`).join('')}</div>`};
/* Folding. Open by themselves: the first unfinished card and every started one (a set ticked or a value typed),
   so two exercises done in turns both stay open. Finished and untouched upcoming cards fold.
   opened / foldShut = cards opened / folded by hand; only for the moment. A card with a wrong value never folds. */
const opened=new Set(),foldShut=new Set();
const firstTodo=()=>{const s=curSession().slots.find(s=>{const en=entry(s);return !complete(en)&&!en.skip});return s?s.id:''};
const badIn=en=>en.sets.some(s=>num(s.w)===null||reps(s.r)===null);
function cardOpen(slot){
  const en=entry(slot),k=tkey(slot);if(opened.has(k))return true;if(en.skip)return false;if(badIn(en))return true;if(foldShut.has(k))return false;
  return !complete(en)&&(en.sets.some(filled)||slot.id===firstTodo())}
/* v35: when a card is finished it folds, finished cards opened to look fold again, and the next unfinished card
   after it opens (from the top if none is left below), also when it was folded by hand */
function foldDone(slot){const a=curSession().slots,i=a.findIndex(s=>s.id===slot.id),todo=s=>{const en=entry(s);return !complete(en)&&!en.skip};
  for(const s of a)if(complete(entry(s))){opened.delete(tkey(s));foldShut.delete(tkey(s))}
  const nx=[...a.slice(i+1),...a.slice(0,i)].find(todo);
  if(nx&&!cardOpen(nx))opened.add(tkey(nx))}
const foldedHTML=(slot,en,n)=>{const all=en.sets.length,done=en.sets.filter(s=>s.d).length,full=complete(en);
  if(en.skip)return `<div class="xf folded skipd" data-slot="${slot.id}"><h2><button class="foldbtn" data-fold="${slot.id}" aria-expanded="false"><i aria-hidden="true">⤼</i><span>${n}</span><small>${tx('Skipped')}</small><i aria-hidden="true">▾</i></button></h2></div>`;
  return `<div class="xf folded${full?'':' todo'}" data-slot="${slot.id}"><h2><button class="foldbtn" data-fold="${slot.id}" aria-expanded="false">${full?'<i aria-hidden="true">✓</i>':''}<span>${n}</span><small>${!full&&done?done+'/':''}${all} ${all===1?tx('set'):tx('sets')}</small><i aria-hidden="true">▾</i></button></h2></div>`};
function toggleFold(id){const slot=slotOf(id),k=tkey(slot);
  if(cardOpen(slot)){opened.delete(k);if(cardOpen(slot))foldShut.add(k)}else{foldShut.delete(k);if(!cardOpen(slot))opened.add(k)}
  delete turned[k];if(tools===id)tools='';render();const f=$(`[data-fold="${id}"]`);if(f)f.focus({preventScroll:true})}
function cardHTML(slot){
  const en=entry(slot),id=activeEx(slot,en),n=esc(exName(id)),ty=exOf(id).type,mode=turned[tkey(slot)],fam=!en.alt&&famOf(id).length>1,title=fam?esc(cardName(baseOf(id))):n,open=tools===slot.id,full=complete(en);
  /* v39: the chosen version, small after the title */
  const vl=fam?tx(VLABELS[id]):'',vt=vl?` <small class="vlab">${esc(vl)}</small>`:'';
  if(!cardOpen(slot))return foldedHTML(slot,en,n);
  return `<div class="xf${mode?' on':''}" data-slot="${slot.id}"><div class="xi"><section class="ex xa"${mode?' inert':''}>${en.skip?`<p class="skipnote">${tx('Skipped today. It is not saved.')} <button class="chip" data-w="unskip" data-id="${slot.id}">${tx('Do it after all')}</button></p>`:''}<div class="top"><div><h2>${badIn(en)?title+vt:`<button class="ttl" data-fold="${slot.id}" aria-expanded="true" aria-label="${title}${vl?' '+esc(vl):''}: ${tx('Collapse')}">${title}${vt}</button>`}${en.alt?`<span class="tag">${tx('Swapped')}</span>`:''}${isWarm(id)?`<span class="tag">${tx('Warm-up')}</span>`:''}</h2>
   <p class="meta">${tx(muscleOf(id))} · ${nrOf(id)?esc(nrOf(id))+' · ':''}${pauseHTML(slot,n)}</p>
   ${isBasic()?'':`<button class="dbtn" data-roll="${slot.id}" aria-label="${tx('Roll the dice')}: ${n}"><span class="die" data-die="${slot.id}">${dieFace(en.dice||5)}</span><span>${en.dice?`${en.dice} ${tx('sets')}`:tx('Roll the dice')}</span></button>`}</div>${figHTML(id)}</div>${isBasic()?'':versHTML(slot,en)}
   <div class="cols ${ty?'':'na'}"><span></span><span>${ty?tx('Stack (kg)'):exOf(id).total?tx('Total weight (kg)'):tx('Weight (kg)')}</span>${ty?`<span>${tx('Add-on')}</span>`:''}<span>${tx('Reps')}${goalOf()?`<small class="aim"> (${repsOf({...slot,ex:id})})</small>`:''}</span><span></span></div>${en.sets.map((s,i)=>rowHTML(slot,id,s,i)).join('')}
   <div class="acts"><button class="link" data-add="${slot.id}">${tx('Add set')}</button><button class="link" data-rem="${slot.id}">${tx('Remove set')}</button>
   <button class="link" data-turn="${slot.id}" aria-label="${tx('History')}: ${n}">↻ ${tx('History')}</button><button class="link more" data-tools="${slot.id}" aria-expanded="${open}" aria-label="${esc(tx('More'))}: ${n}">⋯</button></div>${open?toolsHTML(slot,exName(id)):''}</section>
   <section class="ex xb"${mode?'':' inert'}>${backBody(slot,id,n,mode||lastMode)}</section></div></div>`}
function turn(id){
  const slot=slotOf(id),k=tkey(slot),box=$(`.xf[data-slot="${id}"]`),on=!turned[k];
  if(on)turned[k]=lastMode;else delete turned[k];
  if(on)showBack(slot,box);
  box.classList.toggle('on',on);box.querySelector('.xa').inert=on;box.querySelector('.xb').inert=!on;
  box.querySelector((on?'.xb':'.xa')+' [data-turn]').focus({preventScroll:true})}
function showBack(slot,box){const x=activeEx(slot,entry(slot));box.querySelector('.xb').innerHTML=backBody(slot,x,esc(exName(x)),turned[tkey(slot)])}
function setMode(m,id){
  const slot=slotOf(id),box=$(`.xf[data-slot="${id}"]`);lastMode=m;turned[tkey(slot)]=m;showBack(slot,box);
  box.querySelector(`.xb [data-mode="${m}"]`).focus({preventScroll:true})}
/* done = ticked this round; missed = before the chosen day and not done */
function timelineHTML(){
  const at=S.cycle.findIndex(c=>c.id===S.pos);
  return `<div class="tl" id="tline" role="group" aria-label="${tx('Cycle')}">${S.cycle.map((c,i)=>{
    const no=`<small>${tx('Day')} ${i+1}</small>`;
    if(!c.split)return `<span class="tday rest">${no}<b>${tx('Rest day')}</b></span>`;
    const st=S.done[c.id]?'Done':i<at?'Missed':'';
    return `<button class="tday" data-day="${c.id}" aria-pressed="${c.id===S.pos}">${no}<b>${st?`<i aria-hidden="true">${st==='Done'?'✓':'○'}</i> `:''}${esc(dayLabel(c))}</b>${st?`<span class="vh">, ${tx(st)}</span>`:''}</button>`}).join('')}</div>`}
function trainHTML(){
  if(!S.pos)return `<p class="empty">${tx('Your cycle has no training day yet.')}</p><button class="finish" data-step="3">${tx('Set up cycle')}</button>`;
  const p=curSession();
  if(!p.slots.length)return timelineHTML()+`<p class="empty">${tx('This session has no exercises yet.')}</p><button class="finish" data-sec="1">${tx('Add exercises')}</button>`;
  if(arrange&&p.slots.length>1)return timelineHTML()+arrangeHTML();
  return timelineHTML()+(p.slots.length>1?orderBtn('data-arr'):'')+`<div class="grid">${p.slots.map(cardHTML).join('')}</div><button class="finish" data-finish>${tx('Finish workout')}</button>`}
const rolling={};
function rollDice(id){
  const slot=slotOf(id),day=S.pos,key=day+':'+id;if(!slot||rolling[key])return;rolling[key]=1;
  const n=FACES[rnd(FACES.length)],die=$(`[data-die="${id}"]`);
  const done=()=>{delete rolling[key];const p=splitAt(day);if(!p||!p.slots.some(s=>s.id===id))return;   // removed meanwhile
    applyDice(slot,n,day);save();render();toast(exName(activeEx(slot,entry(slot,day)))+': '+n+' '+tx('sets'))};
  if(!die||RM){done();return}
  die.classList.add('roll');let k=0;const t=setInterval(()=>{die.innerHTML=dieFace([3,4,5,6,1,2][k++%6])},70);
  setTimeout(()=>{clearInterval(t);die.innerHTML=dieFace(n);setTimeout(done,350)},650)}
function setMetric(m,id){
  const slot=slotOf(id),box=$(`.xf[data-slot="${id}"]`);metric=m;showBack(slot,box);
  box.querySelector(`.xb [data-metric="${m}"]`).focus({preventScroll:true})}
/* switching the version of an exercise that already has values: nothing is lost without asking */
function pickVersion(id,v){
  const slot=slotOf(id),day=S.pos;if(slot.ex===v)return;
  if(!hasValues([day],id)){change(()=>setVersion(day,id,v));return}
  ask(tx('This exercise already has values for the other version.'),[['dup','Add as second exercise'],['drop','Discard values'],['no','Cancel']],k=>{
    if(k==='dup')change(()=>duplicate(day,id,v));else if(k==='drop')change(()=>setVersion(day,id,v))})}
function toolClick(a,id){
  const day=S.pos,slot=slotOf(id),show=x=>{const el=$(`.xf[data-slot="${x}"]`);if(el)el.scrollIntoView({block:'nearest'})};
  if(a==='up'||a==='down'){change(()=>move(dayOf(day).slots,id,a==='up'?-1:1));show(id)}
  /* v38: a warm-up is marked on its card in the workout too, in Basic as well; it counts for the whole card */
  else if(a==='warm'){const k=baseOf(activeEx(slot,entry(slot))),on=!isWarm(k);change(()=>{S.warm=S.warm.filter(x=>x!==k);if(on)S.warm.push(k)},tx(on?'Marked as warm-up.':'No longer a warm-up.'));const b=$(`[data-w=warm][data-id="${id}"]`);if(b)b.focus({preventScroll:true})}
  else if(a==='skip'||a==='unskip'){const k=tkey(slot),on=a==='skip';tools='';delete turned[k];foldShut.delete(k);
    if(on)opened.delete(k);
    change(()=>{const en=entry(slot);if(on)en.skip=true;else delete en.skip},tx(on?'Skipped for today.':'Back in the workout.'));
    const f=$(`[data-fold="${id}"]`);
    const nx=firstTodo();if(on&&nx&&nx!==id){const el=$(`.xf[data-slot="${nx}"]`);if(el)el.scrollIntoView({block:'nearest'})}
    if(f)f.focus({preventScroll:true})}
  else if(a==='dup'){let n=null;tools='';change(()=>{n=duplicate(day,id)},tx('Exercise duplicated.'));if(n)show(n.id)}
  else if(a==='rem')guard(true,`${tx('Remove from this session')}: ${exName(activeEx(slot,entry(slot)))}? ${tx('Your history stays.')}${hasValues([day],id)?' '+tx(LOST):''}`,()=>{tools='';opened.delete(day+':'+id);foldShut.delete(day+':'+id);delete turned[day+':'+id];change(()=>delSlot(day,id),tx('Exercise removed.'))})}

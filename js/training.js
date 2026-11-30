"use strict";
/* Plane 3: training */
const PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
const dieFace=n=>Array.from({length:9},(_,i)=>`<i class="${PIPS[n].includes(i)?'on':''}"></i>`).join('');
function figHTML(id){const m=EX[id].scene,n=esc(exName(id));
  return SC[m]?`<button class="figbtn" data-zoom="${m}" data-title="${n}" aria-label="${tx('Enlarge')}: ${n}"><canvas class="fig" width="320" height="320" data-m="${m}"></canvas></button>`:''}
function rowHTML(slot,id,s,i){
  const p=prev(id,i),ty=EX[id].type,at=`data-e="${slot.ex}" data-i="${i}"`,lab=k=>`aria-label="${esc(exName(id))}, ${tx(k)}, ${tx('set')} ${i+1}"`;
  const inv=b=>b?' aria-invalid="true"':'';
  const sel=ty?`<select ${lab('Add-on')} ${at} data-k="a">${[...new Set(['',...ADDON[ty].map(String),s.a])].map(v=>`<option value="${esc(v)}"${v===s.a?' selected':''}>+${esc(v||0)}</option>`).join('')}</select>`:'';
  return `<div class="row ${s.d?'d':''} ${ty?'':'na'}"><span>${i+1}</span>
   <input inputmode="decimal" autocomplete="off" ${lab('Weight')} ${at} data-k="w" value="${esc(s.w)}" placeholder="${esc((p&&p.w)||(EX[id].bw?'BW':'kg'))}"${inv(num(s.w)===null)}>${sel}
   <input inputmode="numeric" autocomplete="off" ${lab('Reps')} ${at} data-k="r" value="${esc(s.r)}" placeholder="${esc((p&&p.r)||defReps(slot))}"${inv(reps(s.r)===null||(s.d&&!reps(s.r)))}>
   <button class="ok" data-done="${slot.ex}:${i}" aria-pressed="${s.d}" ${lab('Done')}>${s.d?'✓':''}</button></div>`}
function cardHTML(slot){
  const en=entry(slot),id=activeEx(slot,en),n=esc(exName(id)),ty=EX[id].type;
  const alts=en.open?`<div class="alts">${[slot.ex,...slot.alts].map(a=>`<button data-pick="${slot.ex}" data-id="${a}" aria-pressed="${a===id}">${esc(exName(a))}${a===slot.ex?' '+tx('(original)'):''}</button>`).join('')}</div>`:'';
  return `<section class="ex" data-slot="${slot.ex}"><div class="top"><div><h2>${n}${en.alt?`<span class="tag">${tx('Swapped')}</span>`:''}</h2>
   <p class="meta">${en.sets.length} × ${slot.reps} ${tx('reps')} · ${tx('rest')} ${slot.rest}s</p>
   <button class="dbtn" data-roll="${slot.ex}" aria-label="${tx('Roll the dice')}: ${n}"><span class="die" data-die="${slot.ex}">${dieFace(en.dice||5)}</span><span>${en.dice?`${en.dice} ${tx('sets')}`:tx('Roll the dice')}</span></button></div>${figHTML(id)}</div>
   <div class="cols ${ty?'':'na'}"><span></span><span>${ty?tx('Stack (kg)'):tx('Weight (kg)')}</span>${ty?`<span>${tx('Add-on')}</span>`:''}<span>${tx('Reps')}</span><span></span></div>${en.sets.map((s,i)=>rowHTML(slot,id,s,i)).join('')}
   <div class="acts"><button class="link" data-add="${slot.ex}">${tx('Add set')}</button><button class="link" data-rem="${slot.ex}">${tx('Remove set')}</button>
   <button class="link" data-swap="${slot.ex}" aria-expanded="${!!en.open}">${en.open?tx('Close'):tx('Machine taken? Swap')}</button></div>${alts}</section>`}
function trainHTML(){
  return `<div class="sessions">${getPlan().map(p=>`<button data-sess="${p.id}" aria-pressed="${p.id===S.session}">${esc(L10(p.name))}<small>${p.slots.length} ${tx('exercises')}</small></button>`).join('')}</div>
   <div class="grid">${curSession().slots.map(cardHTML).join('')}</div><button class="finish" data-finish>${tx('Finish workout')}</button>`}
const rolling={};
function rollDice(id){
  if(rolling[id])return;const slot=slotOf(id),sess=S.session;if(!slot)return;rolling[id]=1;
  const n=FACES[rnd(FACES.length)],die=$(`[data-die="${id}"]`);
  const done=()=>{delete rolling[id];applyDice(slot,n,sess);save();render();toast(exName(activeEx(slot,entry(slot,sess)))+': '+n+' '+tx('sets'))};
  if(!die||RM){done();return}
  die.classList.add('roll');let k=0;const t=setInterval(()=>{die.innerHTML=dieFace([3,4,5,6,1,2][k++%6])},70);
  setTimeout(()=>{clearInterval(t);die.innerHTML=dieFace(n);setTimeout(done,350)},650)}

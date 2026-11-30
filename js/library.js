"use strict";
/* Plane 2, section 2: overview of all assigned exercises */
let fSplit='',fDay='';                                 // filter: split and session; only for the moment
const usedIn=ex=>sessions().filter(c=>c.slots.some(s=>s.ex===ex));
const kindOf=id=>{const x=exOf(id);return tx(x.type==='m'?'Machine':x.type==='c'?'Cable':x.bw?'Bodyweight':'Free weights')};
/* own exercises that no session uses any more are listed last, so they can be deleted */
function libraryList(split){
  const all=new Set(sessions().flatMap(c=>c.slots.map(s=>s.ex))),of=sessions().filter(c=>!split||c.split===split);
  return{used:[...new Set(of.flatMap(c=>c.slots.map(s=>s.ex)))].sort(byMuscle),idle:ownIds().filter(i=>!all.has(i)).sort(byMuscle)}}
const pb=(a,id,label,sign,off)=>`<button class="mini" data-p="${a}" data-id="${id}" aria-label="${esc(label)}"${off?' disabled':''}>${sign}</button>`;
function libCard(id){
  const u=usedIn(id),n=exName(id),own=has(S.own,id);
  const name=own?`<input class="txt" data-pf="own" data-id="${id}" maxlength="60" value="${esc(n)}" aria-label="${tx('Name of the exercise')}">`:`<h2>${esc(n)}</h2>`;
  const del=own&&!u.length?`<button class="link" data-l="del" data-id="${id}" aria-label="${tx('Delete')}: ${esc(n)}">${tx('Delete')}</button>`:'';
  return `<section class="ex" data-lib="${id}"><div class="top"><div>${name}<p class="meta">${tx(muscleOf(id))} · ${kindOf(id)}</p>
   <div class="chips">${u.map(c=>`<button class="chip" data-goday="${c.id}" aria-label="${esc(n)}: ${esc(dayLabel(c))}">${esc(dayLabel(c))}</button>`).join('')}</div>${del}</div>${figHTML(id)}</div></section>`}
/* one session in training order */
function orderHTML(c){
  const n=c.slots.length;
  return copyHTML(c)+(n?`<div class="list">${c.slots.map((s,i)=>{const nm=exName(s.ex);return `<section class="ex" data-ord="${s.id}"><div class="top"><div><h2>${esc(nm)}</h2><p class="meta">${tx(muscleOf(s.ex))}</p><div class="line">${pb('up',s.id,`${nm}: ${tx('move up')}`,'▲',!i)}${pb('down',s.id,`${nm}: ${tx('move down')}`,'▼',i===n-1)}${pb('del',s.id,`${nm}: ${tx('Remove')}`,'✕')}</div></div>${figHTML(s.ex)}</div></section>`}).join('')}</div>`
   :`<p class="empty">${tx('This session has no exercises yet.')}</p>`)+`<button class="finish" data-sec="1">${tx('Add exercises')}</button>`}
function libraryHTML(){
  if(fDay&&!sessions().some(c=>c.id===fDay))fDay='';
  if(fSplit&&!sessionOf(fSplit))fSplit='';
  const chip=(id,n)=>`<button class="chip" data-f="${id}" aria-pressed="${!fDay&&fSplit===id}">${esc(n)}</button>`;
  const bar=`<div class="chips">${chip('',tx('All'))}${S.splits.map(p=>chip(p.id,L10(p.name))).join('')}</div>
   <select class="txt" data-pf="day" aria-label="${tx('Choose session')}"><option value="">${tx('Session: all')}</option>${sessions().map(c=>`<option value="${c.id}"${c.id===fDay?' selected':''}>${esc(dayLabel(c))}</option>`).join('')}</select>`;
  if(fDay)return bar+orderHTML(dayOf(fDay));
  const{used,idle}=libraryList(fSplit),g=list=>`<div class="grid">${list.map(libCard).join('')}</div>`;
  return bar+(used.length?MUSCLES.map(m=>{const l=used.filter(i=>muscleOf(i)===m);return l.length?`<h2 class="hd">${tx(m)}</h2>${g(l)}`:''}).join('')
   :`<p class="empty">${tx('Assign exercises to your sessions and they appear here.')}</p><button class="finish" data-sec="1">${tx('Add exercises')}</button>`)
   +(idle.length&&!fSplit?`<h2 class="hd">${tx('Not used')}</h2>${g(idle)}`:'')}
function libClick(a,id){if(a==='del')ask(`${tx('Delete')}: ${exName(id)}? ${tx('Your history stays.')}`,[['yes','Delete'],['no','Cancel']],k=>{if(k==='yes')change(()=>{S.own[id].gone=true;for(const d of S.devices)d.exs=d.exs.filter(e=>e!==id)})})}

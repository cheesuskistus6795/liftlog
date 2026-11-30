"use strict";
/* Plane 2, section 2: overview of all assigned exercises */
let fSplit='',fNo=0,fOrder=false;                    // filter: split, session number (0 = all), order view; only for the moment
const usedIn=ex=>sessions().filter(c=>c.slots.some(s=>s.ex===ex));
const kindOf=id=>{const x=exOf(id);return tx(x.type==='m'?'Machine':x.type==='c'?'Cable':x.bw?'Bodyweight':'Free weights')};
const numOf=c=>S.cycle.filter(x=>x.split===c.split).indexOf(c)+1;
const maxNo=split=>Math.max(0,...sessions().filter(c=>!split||c.split===split).map(numOf));
const inFilter=(split,no)=>sessions().filter(c=>(!split||c.split===split)&&(!no||numOf(c)===no));
/* what the filter shows: without any filter everything your gym offers, otherwise what is assigned there */
function libraryList(split,no){
  const used=new Set(inFilter(split,no).flatMap(c=>c.slots.map(s=>s.ex)));
  if(!split&&!no)for(const e of groups().flatMap(g=>g.exs))if(!family(e).some(v=>used.has(v)))used.add(e);
  return[...used].sort(byMuscle)}
/* the one session the filter points at, if it does */
const theDay=()=>{const a=fSplit?inFilter(fSplit,fNo):[];return a.length===1?a[0]:null};
const pb=(a,id,label,sign,off)=>`<button class="mini" data-p="${a}" data-id="${id}" aria-label="${esc(label)}"${off?' disabled':''}>${sign}</button>`;
function libCard(id){
  const u=usedIn(id),own=has(S.own,id),n=u.length?exName(id):cardName(id);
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
  if(fSplit&&!sessionOf(fSplit))fSplit='';
  const top=maxNo(fSplit);if(top<2||fNo>top)fNo=0;
  const chip=(id,n)=>`<button class="chip" data-f="${id}" aria-pressed="${fSplit===id}">${esc(n)}</button>`,no=n=>`<button class="chip" data-no="${n}" aria-pressed="${fNo===n}" aria-label="${tx('Session')} ${n||tx('All')}">${n||tx('All')}</button>`;
  const bar=`<div class="chips">${chip('',tx('All'))}${S.splits.map(p=>chip(p.id,L10(p.name))).join('')}</div>`
   +(top>1?`<div class="chips nos" role="group" aria-label="${tx('Session')}"><span>${tx('Session')}</span>${no(0)}${Array.from({length:top},(_,i)=>no(i+1)).join('')}</div>`:'');
  const day=theDay();
  if(day&&(fNo||fOrder)){S.edit=day.id;return bar+orderHTML(day)}
  const list=libraryList(fSplit,fNo),g=l=>`<div class="grid">${l.map(libCard).join('')}</div>`;
  return bar+(day?`<button class="wide" data-order>${tx('Order and copy')}</button>`:'')
   +(list.length?MUSCLES.map(m=>{const l=list.filter(i=>muscleOf(i)===m);return l.length?`<h2 class="hd">${tx(m)}</h2>${g(l)}`:''}).join('')
   :`<p class="empty">${tx('Assign exercises to your sessions and they appear here.')}</p><button class="finish" data-sec="1">${tx('Add exercises')}</button>`)}
function libClick(a,id){if(a==='del')ask(`${tx('Delete')}: ${exName(id)}? ${tx('Your history stays.')}`,[['yes','Delete'],['no','Cancel']],k=>{if(k==='yes')change(()=>{S.own[id].gone=true;for(const d of S.devices)d.exs=d.exs.filter(e=>e!==id)})})}

"use strict";
/* Plane 2, section 2: overview of all assigned exercises */
let fSplit='',fNo=0,fOrder=false;                    // filter: split, session number (0 = all), order view; only for the moment
const numOf=c=>S.cycle.filter(x=>x.split===c.split).indexOf(c)+1;
const maxNo=split=>splitDays(split).length;
const inFilter=(split,no)=>sessions().filter(c=>(!split||c.split===split)&&(!no||numOf(c)===no));
/* what the filter shows: without any filter everything your gym offers, otherwise what is assigned there */
function libraryList(split,no){
  const used=new Set(inFilter(split,no).flatMap(c=>c.slots.map(s=>baseOf(s.ex))));
  if(!split&&!no)for(const e of groups().flatMap(g=>g.exs))used.add(baseOf(e));
  return[...used].sort(byMuscle)}
/* the one session the filter points at, if it does */
const theDay=()=>{const a=fSplit?inFilter(fSplit,fNo):[];return a.length===1?a[0]:null};
const pb=(a,id,label,sign,off)=>`<button class="mini" data-p="${a}" data-id="${id}" aria-label="${esc(label)}"${off?' disabled':''}>${sign}</button>`;
/* a box opens and closes; with a filter everything starts open, without one closed */
const mOpen=new Set(),mShut=new Set();
const isOpen=m=>fSplit?!mShut.has(m):mOpen.has(m);
const boxHTML=(key,title,list,open,body)=>{const k=list.filter(e=>usedFam(e).length).length;
  return `<section class="box${open?' on':''}" data-box="${key}"><button class="boxh" data-m="${key}" aria-expanded="${open}">${list.length?mini3D(list[0]):'<span class="g3"></span>'}<span class="grow"><b>${esc(title)}</b><small>${nEx(list.length)}${k?` · ${k} ${tx('assigned')}`:''}</small></span><i aria-hidden="true">${open?'▾':'▸'}</i></button>${open?`<div class="boxb">${body()}</div>`:''}</section>`};
/* one session in training order, in the same look */
function orderHTML(c){
  const n=c.slots.length;
  return copyHTML(c)+(n?`<section class="box on"><div class="boxh"><span class="grow"><b>${esc(dayLabel(c))}</b><small>${nEx(n)}</small></span></div><div class="boxb">${c.slots.map((s,i)=>{const nm=exName(s.ex);return `<div class="exrow" data-ord="${s.id}"><div class="rowtop">${figHTML(s.ex)||'<span class="fig0" aria-hidden="true"></span>'}<div class="grow"><h3>${esc(nm)}</h3><p class="meta">${tx(muscleOf(s.ex))}</p></div></div><div class="line ord">${pb('up',s.id,`${nm}: ${tx('move up')}`,'▲',!i)}${pb('down',s.id,`${nm}: ${tx('move down')}`,'▼',i===n-1)}${pb('del',s.id,`${nm}: ${tx('Remove')}`,'✕')}</div></div>`}).join('')}</div></section>`
   :`<p class="empty">${tx('This session has no exercises yet.')}</p>`)+`<button class="finish" data-sec="1">${tx('Add exercises')}</button>`}
function libraryHTML(){
  if(fSplit&&!sessionOf(fSplit))fSplit='';
  const top=fSplit?maxNo(fSplit):0;if(top<2||fNo>top)fNo=0;
  const chip=(id,n)=>`<button class="chip" data-f="${id}" aria-pressed="${fSplit===id}">${esc(n)}</button>`,no=n=>`<button class="chip" data-no="${n}" aria-pressed="${fNo===n}" aria-label="${tx('Session')} ${n||tx('All')}">${n||tx('All')}</button>`;
  const bar=`<div class="chips">${chip('',tx('All'))}${S.splits.map(p=>chip(p.id,L10(p.name))).join('')}</div>`
   +(top>1?`<div class="chips nos" role="group" aria-label="${tx('Session')}"><span>${tx('Session')}</span>${no(0)}${Array.from({length:top},(_,i)=>no(i+1)).join('')}</div>`:'');
  const day=theDay();
  if(day&&(fNo||fOrder)){S.edit=day.id;return bar+orderHTML(day)}
  const list=libraryList(fSplit,fNo);
  return bar+(day?`<button class="wide" data-order>${tx('Order and copy')}</button>`:'')
   +(list.length?MUSCLES.map(m=>{const l=list.filter(i=>muscleOf(i)===m);return l.length?boxHTML(m,tx(m),l,isOpen(m),()=>l.map(exRow).join('')):''}).join('')
   :`<p class="empty">${tx('Assign exercises to your sessions and they appear here.')}</p><button class="finish" data-sec="1">${tx('Add exercises')}</button>`)}
function libClick(a,id){if(a==='del')ask(`${tx('Delete')}: ${exName(id)}? ${tx('Your history stays.')}`,[['yes','Delete'],['no','Cancel']],k=>{if(k==='yes')change(()=>{S.own[id].gone=true;for(const d of S.devices)d.exs=d.exs.filter(e=>e!==id)})})}

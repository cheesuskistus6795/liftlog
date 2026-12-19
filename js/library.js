"use strict";
/* Plane 2, section 1: overview of all assigned exercises */
let fPick=false;                                      // choosing the session whose order is to change
let fSplit='',fNo=0,fOrder=false;                    // filter: split, session number (0 = all), order view; only for the moment
const numOf=c=>S.cycle.filter(x=>x.split===c.split).indexOf(c)+1;
const maxNo=split=>splitDays(split).length;
const inFilter=(split,no)=>sessions().filter(c=>(!split||c.split===split)&&(!no||numOf(c)===no));
/* what the filter shows: without any filter the whole catalogue, otherwise what is assigned there */
function libraryList(split,no){
  const used=new Set(inFilter(split,no).flatMap(c=>c.slots.map(s=>baseOf(s.ex))));
  if(!split&&!no)for(const e of[...Object.keys(EX),...groups().flatMap(g=>g.exs)])used.add(baseOf(e));
  return[...used].sort(byMuscle)}
/* the one session the filter points at, if it does */
const theDay=()=>{const a=fSplit?inFilter(fSplit,fNo):[];return a.length===1?a[0]:null};
const pb=(a,id,label,sign,off)=>`<button class="mini" data-p="${a}" data-id="${id}" aria-label="${esc(label)}"${off?' disabled':''}>${sign}</button>`;
/* a box opens and closes; with a filter everything starts open, without one closed */
const mOpen=new Set(),mShut=new Set();
const isOpen=m=>fSplit?!mShut.has(m):mOpen.has(m);
const boxHTML=(key,title,list,open,body,fixed)=>{const k=list.filter(e=>usedFam(e).length).length;
  return `<section class="box${open?' on':''}" data-box="${key}"><button class="boxh" data-m="${key}" aria-expanded="${open}"${fixed?' disabled':''}>${list.length?mini3D(list[0]):'<span class="g3"></span>'}<span class="grow"><b>${esc(title)}</b><small>${nEx(list.length)}${k?` · ${k} ${tx('assigned')}`:''}</small></span><i aria-hidden="true">${fixed?'':open?'▾':'▸'}</i></button>${open?`<div class="boxb">${body()}</div>`:''}</section>`};
/* one session in training order, in the same look */
function orderHTML(c){
  const n=c.slots.length;
  return copyHTML(c)+(n?`<section class="box on"><div class="boxh"><span class="grow"><b>${esc(dayLabel(c))}</b><small>${nEx(n)}</small></span><button class="chip" data-orderdone>✓ ${tx('Ready')}</button></div><div class="boxb" data-sort="${c.id}">${c.slots.map((s,i)=>{const nm=exName(s.ex);return `<div class="exrow" data-ord="${s.id}"><div class="rowtop">${grip}${figHTML(s.ex)||'<span class="fig0" aria-hidden="true"></span>'}<div class="grow"><h3>${esc(nm)}</h3><p class="meta">${tx(muscleOf(s.ex))}</p></div></div><div class="line ord">${pb('up',s.id,`${nm}: ${tx('move up')}`,'▲',!i)}${pb('down',s.id,`${nm}: ${tx('move down')}`,'▼',i===n-1)}${pb('del',s.id,`${nm}: ${tx('Remove')}`,'✕')}</div></div>`}).join('')}</div></section>`
   :`<p class="empty">${tx('This session has no exercises yet.')}</p>`)+`<button class="finish" data-addex>${tx('Add exercises')}</button>`}
/* the boxes, narrowed down by the search */
function boxesHTML(){
  const w=words(query),all=libraryList(fSplit,fNo),list=w.length?all.filter(e=>hits(w,e,devNames(e))):all;
  if(!list.length)return `<p class="empty">${tx(w.length?'Nothing found.':'Assign exercises to your sessions and they appear here.')}</p>`+(w.length?'':`<button class="finish" data-addex>${tx('Add exercises')}</button>`);
  /* v37: browsing all, a card sits under every muscle of its versions (hip machine under adductors and abductors); filtered or searched, once */
  const many=!fSplit&&!w.length;
  return MUSCLES.map(m=>{const l=list.filter(i=>many?famOf(i).some(v=>muscleOf(v)===m):muscleOf(i)===m);return l.length?boxHTML(m,tx(m),l,w.length>0||isOpen(m),()=>l.map(exRow).join(''),w.length>0):''}).join('')}
const devNames=e=>S.devices.filter(d=>d.exs.some(x=>famOf(x).includes(e))).map(d=>L10(d.name)+' '+(d.nr||'')).join(' ');
/* sessions inside the filter that have something to put in order */
const orderable=()=>inFilter(fSplit,fNo).filter(c=>c.slots.length);
function pickOrder(id){const c=dayOf(id);fPick=false;fSplit=c.split;fNo=maxNo(c.split)>1?numOf(c):0;fOrder=true}
function orderClick(){const a=orderable(),d=theDay();if(d)fOrder=true;else if(a.length===1)pickOrder(a[0].id);else fPick=true}
function libraryHTML(){
  if(fSplit&&!sessionOf(fSplit))fSplit='';
  const top=fSplit?maxNo(fSplit):0;if(top<2||fNo>top)fNo=0;
  const chip=(id,n)=>`<button class="chip" data-f="${id}" aria-pressed="${fSplit===id}">${esc(n)}</button>`,no=n=>`<button class="chip" data-no="${n}" aria-pressed="${fNo===n}" aria-label="${tx('Session')} ${n||tx('All')}">${n||tx('All')}</button>`;
  const bar=`<div class="chips">${chip('',tx('All'))}${S.splits.map(p=>chip(p.id,L10(p.name))).join('')}</div>`
   +(top>1?`<div class="chips nos" role="group" aria-label="${tx('Session')}"><span>${tx('Session')}</span>${no(0)}${Array.from({length:top},(_,i)=>no(i+1)).join('')}</div>`:'');
  const day=theDay();
  if(fPick){const a=orderable();if(a.length)return `<h2 class="hd">${tx('Which session?')}</h2><div class="picks">${a.map(c=>`<button class="wide" data-pick="${c.id}">${esc(dayLabel(c))}</button>`).join('')}</div><button class="link" data-orderdone>‹ ${tx('Go back')}</button>`;fPick=false}
  const sug=d=>isBasic()?'':suggestHTML(d);                 // v33: no coach suggestions in Basic
  if(day&&(fNo||fOrder)){S.edit=day.id;return bar+sug(day)+orderHTML(day)}
  return (planReady()?hint('Tap + on an exercise to assign it to a session.'):`<p class="meta">${tx('Your cycle has no training day yet.')}</p><button class="wide" data-step="3">${tx('Set up cycle')}</button>`)
   +findHTML()+bar+(day?sug(day):'')+mkBtn()+(orderable().length||day?orderBtn('data-order'):'')+`<div id="devlist">${boxesHTML()}</div>`
   +(exReady()?`<button class="finish" data-view="train">${tx('Next:')} ${tx('Workout')}</button>`:'')}
/* v25: the coach's suggestions for one session, each with the reasons on an info panel */
const kgTxt=e=>e.per?`2 × ${fmtKg(e.w)} kg`:`${fmtKg(e.w)} kg`;
function whyHTML(s,c){
  const from=s.from?esc(exName(s.from)):'',m=s.from?esc(tx(muscleOf(s.from))):'';
  return s.why.map(w=>w.k==='gap'?`<p>${fill('{0} has no exercise for {1}. This muscle belongs to {2}.',esc(dayLabel(c)),esc(tx(w.muscle)),esc(L10(PRESETS.find(q=>q.id===presetIdOf(c.split)).name)))}</p>`
    :w.k==='twin'?`<p>${fill('{0} is also in {1}.',from,esc(dayLabel(dayOf(w.day))))} ${fill('A different exercise for the same muscle ({0}) makes the two sessions different and gives a new stimulus.',m)}</p>`
    :`<p>${w.weeks?fill('You have been doing {0} for {1} weeks.',from,w.weeks)+' ':''}${w.flat?fill('No progress in {0} over the last 3 workouts.',from)+' ':''}${fill('Another exercise loads the muscle ({0}) in a different way. A new stimulus helps when progress stalls.',m)}</p>`).join('')
   +(s.est?`<p><b>${tx('Start weight, estimated:')}</b> ${kgTxt(s.est)}</p>`:'')}
function suggestHTML(c){
  const a=suggestions(c);if(!a.length)return'';
  return `<section class="box on sugg"><div class="boxh"><span class="grow"><b>${tx('Suggestions')}</b><small>${esc(dayLabel(c))}</small></span></div><div class="boxb">${a.map(s=>{const n=esc(exName(s.to));
    return `<div class="exrow" data-sg="${s.slot}"><div class="rowtop">${figHTML(s.to)||'<span class="fig0" aria-hidden="true"></span>'}<div class="grow"><h3>${n}</h3><p class="meta">${s.from?`${tx('instead of')} ${esc(exName(s.from))}`:tx('added at the end of the session')}</p></div></div>
     <div class="info">${whyHTML(s,c)}</div><div class="chips">${s.from?`<button class="chip" data-cs="swap" data-id="${s.slot}" data-x="${s.to}" aria-label="${esc(`${tx('Swap')}: ${exName(s.from)} → ${exName(s.to)}`)}">${tx('Swap')}</button>`:`<button class="chip" data-cs="add" data-id="${s.slot}" aria-label="${esc(`${tx('Add')}: ${exName(s.to)}`)}">${tx('Add')}</button>`}<button class="chip" data-cs="no" data-id="${s.slot}" aria-label="${esc(`${tx('No thanks')}: ${exName(s.to)}`)}">${tx('No thanks')}</button></div></div>`}).join('')}</div></section>`}
function coachClick(a,id,to){
  const c=theDay(),s=c&&suggestions(c).find(x=>x.slot===id);if(!s)return;
  if(a==='swap'&&s.from)guard(hasValues([c.id],id),tx(LOST),()=>change(()=>swapEx(c.id,id,s.to),`${exName(s.to)} ✓`));
  else if(a==='add'&&!s.from)change(()=>{dayOf(c.id).slots.push(newSlot(s.to))},`${exName(s.to)} ✓`);
  else if(a==='no')change(()=>{for(const w of s.why)S.skip[w.k==='gap'?skipKey(c.id,'gap',slugOf(w.muscle)):skipKey(c.id,w.k,s.from)]=w.k==='time'?Date.now()+FRESH_WEEKS*7*DAY_MS:0})}
function libClick(a,id){
  if(a==='warm'){const k=baseOf(id),on=!isWarm(k);change(()=>{S.warm=S.warm.filter(x=>x!==k);if(on)S.warm.push(k)});const b=$(`[data-l=warm][data-id="${id}"]`);if(b)b.focus({preventScroll:true});return}
  if(a==='del')ask(`${tx('Delete')}: ${exName(id)}? ${tx('Your history stays.')}`,[['yes','Delete'],['no','Cancel']],k=>{if(k==='yes')change(()=>{S.own[id].gone=true;for(const d of S.devices)d.exs=d.exs.filter(e=>e!==id)})})}

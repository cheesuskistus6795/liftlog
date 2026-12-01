"use strict";
/* Changing the order of a session: drag by the grip, or use the arrows. Shared by training and overview.
   A list is [data-sort=day] with rows [data-ord=slot]. */
let arrange=false;                                    // training: cards folded to rows; only for the moment
const grip='<span class="grip" data-grip aria-hidden="true">☰</span>';
/* new order by ids; ignored unless it is exactly the same exercises */
function reorder(day,ids){
  const c=dayOf(day);if(!c||ids.length!==c.slots.length||new Set(ids).size!==ids.length||!ids.every(i=>c.slots.some(s=>s.id===i)))return false;
  c.slots=ids.map(i=>c.slots.find(s=>s.id===i));return true}
let drag=null;
const ids=list=>[...list.children].filter(r=>r.dataset.ord).map(r=>r.dataset.ord);
function dragStart(e){
  const g=e.target.closest&&e.target.closest('[data-grip]');if(!g||drag||e.button>0)return;
  const row=g.closest('[data-ord]'),list=row.parentElement;e.preventDefault();
  drag={row,list,g,y:e.clientY,id:e.pointerId,day:list.dataset.sort,from:ids(list).join(),raf:0};
  try{g.setPointerCapture(e.pointerId)}catch(x){}
  row.classList.add('drag');for(const[t,f]of DRAG)document.addEventListener(t,f);
  drag.raf=requestAnimationFrame(dragScroll)}
/* the neighbours step aside; the dragged row itself is never moved in the page, or the browser would drop the finger */
function dragMove(e){
  if(!drag||e.pointerId!==drag.id)return;drag.y=e.clientY;dragPlace()}
function dragPlace(){
  const{row}=drag,mid=el=>{const r=el.getBoundingClientRect();return r.top+r.height/2};
  for(let p;(p=row.previousElementSibling)&&p.dataset.ord&&drag.y<mid(p);)row.after(p);
  for(let n;(n=row.nextElementSibling)&&n.dataset.ord&&drag.y>mid(n);)row.before(n)}
/* near the edge of the screen the page scrolls along */
function dragScroll(){
  if(!drag)return;const by=drag.y<130?-10:drag.y>innerHeight-110?10:0;
  if(by){scrollBy(0,by);dragPlace()}
  drag.raf=requestAnimationFrame(dragScroll)}
function dragEnd(e,keep){
  if(!drag||(e&&e.pointerId!==undefined&&e.pointerId!==drag.id))return;
  const d=drag,now=ids(d.list);drag=null;cancelAnimationFrame(d.raf);d.row.classList.remove('drag');
  for(const[t,f]of DRAG)document.removeEventListener(t,f);
  if(keep&&now.join()!==d.from)change(()=>reorder(d.day,now));else render()}
const dragDrop=e=>dragEnd(e,true),dragCancel=e=>dragEnd(e,false),dragKey=e=>{if(e.key==='Escape')dragEnd(null,false)};
const DRAG=[['pointermove',dragMove],['pointerup',dragDrop],['pointercancel',dragCancel],['keydown',dragKey]];

/* training: every card as one row */
const orderBtn=a=>`<button class="wide ordb" ${a}>⇅ ${tx('Order')}</button>`;
function arrangeHTML(){
  const s=curSession().slots,n=s.length;
  return `<section class="box on"><div class="boxh"><span class="grow"><b>${tx('Order')}</b><small>${esc(dayLabel(dayOf(S.pos)))}</small></span><button class="chip" data-arr>✓ ${tx('Ready')}</button></div><div class="boxb" data-sort="${S.pos}">${s.map((x,i)=>{const nm=exName(activeEx(x,entry(x))),b=(k,l,t,off)=>`<button class="mini" data-w="${k}" data-id="${x.id}" aria-label="${esc(`${nm}: ${l}`)}"${off?' disabled':''}>${t}</button>`;
   return `<div class="exrow sortrow" data-ord="${x.id}">${grip}<span class="grow">${esc(nm)}</span>${b('up',tx('move up'),'▲',!i)}${b('down',tx('move down'),'▼',i===n-1)}</div>`}).join('')}</div></section>`}

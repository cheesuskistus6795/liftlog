"use strict";
/* Plane 2, section 3: overview of the chosen exercises and the sessions they are in. */
const usedIn=ex=>sessions().filter(c=>c.slots.some(s=>s.ex===ex));
const kindOf=id=>{const x=exOf(id);return tx(x.type==='m'?'Machine':x.type==='c'?'Cable':x.bw?'Bodyweight':'Free weights')};
/* own exercises that no session uses any more are listed last, so they can be deleted */
function libraryList(){
  const ids=[...new Set(sessions().flatMap(c=>c.slots.map(s=>s.ex)))],o=a=>a.map(id=>({id,n:exName(id)})).sort(byName).map(e=>e.id);
  return{used:o(ids),idle:o(ownIds().filter(i=>!ids.includes(i)))}}
function libCard(id){
  const u=usedIn(id),n=exName(id),own=has(S.own,id);
  const name=own?`<input class="txt" data-pf="own" data-id="${id}" maxlength="60" value="${esc(n)}" aria-label="${tx('Name of the exercise')}">`:`<h2>${esc(n)}</h2>`;
  const del=own&&!u.length?`<button class="link" data-l="del" data-id="${id}" aria-label="${tx('Delete')}: ${esc(n)}">${tx('Delete')}</button>`:'';
  return `<section class="ex" data-lib="${id}"><div class="top"><div>${name}<p class="meta">${kindOf(id)}${own?' · '+tx('Own exercise'):''}</p>
   <div class="chips">${u.map(c=>`<button class="chip" data-goday="${c.id}" aria-label="${esc(n)}: ${esc(dayLabel(c))}">${esc(dayLabel(c))}</button>`).join('')}</div>${del}</div>${figHTML(id)}</div></section>`}
function libraryHTML(){
  const{used,idle}=libraryList();
  return (used.length?`<div class="grid">${used.map(libCard).join('')}</div>`:`<p class="empty">${tx('Assign exercises to your sessions and they appear here.')}</p><button class="finish" data-sec="2">${tx('Add exercises')}</button>`)
   +(idle.length?`<h2 class="hd">${tx('Not used')}</h2><div class="grid">${idle.map(libCard).join('')}</div>`:'')}
function libClick(a,id){if(a==='del')ask(`${tx('Delete')}: ${exName(id)}? ${tx('Your history stays.')}`,[['yes','Delete'],['no','Cancel']],k=>{if(k==='yes')change(()=>{S.own[id].gone=true;for(const d of S.devices)d.exs=d.exs.filter(e=>e!==id)})})}

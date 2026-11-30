"use strict";
/* History: built from what was logged, not from the current plan, so plan changes never hide it. */
const dLbl=r=>r.seed?tx('Notes'):new Date(r.date).toLocaleDateString(LOC(),{day:'numeric',month:'short'});
const sx=s=>esc((s.w||'BW')+(s.a?'+'+s.a:'')+(s.r?' ×'+s.r:''));
/* the name at the time of the workout wins, so renaming or deleting a split never changes the past */
const sessName=(id,name)=>{const p=sessionOf(id)||DEFAULT_PLAN.find(p=>p.id===id);return esc(name?L10(name):p?L10(p.name):id)};
function setsTxt(sets){const k=s=>s.w+'|'+s.a;
  if(sets.length&&sets.every(s=>k(s)===k(sets[0])))return esc((sets[0].w?sets[0].w+(sets[0].a?'+'+sets[0].a:'')+' kg':'BW')+' · '+sets.map(s=>s.r||'–').join('/'));
  return sets.map(sx).join(', ')}
function points(rows){
  const hasW=rows.some(r=>r.sets.some(s=>kg(s)>0));
  return{hasW,pts:rows.map(r=>({l:dLbl(r),v:hasW?Math.max(0,...r.sets.map(kg)):r.sets.reduce((t,s)=>t+(+s.r||0),0)}))}}
function chart(pts,unit,n){
  const W=320,H=170,L=40,R_=14,T=16,B=28,vs=pts.map(p=>p.v),mn=Math.min(...vs),mx=Math.max(...vs),pad=(mx-mn)*.25||Math.max(1,mx*.05),lo=Math.max(0,mn-pad),hi=mx+pad,m=pts.length;
  const X=i=>L+(W-L-R_)*(m<2?.5:i/(m-1)),Y=v=>T+(H-T-B)*(1-(v-lo)/(hi-lo)),f=v=>String(Math.round(v*10)/10),a=pts[0],z=pts[m-1];
  const grid=[...new Set([mn,mx])].map(v=>`<line x1="${L}" x2="${W-R_}" y1="${Y(v)}" y2="${Y(v)}" style="stroke:var(--line)"/><text x="${L-6}" y="${Y(v)+4}" text-anchor="end">${f(v)}</text>`).join('');
  const line=m>1?`<polyline points="${pts.map((p,i)=>X(i)+','+Y(p.v)).join(' ')}" style="fill:none;stroke:var(--accent);stroke-width:2.5;stroke-linejoin:round"/>`:'';
  const dots=pts.map((p,i)=>`<circle cx="${X(i)}" cy="${Y(p.v)}" r="4" style="fill:var(--accent)"/>`).join('');
  const xl=m>1?`<text x="${L}" y="${H-8}">${a.l}</text><text x="${W-R_}" y="${H-8}" text-anchor="end">${z.l}</text>`:`<text x="${X(0)}" y="${H-8}" text-anchor="middle">${a.l}</text>`;
  const top=`<text x="${X(m-1)}" y="${Y(z.v)-9}" text-anchor="${m>1?'end':'middle'}" style="fill:var(--ink);font-weight:600">${f(z.v)}</text>`;
  const label=m>1?`${f(a.v)} → ${f(z.v)} ${tx(unit)}, ${m} ${tx('sessions')}`:`${f(z.v)} ${tx(unit)}, 1 ${tx('session')}`;
  return `<svg class="ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="${n}, ${label}">${grid}${line}${dots}${top}${xl}</svg>`}
function histCard(id,rows){
  const n=esc(exName(id)),{hasW,pts}=points(rows),k=rows.length;
  const tbl=rows.slice().reverse().map(r=>`<tr><td>${dLbl(r)}</td><td>${setsTxt(r.sets)}</td></tr>`).join('');
  return `<div class="flip"><div class="fi">
   <section class="face front"><div class="fh"><div><h3>${n}</h3><p>${hasW?tx('Top weight (kg)'):tx('Total reps')} · ${k} ${k>1?tx('sessions'):tx('session')}</p></div><button class="flipbtn" data-flip aria-label="${tx('Show table for')} ${n}">${tx('Table')}</button></div>${chart(pts,hasW?'kg':'reps',n)}</section>
   <section class="face back" inert><div class="fh"><div><h3>${n}</h3><p>${tx('All sessions, newest first')}</p></div><button class="flipbtn" data-flip aria-label="${tx('Show graph for')} ${n}">${tx('Graph')}</button></div><div class="tbl"><table><thead><tr><th>${tx('Date')}</th><th>${tx('Sets')}</th></tr></thead><tbody>${tbl}</tbody></table></div></section>
  </div></div>`}
/* [{session, ids}] in plan order; anything no longer in the plan comes last under "Other" */
function histGroups(){
  const by=new Map();S.hist.forEach(h=>h.ex.forEach(e=>{if(!by.has(e.id))by.set(e.id,[]);by.get(e.id).push({date:h.date,seed:h.seed,sets:e.sets})}));
  const seen=new Set(),groups=getPlan().map(p=>({session:p.id,ids:p.slots.flatMap(s=>[s.ex,...s.alts]).filter(i=>by.has(i)&&!seen.has(i)&&seen.add(i))}));
  groups.push({session:'',ids:[...by.keys()].filter(i=>!seen.has(i))});
  return{by,groups:groups.filter(g=>g.ids.length)}}
function histHTML(){
  if(!S.hist.length)return backupBar()+`<p class="empty">${tx('No workouts saved yet. Finish a session and it shows up here.')}</p>`;
  const seg=backupBar()+`<div class="views seg">${[['ex','By exercise'],['wk','By workout']].map(([k,l])=>`<button data-hv="${k}" aria-pressed="${S.hv===k}">${tx(l)}</button>`).join('')}</div>`;
  if(S.hv==='ex'){const{by,groups}=histGroups();
    return seg+groups.map(g=>`<h2 class="hd">${g.session?sessName(g.session):tx('Other')}</h2><div class="grid">${g.ids.map(i=>histCard(i,by.get(i))).join('')}</div>`).join('')}
  return seg+S.hist.slice().reverse().map(h=>`<div class="hist"><h3>${sessName(h.session,h.name)}<span>${h.seed?tx('From your notes'):new Date(h.date).toLocaleDateString(LOC(),{weekday:'short',day:'numeric',month:'short'})}</span></h3>
   ${h.ex.map(e=>`<p><b>${esc(exName(e.id))}</b> ${e.sets.map(sx).join(', ')}</p>`).join('')}</div>`).join('')
   +`<div class="foot"><button class="link" data-wipe>${tx('Delete all data')}</button></div>`}

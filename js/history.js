"use strict";
/* History of single exercises and the list of workouts. Built from what was logged, so plan changes never hide it. */
const dLbl=r=>r.seed?tx('Notes'):new Date(r.date).toLocaleDateString(LOC(),{day:'numeric',month:'short'});
const sx=s=>esc((s.w||'BW')+(s.a?'+'+s.a:'')+(s.r?' ×'+s.r:''));
/* the name at the time of the workout wins, so renaming or deleting a split never changes the past */
const sessName=(id,name)=>{const p=sessionOf(id)||DEFAULT_PLAN.find(p=>p.id===id);return esc(name?L10(name):p?L10(p.name):id)};
function setsTxt(sets){const k=s=>s.w+'|'+s.a;
  if(sets.length&&sets.every(s=>k(s)===k(sets[0])))return esc((sets[0].w?sets[0].w+(sets[0].a?'+'+sets[0].a:'')+' kg':'BW')+' · '+sets.map(s=>s.r||'–').join('/'));
  return sets.map(sx).join(', ')}
/* v = volume (weight x reps, all sets), a = average per set, m = heaviest set. Bodyweight exercises count reps. */
function points(rows,metric,bw){
  const hasW=rows.some(r=>r.sets.some(s=>kg(s)>0)),byReps=!hasW||(bw&&metric!=='m');
  const val=r=>{const t=r.sets.reduce((x,s)=>x+(byReps?1:kg(s))*(+s.r||0),0);
    return metric==='m'&&!byReps?Math.max(0,...r.sets.map(kg)):metric==='a'?t/(r.sets.length||1):t};
  return{hasW,byReps,pts:rows.map(r=>({l:dLbl(r),v:val(r)}))}}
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
const rowsOf=id=>S.hist.flatMap(h=>h.ex.filter(e=>e.id===id).map(e=>({hid:h.id,date:h.date,seed:h.seed,sets:e.sets})));
/* v28: correcting a past workout on the card's back. The draft lives only for the moment, never in S. */
let hedit=null;                                       // {hid, ex, sets:[{w,a,r}]}; v32: hid '' = a new entry, with date 'YYYY-MM-DD'
const isEdit=(hid,ex)=>!!hedit&&hedit.hid===hid&&hedit.ex===ex;
/* v32: dates of entries added by hand. A day as 'YYYY-MM-DD' in local time; stored at noon of that day. */
const p2=n=>String(n).padStart(2,'0');
const isoDay=t=>{const d=new Date(t);return `${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`};
const dayMs=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||'');if(!m)return null;const d=new Date(+m[1],m[2]-1,+m[3],12);
  return d.getMonth()===m[2]-1&&d.getDate()===+m[3]&&+m[1]>=2000&&isoDay(d.getTime())<=isoDay(Date.now())?d.getTime():null};
const okSetW=s=>num(s.w)!==null&&num(s.a)!==null,okSetR=s=>s.r.trim()!==''&&!!reps(s.r);
function histEditHTML(id){
  const ty=exOf(id).type,lab=(k,i)=>`aria-label="${esc(exName(id))}, ${tx(k)}, ${tx('set')} ${i+1}"`,inv=b=>b?'':' aria-invalid="true"';
  return `<div class="hed" role="group" aria-label="${esc(`${tx(hedit.hid?'Edit':'New entry')}: ${exName(id)}`)}">${hedit.hid?'':`<label class="hdate">${tx('Date')}<input class="txt" type="date" data-hk="date" value="${esc(hedit.date)}" max="${isoDay(Date.now())}"${dayMs(hedit.date)===null?' aria-invalid="true"':''}></label>`}${hedit.sets.map((s,i)=>`<div class="hset${ty?'':' na'}"><span>${i+1}</span>`
     +`<input class="txt" inputmode="decimal" autocomplete="off" data-hk="w" data-hi="${i}" value="${esc(s.w)}" placeholder="${exOf(id).bw?'BW':'kg'}" ${lab('Weight',i)}${inv(num(s.w)!==null)}>`
     +(ty?`<select class="txt" data-hk="a" data-hi="${i}" ${lab('Add-on',i)}>${[...new Set(['',...ADDON[ty].map(String),s.a])].map(v=>`<option value="${esc(v)}"${v===s.a?' selected':''}>+${esc(v||0)}</option>`).join('')}</select>`:'')
     +`<input class="txt" inputmode="numeric" autocomplete="off" data-hk="r" data-hi="${i}" value="${esc(s.r)}" placeholder="${tx('Reps')}" ${lab('Reps',i)}${inv(okSetR(s))}></div>`).join('')}
   <div class="chips"><button class="chip" data-hx="add">${tx('Add set')}</button><button class="chip" data-hx="rem"${hedit.sets.length<2?' disabled':''}>${tx('Remove set')}</button></div>
   <div class="chips"><button class="chip go" data-hx="save">${tx('Save')}</button><button class="chip" data-hx="cancel">${tx('Cancel')}</button>${hedit.hid?`<button class="chip del" data-hx="del">${tx('Delete entry')}</button>`:''}</div></div>`}
function histOpen(hid,ex){const h=S.hist.find(x=>x.id===hid),e=h&&h.ex.find(x=>x.id===ex);if(!e)return;
  hedit={hid,ex,sets:e.sets.map(s=>({w:s.w,a:s.a,r:s.r}))};render();const f=$('[data-hk=w][data-hi="0"]');if(f)f.focus({preventScroll:true})}
/* typing never redraws; the field is marked at once */
function histInput(el){
  if(hedit&&el.dataset.hk==='date'){hedit.date=el.value;el.toggleAttribute('aria-invalid',dayMs(el.value)===null);return}
  const s=hedit&&hedit.sets[+el.dataset.hi];if(!s)return;s[el.dataset.hk]=el.value;
  if(el.tagName==='INPUT')el.toggleAttribute('aria-invalid',!(el.dataset.hk==='w'?num(el.value)!==null:okSetR(s)))}
/* saved only when every set is valid; the workout then counts as not backed up again, because the last backup has the old values */
/* v32: a new entry by hand, for the exercise ex, starts from the sets of the last time */
function histNew(ex,slotId){
  const rows=rowsOf(ex),prev=rows.length?rows[rows.length-1].sets:null;
  hedit={hid:'',ex,date:isoDay(Date.now()),sets:prev?prev.map(s=>({w:s.w,a:s.a,r:s.r})):Array.from({length:3},()=>({w:'',a:'',r:''}))};
  if(slotId){turned[S.pos+':'+slotId]='t';lastMode='t'}
  render();const f=$('[data-hk=date]');if(f)f.focus({preventScroll:true})}
/* v32: an entry goes; a workout with nothing left goes with it */
function histDelete(){
  const d=hedit;if(!d||!d.hid)return;const h=S.hist.find(x=>x.id===d.hid);if(!h)return;
  ask(`${tx('Delete entry')}: ${exName(d.ex)}, ${dLbl(h)}? ${tx('This cannot be undone.')}`,[['yes','Delete'],['no','Cancel']],k=>{if(k!=='yes')return;
    const ok=commit(()=>{const w=S.hist.find(x=>x.id===d.hid);if(!w)return;w.ex=w.ex.filter(e=>e.id!==d.ex);
      if(!w.ex.length)S.hist=S.hist.filter(x=>x!==w);S.saved=S.saved.filter(x=>x!==d.hid)});
    if(ok)hedit=null;render();toast(tx(ok?'Entry deleted.':SAVE_FAILED))})}
function histAct(a,ds){
  if(a==='new'){histNew(ds.x,ds.id);return}
  if(!hedit)return;const d=hedit,last=d.sets[d.sets.length-1];
  if(a==='del'){histDelete();return}
  if(a==='add')d.sets.push({w:last.w,a:last.a,r:last.r});
  else if(a==='rem'){if(d.sets.length>1)d.sets.pop()}
  else if(a==='cancel')hedit=null;
  else if(a==='save'){
    if(!d.sets.every(s=>okSetW(s)&&okSetR(s))||(!d.hid&&dayMs(d.date)===null)){render();toast(tx('Check the highlighted values first.'));return}
    const ty=exOf(d.ex).type,clean=()=>d.sets.map(s=>({w:num(s.w),a:ty?num(s.a):'',r:reps(s.r)}));
    if(!d.hid){const at=dayMs(d.date),p=curSession(),ok=commit(()=>{
        const h={id:Date.now().toString(36)+rnd(1e6).toString(36),date:at,session:p.id,name:clone(p.name),ex:[{id:d.ex,sets:clean()}]};
        const i=S.hist.findIndex(x=>x.date>at);if(i<0)S.hist.push(h);else S.hist.splice(i,0,h)});   // kept in order of date
      if(ok)hedit=null;render();toast(tx(ok?'Entry added.':SAVE_FAILED));return}
    const ok=commit(()=>{const h=S.hist.find(x=>x.id===d.hid),e=h&&h.ex.find(x=>x.id===d.ex);if(!e)return;
      e.sets=clean();S.saved=S.saved.filter(x=>x!==d.hid)});
    if(ok)hedit=null;render();toast(tx(ok?'Changes saved.':SAVE_FAILED));return}
  render()}
/* the back of an exercise card: graph or table of this one exercise, from all sessions together */
let metric='v';
function backHTML(id,mode,slotId){
  const rows=rowsOf(id),n=esc(exName(id)),k=rows.length,adding=isEdit('',id);
  const addBtn=adding?`<div class="hnew">${histEditHTML(id)}</div>`:`<button class="link hadd" data-hx="new" data-x="${id}" data-id="${slotId||''}">+ ${tx('Add entry')}</button>`;
  if(!k)return `<p class="empty">${tx('No history yet')}</p>${addBtn}`;
  if(mode==='t')return `<p class="meta">${tx('All sessions, newest first')}</p>${addBtn}<div class="tbl${rows.some(r=>isEdit(r.hid,id))?' ed':''}"><table><thead><tr><th>${tx('Date')}</th><th>${tx('Sets')}</th></tr></thead><tbody>${rows.slice().reverse().map(r=>isEdit(r.hid,id)?`<tr><td colspan="2">${dLbl(r)}${histEditHTML(id)}</td></tr>`
    :`<tr><td>${dLbl(r)}</td><td><button class="hrow" data-he="${r.hid}" data-x="${id}" aria-label="${esc(`${dLbl(r)}, ${setsTxt(r.sets)}: ${tx('Edit')}`)}">${setsTxt(r.sets)}<i aria-hidden="true">✎</i></button></td></tr>`).join('')}</tbody></table></div>`;
  const any=points(rows,'m').hasW,m=any||metric!=='m'?metric:'v',{byReps,pts}=points(rows,m,exOf(id).bw);
  const title=m==='m'?'Top weight (kg)':byReps?(m==='a'?'Reps per set':'Total reps'):m==='a'?'Volume per set (kg)':'Volume (kg)';
  return `<div class="seg2 sm" role="group" aria-label="${tx('Graph')}: ${n}">${[['v',exOf(id).bw||!any?'Reps':'Volume'],['a','Ø per set'],...(any?[['m','Top weight']]:[])].map(([x,l])=>`<button data-metric="${x}" data-id="${slotId||''}" aria-pressed="${x===m}">${tx(l)}</button>`).join('')}</div>
   <p class="meta">${tx(title)} · ${k} ${k>1?tx('sessions'):tx('session')}</p>${chart(pts,byReps?'reps':'kg',n)}`}
/* behind the gear: backup, list of workouts, delete */
/* v39: which version runs, read from the file version in index.html (?v=N), so a phone that still shows an old one can be told */
const appVersion=()=>{const s=document.querySelector('script[src*="app.js"]'),m=s&&/[?&]v=(\d+)/.exec(s.getAttribute('src'));return m?m[1]:''};
function moreHTML(){
  return `<h2 class="hd">${tx('Backup')}</h2>${backupBar()}<h2 class="hd">${tx('All workouts')}</h2>`
   +(S.hist.length?S.hist.slice().reverse().map(h=>`<div class="hist"><h3>${sessName(h.session,h.name)}<span>${h.seed?tx('From your notes'):new Date(h.date).toLocaleDateString(LOC(),{weekday:'short',day:'numeric',month:'short'})}</span></h3>
   ${h.ex.map(e=>`<p><b>${esc(exName(e.id))}</b> ${e.sets.map(sx).join(', ')}</p>`).join('')}</div>`).join(''):`<p class="empty">${tx('No workouts saved yet. Finish a session and it shows up here.')}</p>`)
   +`<div class="foot">${S.hist.length?`<button class="link" data-wipe>${tx('Delete all data')}</button>`:''}${appVersion()?`<p class="meta" id="appv">${tx('App version')} ${appVersion()}</p>`:''}</div>`}

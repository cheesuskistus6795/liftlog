"use strict";
/* Backup: export to a file, restore from a file, and the reminder.
   Restoring only ever adds workouts. It never changes or deletes existing ones. */
const REMIND_AT=5,MAX_FILE=10*1024*1024;
const unsaved=()=>{const k=new Set(S.saved||[]);return S.hist.filter(h=>!h.seed&&!k.has(h.id)).length};
const backupText=()=>JSON.stringify({app:'liftlog',v:VERSION,created:new Date().toISOString(),hist:S.hist.filter(h=>!h.seed)},null,1);
const backupName=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return`liftlog-backup-${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.json`};
/* ids = the workouts that really were in the file */
function markSaved(ids){const b=S.saved;S.saved=[...new Set([...(b||[]),...ids])];S.later=0;if(save())return true;S.saved=b;return false}

/* Returns {hist} or {error:'bad'|'newer'}. Copies only known fields, so nothing else from a file gets in. */
function parseBackup(text){
  let d;try{d=JSON.parse(text)}catch(e){return{error:'bad'}}
  if(!isObj(d)||d.app!=='liftlog'||!Number.isInteger(d.v)||d.v<1)return{error:'bad'};
  if(d.v>VERSION)return{error:'newer'};
  if(!Array.isArray(d.hist))return{error:'bad'};
  const ID=/^[a-z0-9][a-z0-9-]{0,79}$/,seen=new Set(),hist=[];
  for(const h of d.hist){
    if(!isObj(h)||!ID.test(h.id)||!ID.test(h.session)||typeof h.id!=='string'||typeof h.session!=='string'||!Number.isFinite(h.date)||h.date<=0||Math.abs(h.date)>8.64e15||!Array.isArray(h.ex)||!h.ex.length)return{error:'bad'};
    if(seen.has(h.id))return{error:'bad'};seen.add(h.id);
    const ex=[];
    for(const e of h.ex){
      if(!isObj(e)||typeof e.id!=='string'||!ID.test(e.id)||!Array.isArray(e.sets)||!e.sets.length)return{error:'bad'};
      for(const s of e.sets)if(!validSet(s)||num(s.w)===null||num(s.a)===null||reps(s.r)===null)return{error:'bad'};
      ex.push({id:e.id,sets:e.sets.map(s=>({w:s.w,a:s.a,r:s.r}))})}
    hist.push({id:h.id,date:h.date,session:h.session,ex})}
  return{hist}}
const newOnes=hist=>{const k=new Set(S.hist.map(h=>h.id));return hist.filter(h=>!k.has(h.id))};
/* Returns the number added, or -1 if storage failed (then nothing has changed). */
function mergeBackup(hist){
  const add=newOnes(hist),b=S.hist,bs=S.saved;
  S.hist=[...b,...add].sort((x,y)=>x.date-y.date);          // stable: equal dates keep their order
  S.saved=[...new Set([...(bs||[]),...hist.map(h=>h.id)])];
  if(save())return add.length;
  S.hist=b;S.saved=bs;return-1}

/* ---------- user interface ---------- */
const backupBar=()=>`<div class="bk"><button data-bk="out"${S.hist.some(h=>!h.seed)?'':' disabled'}>${tx('Back up')}</button><button data-bk="in">${tx('Restore')}</button></div><p class="meta">${tx('Not backed up:')} ${unsaved()}</p>`;
const reminderDue=()=>unsaved()>=Math.max(REMIND_AT,S.later||0);
function showReminder(){const r=$('#remind'),on=reminderDue();r.hidden=!on;
  r.innerHTML=on?`<p>${tx('Workouts without a backup:')} ${unsaved()}</p><div class="bk"><button data-bk="out">${tx('Back up now')}</button><button data-bk="later">${tx('Later')}</button></div>`:''}
async function exportBackup(){
  const ids=S.hist.filter(h=>!h.seed).map(h=>h.id);if(!ids.length)return;
  const text=backupText(),name=backupName();let shared=false;
  try{const f=new File([text],name,{type:'application/json'});
    if(navigator.maxTouchPoints>0&&navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});shared=true}}
  catch(e){if(e&&e.name==='AbortError')return}
  if(!shared){const u=URL.createObjectURL(new Blob([text],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}
  // a page cannot see whether the file really was stored, so only the person can confirm it
  ask(tx('Is the backup file saved?'),[['yes','Yes, saved'],['no','No']],k=>{if(k!=='yes')return;const ok=markSaved(ids);render();toast(tx(ok?'Backup noted.':'Saving failed. Your latest changes are not stored.'))})}
function importText(text){
  const r=parseBackup(text);
  if(r.error){toast(tx(r.error==='newer'?'This backup comes from a newer app version.':'This is not a valid backup. Nothing was changed.'));return}
  const n=newOnes(r.hist).length;
  if(!n){if(r.hist.length)markSaved(r.hist.map(h=>h.id));render();toast(tx('Everything in this backup is already here.'));return}
  ask(`${tx('New workouts in this backup:')} ${n}. ${tx('Existing ones stay.')}`,[['yes','Restore'],['no','Cancel']],k=>{if(k!=='yes')return;
    const a=mergeBackup(r.hist);render();toast(a<0?tx('Saving failed. Nothing was restored.'):`${tx('Restored:')} ${a}`)})}
function pickBackup(){
  const i=document.createElement('input');i.type='file';
  i.onchange=async()=>{const f=i.files[0];if(!f)return;let t='';
    try{if(f.size<=MAX_FILE)t=await f.text()}catch(e){}importText(t)};
  i.click()}
function backupClick(k){
  if(k==='out')exportBackup();
  else if(k==='in')pickBackup();
  else{S.later=unsaved()+1;save();render()}}

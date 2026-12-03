"use strict";
/* The coach: what the person wants to achieve, and what follows from it.
   Today it works by fixed rules, on the phone. It is kept apart on purpose: later something else, for example an AI service,
   may give the same kind of answer. Rule: the coach only answers, it never writes to S. Every answer carries its reason.
   Goal IDs are stored and permanent: never rename or reuse them. */
const GOALS={
  muscle:{name:'Muscle growth',reps:'8–12',sets:3,rest:{big:90,small:60,last:135}},
  strength:{name:'Strength',reps:'3–6',sets:4,rest:{big:180,small:120,last:180}},
  loss:{name:'Weight loss',reps:'10–15',sets:3,rest:{big:60,small:45,last:90},note:'Above all, food decides.'},
  define:{name:'Definition',reps:'10–15',sets:3,rest:{big:60,small:45,last:90}},
  endure:{name:'Endurance',reps:'15–20',sets:2,rest:{big:45,small:30,last:60}},
  fitness:{name:'General fitness',reps:'10–12',sets:2,rest:{big:60,small:60,last:90}},
  keep:{name:'Stay in shape',reps:'8–12',sets:2,rest:{big:90,small:60,last:90}},
  restart:{name:'Getting back into it',reps:'12–15',sets:2,rest:{big:90,small:60,last:90},note:'Choose lighter weights than before.'},
  power:{name:'Power',reps:'3–6',sets:4,rest:{big:180,small:120,last:180},note:'Lift fast and explosively.'},
};
const GOAL_IDS=Object.keys(GOALS);
const okGoal=g=>g===''||GOAL_IDS.includes(g);
/* without a goal everything is as before v23: rests by muscle, three sets, the reps of the exercise */
const NO_GOAL={rest:{big:90,small:60,last:135}};
const goalOf=()=>GOAL_IDS.includes(S.goal)?GOALS[S.goal]:null;
/* What the coach advises for one exercise of the plan: {sets, reps, why}. Bodyweight exercises keep their own reps,
   because their weight cannot be chosen. */
function advise(slot){
  const g=goalOf(),bw=exOf(slot.ex).bw;
  if(!g)return{sets:startSets(slot.ex),reps:slot.reps,why:''};
  return{sets:g.sets,reps:bw?slot.reps:g.reps,why:g.name}}
const setsOf=slot=>advise(slot).sets;
const repsOf=slot=>advise(slot).reps;
const restTable=()=>(goalOf()||NO_GOAL).rest;

/* ---------- v24: what the coach proposes for the next workout ---------- */
/* Weight steps: a device may have its own (2.2), otherwise by kind. Dumbbells go up in 2 kg. */
const STEP={m:5,c:2.5,f:2.5},STEP_OF={'g-db':2};
const okStep=v=>v===undefined||(typeof v==='number'&&v>=0.25&&v<=50&&Math.abs(v*4-Math.round(v*4))<1e-9);
const defStep=d=>has(STEP_OF,d.id)?STEP_OF[d.id]:STEP[d.type];
const deviceOfEx=ex=>S.devices.find(d=>d.exs.some(e=>famOf(e).includes(ex)));
function stepOf(ex){const d=deviceOfEx(ex);return d?d.step||defStep(d):STEP[exOf(ex).type||'f']}
const fmtKg=x=>String(Math.round(x*100)/100);
const lowHigh=reps=>{const[a,b]=reps.split('–').map(Number);return[a,b||a]};
/* the sets of the last two workouts with this exercise, newest first */
function lastTimes(id){const r=[];for(let i=S.hist.length-1;i>=0&&r.length<2;i--){const e=S.hist[i].ex.find(x=>x.id===id);if(e&&e.sets.length)r.push(e.sets)}return r}
/* The next weight up or down. Stack steps and add-ons together form one ladder, so the add-ons are used first
   for small steps. Up never lowers the stack, down never raises it. Down means about 10 % lighter. Returns {w,a,t} or null. */
function ladder(w,a,ty,step,dir){
  const adds=[0,...(ty?ADDON[ty]:[])],cur=w+a,c=[],e=1e-6;
  for(let k=dir>0?0:-40;k<=(dir>0?2:0);k++){const s=w+k*step;if(s>e)for(const x of adds)c.push({w:s,a:x,t:s+x})}
  if(dir>0)return c.filter(o=>o.t>cur+e).sort((p,q)=>p.t-q.t||p.a-q.a)[0]||null;
  return c.filter(o=>o.t<=cur*.9+e).sort((p,q)=>q.t-p.t||p.a-q.a)[0]||c.filter(o=>o.t<cur-e).sort((p,q)=>q.t-p.t)[0]||null}
/* For set i of exercise id in slot: {w,a,r} as strings, or null without a goal or without history.
   Every set of the last time at the top of the range: one step heavier, reps from the bottom.
   Below the bottom in each of the last two times: about 10 % lighter, reps from the bottom.
   Otherwise: the same weight, one rep more, up to the top. Bodyweight: reps only. */
function propose(slot,id,i){
  if(!goalOf())return null;
  const two=lastTimes(id);if(!two.length)return null;
  const last=two[0],p=last[Math.min(i,last.length-1)],x=exOf(id),ty=x.type,[lo,hi]=lowHigh(advise({...slot,ex:id}).reps);
  const keep={w:p.w,a:ty?p.a:'',r:String(Math.max(lo,Math.min(+p.r+1,hi)))};
  if(x.bw||!(+p.w>0))return keep;
  const up=last.every(s=>+s.r>=hi),down=!up&&two.length===2&&two.every(t=>t.some(s=>+s.r<lo));
  const n=up||down?ladder(+p.w,+p.a||0,ty,stepOf(id),up?1:-1):null;
  return n?{w:fmtKg(n.w),a:ty&&n.a?fmtKg(n.a):'',r:String(lo)}:keep}

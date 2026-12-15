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
const goalOf=()=>!isBasic()&&GOAL_IDS.includes(S.goal)?GOALS[S.goal]:null;   // v33: Basic has no goal
/* v33: without a goal (always in Basic) the weight goes up after 3 sets of 12, then on with 8 */
const NO_GOAL_REPS='8–12';
/* What the coach advises for one exercise of the plan: {sets, reps, why}. Bodyweight exercises keep their own reps,
   because their weight cannot be chosen. */
function advise(slot){
  const g=goalOf(),bw=exOf(slot.ex).bw;
  if(isWarm(slot.ex))return{sets:2,reps:slot.reps,why:'Warm-up'};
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
   Otherwise: the same weight, one rep more, up to the top. Bodyweight: reps only. A warm-up: as last time.
   v33: without a goal the range is 8–12 (bodyweight: the exercise's own reps). */
function propose(slot,id,i){
  const two=lastTimes(id);if(!two.length)return null;
  const last=two[0],p=last[Math.min(i,last.length-1)],x=exOf(id),ty=x.type,[lo,hi]=lowHigh(goalOf()||x.bw?advise({...slot,ex:id}).reps:NO_GOAL_REPS);
  if(isWarm(id))return{w:p.w,a:ty?p.a:'',r:p.r};      // a warm-up stays light: the same as last time
  const free=!goalOf()&&!x.bw;                        // v33 rule without a goal: reps +1 up to 12, never lighter
  const keep={w:p.w,a:ty?p.a:'',r:String(Math.min(free?+p.r+1:Math.max(lo,+p.r+1),hi))};
  if(x.bw||!(+p.w>0))return keep;
  const up=last.every(s=>+s.r>=hi),down=!free&&!up&&two.length===2&&two.every(t=>t.some(s=>+s.r<lo));
  const n=up||down?ladder(+p.w,+p.a||0,ty,stepOf(id),up?1:-1):null;
  return n?{w:fmtKg(n.w),a:ty&&n.a?fmtKg(n.a):'',r:String(lo)}:keep}

/* ---------- v25: variety. The coach proposes other exercises; it never swaps by itself. ---------- */
const DAY_MS=864e5,FRESH_WEEKS=4,FLAT_RUNS=3;
/* what a person can do: an exercise of one of their devices, a bodyweight one, or one of their own */
const canDo=ex=>!!exOf(ex).bw||!!deviceOfEx(ex)||has(S.own,ex);
/* the kind of movement, from the English name: a fly stays a fly, a press a press */
const MOVES=['lateral','front','rear','overhead','hammer','fly','press','curl','raise','row','extension','pushdown','pulldown','pull','squat','lunge','deadlift','kickback','crunch','shrug','dip','thrust','bridge','plank','push-up','pullover','abduction','adduction','swing'];
const movesOf=ex=>{const x=exOf(ex).name,n=(typeof x==='string'?x:x.en).toLowerCase().replace(/push-ups?/g,'push-up');return MOVES.filter(m=>new RegExp(`\\b${m}(e?s)?\\b`).test(n))};
/* For exercise ex, a different one for the same muscle, not in `taken`: first another version of the same movement,
   then the same kind of movement, then exercises done before, then the same kind of equipment (machine, cable, free). */
function altFor(ex,taken,bases){
  const m=muscleOf(ex),fam=famOf(ex),ty=exOf(ex).type,ok=c=>c!==ex&&!taken.has(c)&&!isWarm(c)&&muscleOf(c)===m&&canDo(c)&&!(has(S.own,c)&&S.own[c].gone);
  const v=fam.filter(ok);if(v.length)return v[0];
  const pool=[...Object.keys(EX),...Object.keys(S.own)].filter(c=>(!has(VBASE,c)||VBASE[c]===c)&&!fam.includes(c)&&!bases.has(baseOf(c))&&ok(c));
  const mv=movesOf(ex),miss=c=>{const o=movesOf(c);return mv.filter(m=>!o.includes(m)).length},rank=c=>miss(c)*4+(lastSets(c)?0:2)+(exOf(c).type===ty?0:1);
  return pool.sort((a,b)=>rank(a)-rank(b)||exName(a).localeCompare(exName(b),LOC()))[0]||''}
/* why an exercise is due for a change: done for 4 weeks without a break of more than 2 weeks,
   or 3 workouts in a row without progress (neither more weight nor more reps than the one before them) */
function staleOf(ex){
  const ds=S.hist.filter(h=>h.date>0&&h.ex.some(e=>e.id===ex&&e.sets.length)).sort((a,b)=>a.date-b.date);if(!ds.length)return null;
  const now=Date.now();let start=ds[ds.length-1].date;if(now-start>14*DAY_MS)return null;
  for(let i=ds.length-2;i>=0&&start-ds[i].date<=14*DAY_MS;i--)start=ds[i].date;
  const weeks=Math.floor((now-start)/(7*DAY_MS)),last=ds.slice(-FLAT_RUNS-1).reverse().map(h=>h.ex.find(e=>e.id===ex).sets);
  const top=ss=>ss.reduce((b,s)=>{const k=kg(s),r=+s.r||0;return k>b[0]||(k===b[0]&&r>b[1])?[k,r]:b},[-1,-1]);
  const better=(a,b)=>a[0]>b[0]||(a[0]===b[0]&&a[1]>b[1]);
  const flat=last.length===FLAT_RUNS+1&&!last.slice(0,FLAT_RUNS).some(ss=>better(top(ss),top(last[FLAT_RUNS])));
  return weeks>=FRESH_WEEKS||flat?{weeks:weeks>=FRESH_WEEKS?weeks:0,flat}:null}
/* a declined suggestion: for time 4 weeks, for a twin or a blind spot never again */
const skipKey=(day,k,ex)=>`${day}|${k}|${ex}`;
const okSkip=o=>isObj(o)&&Object.entries(o).every(([k,v])=>/^[a-z0-9][a-z0-9-]{0,79}\|(twin|time|gap)\|[a-z0-9][a-z0-9-]{0,79}$/.test(k)&&Number.isFinite(v)&&v>=0);
const skipped=(day,k,ex)=>{const key=skipKey(day,k,ex);return has(S.skip,key)&&(k!=='time'||S.skip[key]>Date.now())};
/* v27: blind spots. What a usual split should train, as the PO set it. Only the main muscle of an exercise counts;
   rear delts count as back. Splits with a name of their own have no list, so they get no blind spots. */
const NEEDS={fullbody:['Chest','Back','Quads'],push:['Chest','Shoulders','Triceps'],pull:['Back','Biceps'],
  legs:['Quads','Hamstrings','Glutes','Calves','Abs'],upper:['Chest','Back','Shoulders'],lower:['Quads','Hamstrings','Glutes','Calves','Abs']};
const COUNTS_AS={'Rear delts':'Back'};
const slugOf=m=>m.toLowerCase().replace(/ /g,'-');
const presetIdOf=split=>{const p=sessionOf(split),q=p&&PRESETS.find(x=>presetOf(x)===p);return q?q.id:''};
function gapsOf(c){
  const id=presetIdOf(c.split);if(!id)return[];
  const have=new Set(c.slots.filter(s=>!isWarm(s.ex)).map(s=>{const m=muscleOf(s.ex);return COUNTS_AS[m]||m}));
  return NEEDS[id].filter(m=>!have.has(m)&&!skipped(c.id,'gap',slugOf(m)))}
/* an exercise for a muscle that is missing: one that can be done, done before first, then by name */
function firstFor(m,taken,bases){
  const pool=[...Object.keys(EX),...Object.keys(S.own)].filter(c=>(!has(VBASE,c)||VBASE[c]===c)&&!isWarm(c)&&muscleOf(c)===m&&!taken.has(c)&&!bases.has(baseOf(c))&&canDo(c)&&!(has(S.own,c)&&S.own[c].gone));
  return pool.sort((a,b)=>(lastSets(a)?0:1)-(lastSets(b)?0:1)||exName(a).localeCompare(exName(b),LOC()))[0]||''}
/* The suggestions for one session (a day of the cycle): first the blind spots (gap: add an exercise), then at most 5 swaps:
   twin = the same exercise is in an earlier session of the same split (Push 1, Push 2); time = see staleOf. */
function suggestions(c){
  const out=[],taken=new Set(c.slots.map(s=>s.ex)),bases=new Set(c.slots.map(s=>baseOf(s.ex)));
  for(const m of gapsOf(c)){const to=firstFor(m,taken,bases);if(!to)continue;
    taken.add(to);bases.add(baseOf(to));out.push({slot:'gap-'+slugOf(m),from:'',to,why:[{k:'gap',muscle:m}],est:startWeight(to)})}
  const gaps=out.length;
  const earlier=S.cycle.slice(0,S.cycle.indexOf(c)).filter(x=>x.split&&x.split===c.split);
  for(const s of c.slots){
    if(out.length-gaps>=5)break;
    if(isWarm(s.ex))continue;                          // a warm-up is meant to stay the same
    const twin=earlier.find(x=>x.slots.some(t=>t.ex===s.ex)),why=[];
    if(twin&&!skipped(c.id,'twin',s.ex))why.push({k:'twin',day:twin.id});
    const t=!skipped(c.id,'time',s.ex)&&staleOf(s.ex);if(t)why.push({k:'time',...t});
    if(!why.length)continue;
    const busy=new Set([...taken,...(why.some(w=>w.k==='twin')?earlier.flatMap(x=>x.slots.map(t=>t.ex)):[])]);
    const to=altFor(s.ex,busy,bases);if(!to)continue;
    taken.add(to);bases.add(baseOf(to));out.push({slot:s.id,from:s.ex,to,why,est:startWeight(to)})}
  return out}
/* Start weight for a bench press never done before, from the newest bench press that was done.
   Factors from studies (bench press only), always the cautious end; rounded down to the step of the device. */
const BENCH={'barbell-bench-press':['bb','flat'],'incline-barbell-press':['bb','incline'],'decline-barbell-press':['bb','decline'],
  'dumbbell-bench-press':['db','flat'],'incline-dumbbell-press':['db','incline'],'decline-dumbbell-press':['db','decline'],
  'smith-bench-press':['sm','flat'],'smith-incline-press':['sm','incline']};
const GEAR_F={bb:{db:.35,sm:.95},db:{bb:2.4,sm:2.4*.95},sm:{bb:.95,db:.95*.35}};   // dumbbells: weight of one dumbbell
const ANGLE_F={flat:{incline:.75,decline:.95},incline:{flat:1.2,decline:1.2*.95},decline:{flat:.95,incline:.95*.75}};
function startWeight(id){
  if(!has(BENCH,id)||lastSets(id))return null;
  for(let i=S.hist.length-1;i>=0;i--){const e=S.hist[i].ex.find(x=>x.id!==id&&has(BENCH,x.id)&&x.sets.some(s=>+s.w>0));if(!e)continue;
    const[g0,a0]=BENCH[e.id],[g1,a1]=BENCH[id],w=Math.max(...e.sets.map(s=>+s.w||0));
    const v=w*(g0===g1?1:GEAR_F[g0][g1])*(a0===a1?1:ANGLE_F[a0][a1]),st=stepOf(id),r=Math.floor(v/st+1e-9)*st;
    return r>0?{w:r,per:g1==='db',from:e.id}:null}
  return null}

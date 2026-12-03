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

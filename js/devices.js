"use strict";
/* Plane 2, section 2: the machines of your gym. One machine can hold several exercises.
   GEAR is the list to choose from; S.devices holds the chosen ones as editable copies plus own machines. */
const GEAR=[
 ['g-egym-chest','eGym Chest Press','eGym Brustpresse','Presse pectorale eGym','m',['epress']],
 ['g-d4','Wide Chest Press','Brustpresse breit','Développé assis large','m',['d4']],
 ['g-d8','Incline Chest Press','Schrägbankpresse','Développé incliné','m',['d8']],
 ['g-chest','Chest Press Machine','Brustpresse (Maschine)','Presse pectorale','m',['seated-chest-press-machine']],
 ['g-fly','Fly Machine','Fly-Maschine','Machine papillon','m',['fly','rfly']],
 ['g-lat2','Lateral Raise Machine','Seitenheben-Maschine','Machine élévations latérales','m',['lat2']],
 ['g-assist','Assisted Dip / Pull-up Machine','Dip- und Klimmzug-Maschine','Machine dips et tractions','m',['assisted-dip-machine','assisted-pull-up-machine']],
 ['g-b4','Row Machine','Rudermaschine','Machine à ramer','m',['b4']],
 ['g-ebic','eGym Biceps Curl','eGym Bizeps','eGym curl biceps','m',['ebic']],
 ['g-back','Back Extension','Rückenstrecker','Banc à lombaires','m',['lowb','back-extension-machine']],
 ['g-cable-up','Upper Cable','Oberer Kabelzug','Poulie haute','c',['kneeling-cable-row','straight-arm-pulldown','one-arm-pulldown','trih','cable-face-pull','cable-crunch']],
 ['g-cable-low','Lower Cable','Unterer Kabelzug','Poulie basse','c',['cbic','neck','cable-lateral-raise','cable-front-raise','cable-overhead-extension','one-arm-cable-row','cable-kickback','cable-pull-through','cable-adduction']],
 ['g-cable-dual','Dual Cable','Doppelter Kabelzug','Double poulie','c',['cable-fly','cable-chest-press','cable-rear-delt-fly','dual-cable-curl']],
 ['g-latpd','Lat Pulldown','Latzug','Tirage vertical','c',['latpd']],
 ['g-crow','Cable Row','Ruderzug','Rowing poulie','c',['crow']],
 ['g-kick','Glute Kickback Machine','Kickback-Maschine','Machine kickback fessiers','m',['kick']],
 ['g-lpress','Leg Press','Beinpresse','Presse à cuisses','m',['lpress','leg-press-calf-raise']],
 ['g-hack','Hack Squat Machine','Hackenschmidt-Maschine','Hack squat','m',['hack-squat-machine']],
 ['g-lcurl','Leg Curl','Beincurl-Maschine','Machine curl jambes','m',['lying-leg-curl']],
 ['g-lext','Leg Extension','Beinstrecker','Extension des jambes','m',['lext']],
 ['g-thrust','eGym Hip Thrust','eGym Hip Thrust','eGym hip thrust','m',['thrust']],
 ['g-calf','Calf Machine','Waden-Maschine','Machine à mollets','m',['calfm']],
 ['g-scalf','Seated Calf Machine','Wadenmaschine sitzend','Mollets assis','m',['seated-calf-raise']],
 ['g-addu','Hip Adductor/Abductor','Adduktoren-/Abduktoren-Maschine','Machine adducteurs/abducteurs','m',['addu']],
 ['g-crunch','Crunch Machine','Crunch-Maschine','Machine à crunchs','m',['machine-crunch']],
 ['g-mshould','Shoulder Press Machine','Schulterpresse','Presse à épaules','m',['machine-shoulder-press']],
 ['g-mpull','Pullover Machine','Pullover-Maschine','Machine pull-over','m',['machine-pullover']],
 ['g-mbic','Biceps Machine (preacher)','Bizeps-Maschine (Scott)','Machine à biceps (pupitre)','m',['machine-preacher-curl']],
 ['g-mtri','Triceps Machine','Trizeps-Maschine','Machine à triceps','m',['machine-triceps-extension']],
 ['g-stcalf','Standing Calf Machine','Wadenmaschine stehend','Mollets debout','m',['standing-calf-raise']],
 ['g-db','Dumbbells','Kurzhantel','Haltères','f',['dumbbell-bench-press','dumbbell-fly','dumbbell-shoulder-press','dumbbell-lateral-raise','dumbbell-front-raise','dumbbell-rear-delt-raise','one-arm-dumbbell-row','dumbbell-shrug','dumbbell-upright-row','dumbbell-curl','concentration-curl','overhead-dumbbell-extension','dumbbell-kickback','goblet-squat','walking-lunges','bulgarian-split-squat','step-ups','dumbbell-rdl','dumbbell-leg-curl','sumo-squat']],
 ['g-bb','Barbell','Langhantel','Barre','f',['barbell-bench-press','barbell-overhead-press','barbell-upright-row','barbell-shrug','barbell-row','deadlift','romanian-deadlift','barbell-squat','barbell-lunges','good-morning','barbell-hip-thrust','barbell-calf-raise']],
 ['g-sz','EZ-bar','SZ-Stange','Barre EZ','f',['ezc','sz-preacher-curl','sz-skullcrusher','sz-overhead-extension','sz-upright-row']],
 ['g-smith','Smith Machine','Multipresse (Smith)','Smith machine','f',['smith-squat','smith-bench-press','smith-shoulder-press','smith-row','smith-lunges','smith-calf-raise']],
 ['g-tbar','T-Bar Row','T-Bar-Ruderstange','Barre T (rowing)','f',['t-bar-row']],
 ['g-pullbar','Pull-up Bar','Klimmzugstange','Barre de traction','f',['pullup']],
 ['g-kb','Kettlebell','Kettlebell','Kettlebell','f',['kettlebell-swing','kettlebell-squat','kettlebell-press','kettlebell-row','kettlebell-deadlift']],
].map(([id,en,de,fr,type,exs])=>({id,name:{en,de,fr},type,exs}));
const cardName=ex=>has(VTITLE,ex)?L10(VTITLE[ex]):exName(ex);
const family=ex=>has(VARIANTS,ex)?VARIANTS[ex]:[ex];
const ON_GEAR=new Set(GEAR.flatMap(g=>g.exs.flatMap(e=>VARIANTS[e]||[e])));
/* the free weights every older plan got; of the newer devices a plan only gets those it uses */
const FREE=['g-db','g-bb','g-sz'];
const CABLES=['g-cable-up','g-cable-low','g-cable-dual'];
/* the listed machines that a set of exercises needs; all three cables if any, and always the free weights */
const gearFor=exs=>{const s=new Set(exs),hit=g=>g.exs.some(e=>family(e).some(v=>s.has(v))),cab=GEAR.some(g=>CABLES.includes(g.id)&&hit(g));return clone(GEAR.filter(g=>FREE.includes(g.id)||(cab&&CABLES.includes(g.id))||hit(g)))};
/* v4 and v5 had one cable station and no free-weight devices. Exercises the person removed stay removed, own additions go to the upper cable. */
const OLD_CABLE=['trih','trib','cbic','neck','cable-chest-press','cable-fly','cable-lateral-raise','cable-face-pull','cable-rear-delt-fly','cable-kickback','cable-pull-through','cable-adduction','cable-abduction','cable-crunch'];
/* v16 (app v37): inner and outer thigh are one exercise with two versions, on one machine (also at the cable).
   The two machines become one; a gym number or weight step that was entered stays; a name the person chose stays. */
const HIP_BASE={abdu:'addu','cable-abduction':'cable-adduction'};
const HIP_OLD=[{en:'Hip Adductor',de:'Adduktoren-Maschine',fr:'Machine adducteurs'},{en:'Hip Abductor',de:'Abduktoren-Maschine',fr:'Machine abducteurs'}].map(n=>JSON.stringify(n));
function mergeDev(list,keep,drop,old,base){const out=[];
  for(const d0 of list){const d=clone(d0);d.exs=[...new Set(d.exs.map(e=>base[e]||e))];
    if(d.id===keep||d.id===drop){if(old.includes(JSON.stringify(d.name)))d.name=clone(GEAR.find(g=>g.id===keep).name);
      const a=out.find(x=>x.id===keep);
      if(a){a.exs=[...new Set([...a.exs,...d.exs])];if(!a.nr&&d.nr)a.nr=d.nr;if(!a.step&&d.step)a.step=d.step;continue}
      d.id=keep}
    out.push(d)}
  return out}
const hipUp=list=>mergeDev(list,'g-addu','g-abdu',HIP_OLD,HIP_BASE);
/* v17 (app v39): leg curl lying and seated are one card on one machine; the old leg curl's data became lying (store.js) */
const curlUp=list=>mergeDev(list,'g-lcurl','g-lyingcurl',[JSON.stringify({en:'Lying Leg Curl',de:'Beincurl liegend',fr:'Leg curl allongé'})],{lcurl:'lying-leg-curl'});
function devicesUp(list){
  const out=list.flatMap(d=>{if(d.id!=='g-cable')return[clone(d)];
    const three=clone(GEAR.filter(g=>CABLES.includes(g.id))),gone=OLD_CABLE.filter(e=>!famOf(e).some(v=>d.exs.includes(v))),extra=d.exs.filter(e=>!OLD_CABLE.includes(e));
    for(const g of three)g.exs=g.exs.filter(e=>!gone.includes(e));
    three[0].exs.push(...extra.filter(e=>!three[0].exs.includes(e)));return three});
  for(const g of GEAR)if(FREE.includes(g.id)&&!out.some(d=>d.id===g.id))out.push(clone(g));
  return out}
/* v8: gym numbers left the names and became a field. Renamed devices keep their name. */
const OLD_NR={'g-d4':['D4','Chest Press (D4)','Brustpresse (D4)','Développé assis (D4)'],'g-d8':['D8','Incline Chest Press (D8)','Schrägbankpresse (D8)','Développé incliné (D8)'],'g-b4':['B4','Row Machine (B4)','Rudermaschine (B4)','Machine à ramer (B4)']};
const numberUp=list=>list.map(d=>{if(!has(OLD_NR,d.id))return d;const[nr,en,de,fr]=OLD_NR[d.id],n=d.name,old=isObj(n)&&n.en===en&&n.de===de&&n.fr===fr;
  const cut=t=>t.replace(`(${nr})`,'').replace(/\s+/g,' ').trim()||t;
  return{...d,name:old?{...GEAR.find(g=>g.id===d.id).name}:isObj(n)?{en:cut(n.en),de:cut(n.de),fr:cut(n.fr)}:n.includes(`(${nr})`)?cut(n):n,nr:d.nr||nr}});
/* the gym's numbers for an exercise, in whatever version */
const nrOf=ex=>[...new Set(S.devices.filter(d=>d.nr&&d.exs.some(e=>famOf(e).includes(ex))).map(d=>d.nr))].join(' · ');
function setNr(id,v){const d=devOf(id);if(v)d.nr=v;else delete d.nr}
/* v24: own weight step; empty = the step of its kind */
function setStep(id,v){const d=devOf(id);if(v&&v!==defStep(d))d.step=v;else delete d.step}
const exsOfPlan=d=>[...d.cycle.map(c=>c.slots),...Object.values(d.spare)].flat().map(s=>s.ex);
const alive=e=>!has(S.own,e)||!S.own[e].gone;
const devOf=id=>S.devices.find(d=>d.id===id);
/* What can be chosen, in groups. Own exercises without a machine stay reachable under 'other'. */
function groups(){
  const on=new Set(S.devices.flatMap(d=>d.exs)),own=ownIds().filter(i=>!on.has(i)),cat=Object.keys(EX).filter(i=>(!has(VBASE,i)||VBASE[i]===i)&&(!ON_GEAR.has(i)||EX[i].bw)&&!on.has(i));
  const g=S.devices.map(d=>({id:d.id,name:L10(d.name),exs:d.exs.filter(e=>alive(e)&&!(has(VBASE,e)&&VBASE[e]!==e&&d.exs.includes(VBASE[e])))}));
  g.push({id:'free',name:tx('Free weights'),exs:[...cat.filter(i=>!EX[i].bw),...own.filter(i=>!S.own[i].type&&!S.own[i].bw)]});
  g.push({id:'body',name:tx('Bodyweight'),exs:[...cat.filter(i=>EX[i].bw),...own.filter(i=>S.own[i].bw)]});
  const rest=own.filter(i=>S.own[i].type);if(rest.length)g.push({id:'other',name:tx('Other'),exs:rest});
  return g}
/* the kind a new own exercise gets, as an index into KINDS */
const kindFor=g=>g==='free'?2:g==='body'?3:({m:0,c:1,f:2})[(devOf(g)||{type:'m'}).type];
function addDevice(id){if(!devOf(id))S.devices.push(clone(GEAR.find(g=>g.id===id)))}
function newDevice(name,type){const id='dev-'+uid();S.devices.push({id,name:name.trim(),type,exs:[]});return id}
function delDevice(id){S.devices=S.devices.filter(d=>d.id!==id)}
function linkEx(id,ex){const d=devOf(id);if(!d.exs.includes(ex))d.exs.push(ex)}
function unlinkEx(id,ex){const d=devOf(id);d.exs=d.exs.filter(e=>e!==ex)}

/* ---------- user interface: every device with its exercises, 3D figure, muscle, and sessions ---------- */
let devOpen='',devAdd=false;const unfolded=new Set();   // devices start closed
const nEx=n=>`${n} ${tx(n===1?'exercise':'exercises')}`;
const SECS=['Overview','Devices','Stretching'];
/* v33: Basic shows the first two sections only */
const secs=()=>`<div class="steps" role="group" aria-label="${tx('Exercises')}">${SECS.slice(0,isBasic()?2:3).map((s,i)=>`<button data-sec="${i+1}" aria-pressed="${S.sec===i+1}"><small>${i+1}</small>${tx(s)}</button>`).join('')}</div>`;
const exHTML=()=>secs()+(draft?mkHTML:[libraryHTML,devicesHTML,stretchLibHTML][S.sec-1])();
const db=(a,id,label,sign,x)=>`<button class="mini" data-d="${a}" data-id="${id}"${x?` data-x="${x}"`:''} aria-label="${esc(label)}">${sign}</button>`;
const muscleSel=(attr,m,label)=>`<select ${attr} aria-label="${esc(label)}">${MUSCLES.map(x=>`<option value="${x}"${x===m?' selected':''}>${tx(x)}</option>`).join('')}</select>`;
/* machines in the order of the muscles they train */
const shownGroups=()=>{const k=g=>(devOf(g.id)&&devOf(g.id).type==='f'?100:0)+Math.min(MUSCLES.length,...g.exs.map(e=>MUSCLES.indexOf(muscleOf(e)))),a=groups(),d=a.filter(g=>devOf(g.id));
  return[...d.map(g=>[k(g),g]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]),...a.filter(g=>!devOf(g.id))]};
/* shared by devices and overview */
const versText=ex=>famOf(ex).length>1?`<p class="meta vt">${tx('Versions:')} ${famOf(ex).map(v=>tx(VLABELS[v])).join(' · ')}</p>`:'';
const daysText=ex=>{const u=usedFam(ex);return `<p class="days${u.length?'':' none'}">${u.length?u.map(c=>esc(dayLabel(c))).join(' · '):tx('not assigned')}</p>`};
const mini3D=id=>{const m=exOf(id).scene;return SC[m]?`<canvas class="fig g3" width="200" height="200" data-m="${m}" aria-hidden="true"></canvas>`:'<span class="g3" aria-hidden="true"></span>'};
/* one exercise inside its device */
function exRow(id){
  const n=cardName(id);
  return `<div class="exrow" data-ex="${id}"><div class="rowtop">${figHTML(id)||'<span class="fig0" aria-hidden="true"></span>'}<div class="grow"><h3>${esc(n)}</h3><p class="meta">${tx(muscleOf(id))}</p>${versText(id)}${daysText(id)}${isBasic()?'':warmBtn(isWarm(id),`data-l="warm" data-id="${id}"`,esc(`${n}: ${tx('Warm-up')}`))}</div>${plusBtn(id)}</div>${plusHTML(id)}</div>`}
function editHTML(g){
  const d=devOf(g.id),n=esc(g.name);
  return `<div class="edit">${d?`<input class="txt" data-df="name" data-id="${d.id}" maxlength="60" value="${n}" aria-label="${tx('Name of the device')}"><input class="txt" data-df="nr" data-id="${d.id}" maxlength="20" autocomplete="off" value="${esc(d.nr||'')}" placeholder="${tx('Number in your gym (optional)')}" aria-label="${tx('Number in your gym (optional)')}">${isBasic()?'':`<label class="line stepl"><span class="grow">${tx('Weight step (kg)')}</span><input class="txt" data-df="step" data-id="${d.id}" inputmode="decimal" maxlength="5" autocomplete="off" value="${d.step?d.step:''}" placeholder="${defStep(d)}" aria-label="${esc(`${L10(d.name)}: ${tx('Weight step (kg)')}`)}"></label>`}`:''}
   ${g.exs.map(e=>`<div class="line">${has(S.own,e)?`<input class="txt" data-pf="own" data-id="${e}" maxlength="60" value="${esc(exName(e))}" aria-label="${tx('Name of the exercise')}">`:`<span class="grow">${esc(cardName(e))}</span>`}${muscleSel(`class="mus" data-pf="muscle" data-id="${e}"`,muscleOf(e),`${cardName(e)}: ${tx('Muscle')}`)}${d?db('unlink',d.id,`${tx('Remove')}: ${cardName(e)}`,'✕',e):''}</div>${has(S.own,e)&&!usedFam(e).length?`<button class="link" data-l="del" data-id="${e}" aria-label="${tx('Delete')}: ${esc(exName(e))}">${tx('Delete')}: ${esc(exName(e))}</button>`:''}`).join('')}
   ${d?`<select class="txt" data-df="link" data-id="${d.id}" aria-label="${tx('Add existing exercise')}"><option value="">${tx('Add existing exercise')}</option>${allEx().filter(e=>!d.exs.includes(e.id)&&(!has(VBASE,e.id)||VBASE[e.id]===e.id)).map(e=>`<option value="${e.id}">${esc(e.n)}</option>`).join('')}</select>`:''}
   ${g.id==='other'?'':`<h3>${tx('New exercise')}</h3><div class="own"><input class="txt" id="devex" maxlength="60" autocomplete="off" placeholder="${tx('Name')}" aria-label="${tx('Name of the exercise')}">${muscleSel('class="txt" id="devmus"',g.exs.length?muscleOf(g.exs[0]):'Other',tx('Muscle'))}<button class="wide" data-d="newex" data-id="${g.id}">+ ${tx('Create')}</button></div>`}
   </div>`}
const nrText=id=>{const d=devOf(id);return d&&d.nr?esc(d.nr)+' · ':''};
/* a device is one box; its exercises are inside it. hit = only these exercises, opened (search) */
function groupHTML(g,hit){
  const n=esc(g.name),open=!!hit||unfolded.has(g.id),edit=open&&!hit&&devOpen===g.id,list=[...g.exs].sort(byMuscle),k=list.filter(e=>usedFam(e).length).length;
  return `<section class="box${open?' on':''}" data-box="${g.id}">${devOf(g.id)?`<button class="bx" data-d="del" data-id="${g.id}" aria-label="${tx('Remove device')}: ${n}">✕</button>`:''}<button class="boxh" data-d="fold" data-id="${g.id}" aria-expanded="${open}"${hit?' disabled':''}>${list.length?mini3D(list[0]):'<span class="g3"></span>'}<span class="grow"><b>${n}</b><small><span data-nr="${g.id}">${nrText(g.id)}</span>${nEx(list.length)}${k?` · ${k} ${tx('assigned')}`:''}</small></span><i aria-hidden="true">${hit?'':open?'▾':'▸'}</i></button>
   ${open?`<div class="boxb">${edit?editHTML(g):list.length?list.map(exRow).join(''):`<p class="meta">${tx('No exercises on this device yet.')}</p>`}${hit?'':`<button class="link" data-d="open" data-id="${g.id}" aria-expanded="${edit}" aria-label="${tx(edit?'Done editing':'Edit device')}: ${n}">${edit?'✓ '+tx('Done editing'):'✎ '+tx('Edit device')}</button>`}</div>`:''}</section>`}
/* search: every word must occur in the exercise (any version), its muscle, or the device */
let query='';
const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss');
const words=q=>fold(q).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const hits=(w,e,more)=>{const t=fold([more,cardName(e),...family(e).map(exName),...family(e).map(v=>tx(muscleOf(v)))].join(' '));return w.every(x=>t.includes(x))};
function search(q){const w=words(q);return shownGroups().map(g=>({...g,exs:g.exs.filter(e=>hits(w,e,g.name+' '+((devOf(g.id)||{}).nr||'')))})).filter(g=>g.exs.length)}
const findHTML=()=>`<input class="txt" id="find" type="search" autocomplete="off" placeholder="${tx('Search exercise, muscle or device')}" aria-label="${tx('Search exercise, muscle or device')}" value="${esc(query)}">`;
function listHTML(){
  if(!fold(query).trim())return shownGroups().map(g=>groupHTML(g)).join('');
  const r=search(query),seen=new Set();
  return r.map(g=>{const a=g.exs.filter(e=>!seen.has(e)&&seen.add(e));return a.length?groupHTML({...g,exs:a},true):''}).join('')||`<p class="empty">${tx('Nothing found.')}</p>`}
function searchInput(el){query=el.value;$('#devlist').innerHTML=S.sec===1?boxesHTML():listHTML()}
function devicesHTML(){
  if(devAdd){const free=GEAR.filter(g=>!devOf(g.id));
    return `<button class="link" data-d="back">‹ ${tx('Go back')}</button><h2 class="hd">${tx('Which devices does your gym have?')}</h2>
     ${free.map(g=>`<button class="dev" data-d="add" data-id="${g.id}"><b>+ ${esc(L10(g.name))}</b><small>${g.exs.map(e=>esc(exName(e))).slice(0,3).join(', ')}${g.exs.length>3?' …':''}</small></button>`).join('')||`<p class="meta">${tx('All listed devices are chosen.')}</p>`}
     <div class="card"><h3>${tx('Own device')}</h3><div class="own"><input class="txt" id="devname" maxlength="60" autocomplete="off" placeholder="${tx('Name')}" aria-label="${tx('Name of the device')}"><select class="txt" id="devtype" aria-label="${tx('Kind')}"><option value="m">${tx('Machine')}</option><option value="c">${tx('Cable')}</option><option value="f">${tx('Free weights')}</option></select><button class="wide" data-d="new">+ ${tx('Create')}</button></div></div>`}
  return (sessions().length?'':`<p class="meta">${tx('Your cycle has no training day yet.')}</p><button class="wide" data-step="3">${tx('Set up cycle')}</button>`)
   +findHTML()+mkBtn()+`<div id="devlist">${listHTML()}</div>`+`<button class="finish" data-d="more">+ ${tx('Add device')}</button>`}
function deviceClick(a,id,x){
  if(a==='open'){devOpen=devOpen===id?'':id;render()}
  else if(a==='fold'){if(!unfolded.delete(id))unfolded.add(id);plus={ex:'',split:''};devOpen='';render()}
  else if(a==='more'){devAdd=true;render();scrollTo(0,0)}
  else if(a==='back'){devAdd=false;render();scrollTo(0,0)}
  else if(a==='add'){const n=L10(GEAR.find(g=>g.id===id).name);change(()=>addDevice(id),n+' ✓')}
  else if(a==='new'){const n=$('#devname').value,t=$('#devtype').value;
    if(!okText(n)||n.trim().length>60){toast(tx('Please enter a name.'));return}
    let made='';if(!commit(()=>{made=newDevice(n,t)})){toast(tx(SAVE_FAILED));showWarn();return}
    devAdd=false;devOpen=made;unfolded.add(made);render();const el=$(`[data-d=fold][data-id="${made}"]`);if(el)el.scrollIntoView({block:'center'});toast(n.trim()+' ✓')}
  else if(a==='newex'){const n=$('#devex').value,m=$('#devmus').value;
    if(!okText(n)||n.trim().length>60){toast(tx('Please enter a name.'));return}
    change(()=>{const e=addOwn(n,kindFor(id),m);if(devOf(id))linkEx(id,e)},n.trim()+' ✓')}
  else if(a==='unlink')change(()=>{for(const v of famOf(x))unlinkEx(id,v)});
  else if(a==='del'){const d=devOf(id);
    guard(true,`${tx('Remove device')}: ${L10(d.name)}? ${tx(GEAR.some(g=>g.id===id)?'Its exercises and your history stay. You can bring it back with Add device.':'Its exercises and your history stay.')}`,()=>change(()=>delDevice(id)))}}
function deviceChange(el){
  const id=el.dataset.id;
  if(el.dataset.df==='link'){const v=el.value;if(v)change(()=>linkEx(id,v));return}
  if(el.dataset.df==='step'){const old=devOf(id).step||'',t=num(el.value),v=t===''?0:+t;
    if(t===null||(v&&!okStep(v))){el.value=old;toast(tx('Please enter a step between 0.25 and 50 kg.'));return}
    if(!commit(()=>setStep(id,v))){toast(tx(SAVE_FAILED));el.value=old}
    else el.value=devOf(id).step||'';showWarn();return}
  if(el.dataset.df==='nr'){const v=el.value.trim().slice(0,20),old=devOf(id).nr||'';el.value=v;
    if(v!==old&&!commit(()=>setNr(id,v))){toast(tx(SAVE_FAILED));el.value=old}
    showWarn();const n=$(`[data-nr="${id}"]`);if(n)n.innerHTML=nrText(id);return}
  nameField(el,()=>L10(devOf(id).name),v=>{devOf(id).name=v});
  const b=$(`[data-d=fold][data-id="${id}"] b`);if(b)b.textContent=L10(devOf(id).name)}

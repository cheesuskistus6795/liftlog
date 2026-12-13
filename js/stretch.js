"use strict";
/* Plane: stretching after the workout. One stretch per muscle trained, in the order of the workout, 30 s;
   one-sided stretches 30 s per side, the second side starts by itself after 5 s. v31: every stretch is a card
   that folds open and shut like in training; one is open at a time, because one timer runs. Nothing is stored. */
const STRETCH_S=30,SWITCH_S=5;
/* n = name, h = how to do it, two = one side at a time */
const STRETCHES={
 Chest:{n:{en:'Chest stretch at the door frame',de:'Brust am Türrahmen',fr:'Pectoraux au cadre de porte'},two:true,
  h:{en:'Forearm against a door frame or post, elbow at shoulder height. Step forward until you feel the chest stretch.',de:'Unterarm an einen Türrahmen oder Pfosten, Ellbogen auf Schulterhöhe. Einen Schritt nach vorne, bis die Brust zieht.',fr:'Avant-bras contre un cadre de porte ou un poteau, coude à hauteur d\'épaule. Avance d\'un pas jusqu\'à sentir l\'étirement dans la poitrine.'}},
 Shoulders:{n:{en:'Hands behind the back',de:'Hände hinter dem Rücken',fr:'Mains derrière le dos'},two:false,
  h:{en:'Clasp your hands behind your back, straighten the arms and lift them slowly.',de:'Hände hinter dem Rücken verschränken, Arme strecken und langsam anheben.',fr:'Croise les mains derrière le dos, tends les bras et lève-les lentement.'}},
 'Rear delts':{n:{en:'Arm across the chest',de:'Arm vor der Brust',fr:'Bras devant la poitrine'},two:true,
  h:{en:'Pull one arm across your chest with the other hand, just above the elbow.',de:'Einen Arm mit der anderen Hand knapp über dem Ellbogen quer vor die Brust ziehen.',fr:'Tire un bras devant la poitrine avec l\'autre main, juste au-dessus du coude.'}},
 Triceps:{n:{en:'Overhead triceps stretch',de:'Trizeps über dem Kopf',fr:'Triceps au-dessus de la tête'},two:true,
  h:{en:'Lift one arm and bend it so the hand lies between the shoulder blades. Push the elbow gently back with the other hand.',de:'Einen Arm heben und beugen, die Hand liegt zwischen den Schulterblättern. Mit der anderen Hand den Ellbogen sanft nach hinten drücken.',fr:'Lève un bras et plie-le, la main entre les omoplates. Pousse doucement le coude vers l\'arrière avec l\'autre main.'}},
 Back:{n:{en:'Lat stretch at a post',de:'Latissimus am Pfosten',fr:'Grand dorsal au poteau'},two:false,
  h:{en:'Hold a post at hip height with both hands, arms straight. Sit back and let your back round.',de:'Einen Pfosten auf Hüfthöhe mit beiden Händen halten, Arme gestreckt. Nach hinten setzen und den Rücken rund werden lassen.',fr:'Tiens un poteau à hauteur de hanche à deux mains, bras tendus. Recule les fesses et laisse le dos s\'arrondir.'}},
 Traps:{n:{en:'Neck side stretch',de:'Nacken seitlich',fr:'Nuque sur le côté'},two:true,
  h:{en:'Tilt your head towards one shoulder and let the other shoulder hang down.',de:'Den Kopf zu einer Schulter neigen, die andere Schulter hängen lassen.',fr:'Penche la tête vers une épaule et laisse l\'autre épaule descendre.'}},
 Biceps:{n:{en:'Biceps at the wall',de:'Bizeps an der Wand',fr:'Biceps contre le mur'},two:true,
  h:{en:'Hand flat on the wall behind you at shoulder height, arm straight. Slowly turn your body away.',de:'Hand flach hinter dir auf Schulterhöhe an die Wand, Arm gestreckt. Den Körper langsam wegdrehen.',fr:'Main à plat contre le mur derrière toi à hauteur d\'épaule, bras tendu. Tourne lentement le corps de l\'autre côté.'}},
 'Lower back':{n:{en:'Knees to chest',de:'Knie zur Brust',fr:'Genoux à la poitrine'},two:false,
  h:{en:'Lie on your back and pull both knees to your chest.',de:'Auf den Rücken legen und beide Knie zur Brust ziehen.',fr:'Allonge-toi sur le dos et ramène les deux genoux vers la poitrine.'}},
 Glutes:{n:{en:'Figure four',de:'Vierer-Stellung',fr:'Position en quatre'},two:true,
  h:{en:'Lie on your back, put one ankle on the other knee and pull the lower leg towards you.',de:'Auf den Rücken legen, einen Fussknöchel aufs andere Knie legen und das untere Bein zu dir ziehen.',fr:'Allonge-toi sur le dos, pose une cheville sur l\'autre genou et tire la jambe du dessous vers toi.'}},
 Quads:{n:{en:'Standing quad stretch',de:'Oberschenkel vorne im Stehen',fr:'Quadriceps debout'},two:true,
  h:{en:'Stand on one leg and pull the other heel to your bottom. Knees together, hips forward.',de:'Auf einem Bein stehen, die andere Ferse zum Gesäss ziehen. Knie zusammen, Hüfte nach vorne.',fr:'Tiens-toi sur une jambe et ramène l\'autre talon vers les fesses. Genoux serrés, hanches en avant.'}},
 Hamstrings:{n:{en:'Hamstrings on a bench',de:'Oberschenkel hinten an der Bank',fr:'Ischio-jambiers sur un banc'},two:true,
  h:{en:'Put one heel on a bench, leg straight. Lean forward from the hips with a straight back.',de:'Eine Ferse auf eine Bank, Bein gestreckt. Mit geradem Rücken aus der Hüfte nach vorne lehnen.',fr:'Pose un talon sur un banc, jambe tendue. Penche-toi en avant depuis les hanches, dos droit.'}},
 Adductors:{n:{en:'Butterfly',de:'Schmetterling',fr:'Papillon'},two:false,
  h:{en:'Sit with the soles of your feet together and let your knees sink towards the floor.',de:'Hinsetzen, Fusssohlen zusammen und die Knie Richtung Boden sinken lassen.',fr:'Assieds-toi, plantes des pieds l\'une contre l\'autre, et laisse les genoux descendre vers le sol.'}},
 Abductors:{n:{en:'Crossed leg twist',de:'Bein überkreuzt',fr:'Jambe croisée'},two:true,
  h:{en:'Sit, put one foot over the other knee and turn your upper body towards the raised knee.',de:'Hinsetzen, einen Fuss über das andere Knie stellen und den Oberkörper zum aufgestellten Knie drehen.',fr:'Assieds-toi, pose un pied de l\'autre côté du genou et tourne le buste vers le genou levé.'}},
 Calves:{n:{en:'Calf at the wall',de:'Wade an der Wand',fr:'Mollet contre le mur'},two:true,
  h:{en:'Hands on the wall, one leg back with the heel on the floor and the knee straight. Lean forward.',de:'Hände an die Wand, ein Bein nach hinten, Ferse am Boden, Knie gestreckt. Nach vorne lehnen.',fr:'Mains contre le mur, une jambe en arrière, talon au sol et genou tendu. Penche-toi en avant.'}},
 Abs:{n:{en:'Cobra',de:'Kobra',fr:'Cobra'},two:false,
  h:{en:'Lie on your stomach, hands under the shoulders. Push your upper body up, hips stay on the floor.',de:'Auf den Bauch legen, Hände unter die Schultern. Oberkörper hochdrücken, die Hüfte bleibt am Boden.',fr:'Allonge-toi sur le ventre, mains sous les épaules. Pousse le buste vers le haut, les hanches restent au sol.'}},
};
/* v30: the 3D figure of each stretch (figures.js) */
const STRETCH_SC={Chest:'sChest',Shoulders:'sShould','Rear delts':'sRear',Triceps:'sTri',Back:'sBack',Traps:'sTraps',Biceps:'sBi','Lower back':'sLow',
  Glutes:'sGlute',Quads:'sQuad',Hamstrings:'sHam',Adductors:'sAdd',Abductors:'sAbd',Calves:'sCalf',Abs:'sAbs'};
function stretchFig(m){const n=esc(L10(STRETCHES[m].n)),sc=STRETCH_SC[m];
  return SC[sc]?`<button class="figbtn" data-zoom="${sc}" data-title="${n}" aria-label="${tx('Enlarge')}: ${n}"><canvas class="fig" width="320" height="320" data-m="${sc}"></canvas></button>`:''}
/* plane 2, section 3: every stretch, by muscle in the order of the overview; to look at only */
function stretchLibHTML(){
  return `<p class="meta">${tx('One stretch per muscle. After the workout they come by themselves.')}</p>`+MUSCLES.filter(m=>has(STRETCHES,m)).map(m=>{const s=STRETCHES[m];
    return `<div class="exrow stlib"><div class="rowtop">${stretchFig(m)}<div class="grow"><h3>${esc(L10(s.n))}</h3><p class="meta">${tx(m)} · ${s.two?tx('30 s per side'):tx('30 s')}</p></div></div><p class="how">${esc(L10(s.h))}</p></div>`}).join('')}
/* where we are: hid = the workout, open = the card that is open (-1 none), done = finished cards,
   side 0/1, phase ready | run | switch, end = when the countdown ends */
let stp={hid:'',open:0,done:[],side:0,phase:'ready',end:0},sTick=null;
const lastWorkout=()=>{for(let i=S.hist.length-1;i>=0;i--)if(!S.hist[i].seed)return S.hist[i];return null};
/* the muscles of a workout that have a stretch, each once, in the order of the workout */
function stretchList(h){const a=[];for(const e of h.ex){const m=muscleOf(e.id);if(has(STRETCHES,m)&&!a.includes(m))a.push(m)}return a}
const stretchOf=()=>S.hist.find(h=>h.id===stp.hid)||null;
function stretchStart(hid){clearInterval(sTick);sTick=null;stp={hid,open:0,done:[],side:0,phase:'ready',end:0}}
/* a running stretch stops and starts again from its beginning next time */
function stretchStop(){clearInterval(sTick);sTick=null;stp.side=0;stp.phase='ready'}
const stretchLeave=()=>{if(stp.phase!=='ready')stretchStop()};
function stretchRun(sec,phase){try{actx=actx||new(window.AudioContext||window.webkitAudioContext)()}catch(e){}
  stp.phase=phase;stp.end=Date.now()+sec*1000;clearInterval(sTick);sTick=setInterval(stretchTick,250)}
/* a finished stretch folds shut with a tick; the next one not done opens, it starts on Start */
function stretchDone(){const n=stretchList(stretchOf()).length,k=stp.open;stretchStop();if(!stp.done.includes(k))stp.done.push(k);
  const next=[...Array(n).keys()].map(i=>(k+1+i)%n).find(i=>!stp.done.includes(i));stp.open=next===undefined?-1:next}
function stretchTick(){
  const left=Math.ceil((stp.end-Date.now())/1000),t=$('#stt');
  if(left>0){if(t)t.textContent=fmt(left);return}
  clearInterval(sTick);sTick=null;const s=STRETCHES[stretchList(stretchOf())[stp.open]];
  if(stp.phase==='run'){beep();if(navigator.vibrate)try{navigator.vibrate([200,100,200])}catch(e){}
    if(s&&s.two&&stp.side===0){stp.side=1;stretchRun(SWITCH_S,'switch')}else stretchDone()}
  else if(stp.phase==='switch')stretchRun(STRETCH_S,'run');
  if(S.view==='stretch')render()}
function stretchClick(a){
  if(a==='start'&&stp.open>=0)stretchRun(STRETCH_S,'run');
  else if(a==='stop')stretchStop();
  render()}
/* tapping a card opens it, tapping the open one folds it; either way a running timer stops */
function stretchFold(k){stretchStop();stp.open=stp.open===k?-1:k;render();const f=$(`[data-so="${k}"]`);if(f)f.focus({preventScroll:true})}
const sideTxt=s=>!s.two?tx('Both sides'):stp.side?tx('Right side'):tx('Left side');
function stretchCard(m,k){
  const s=STRETCHES[m],n=esc(L10(s.n)),done=stp.done.includes(k);
  if(stp.open!==k)return `<div class="xf folded stf${done?'':' todo'}"><h2><button class="foldbtn" data-so="${k}" aria-expanded="false">${done?'<i aria-hidden="true">✓</i>':''}<span>${n}</span><small>${tx(m)}</small><i aria-hidden="true">▾</i></button></h2></div>`;
  const run=stp.phase!=='ready',left=run?Math.max(0,Math.ceil((stp.end-Date.now())/1000)):STRETCH_S;
  return `<section class="ex stc" aria-live="polite"><div class="top"><div><h2>${n}${done?' <i class="ok" aria-hidden="true">✓</i>':''}</h2><p class="meta">${tx(m)} · ${s.two?tx('30 s per side'):tx('30 s')}</p></div>${stretchFig(m)}</div><p class="how">${esc(L10(s.h))}</p>
   <div class="stt${stp.phase==='switch'?' sw':''}"><span id="stt">${fmt(left)}</span><small>${stp.phase==='switch'?tx('Switch sides'):sideTxt(s)}</small></div>
   ${run?`<button class="wide" data-st="stop">${tx('Stop')}</button>`:`<button class="finish" data-st="start">${tx(done?'Again':'Start')}</button>`}
   <div class="acts"><button class="link" data-so="${k}" aria-expanded="true" aria-label="${tx('Collapse')}: ${n}">▴ ${tx('Collapse')}</button></div></section>`}
function stretchHTML(){
  let h=stretchOf();if(!h){h=lastWorkout();if(h)stretchStart(h.id)}
  if(!h)return `<p class="empty">${tx('Nothing to stretch yet. Finish a workout first.')}</p><button class="finish" data-view="train">${tx('Go to the workout')}</button>`;
  const list=stretchList(h),when=new Date(h.date).toLocaleDateString(LOC(),{weekday:'short',day:'numeric',month:'short'}),all=list.length&&stp.done.length>=list.length;
  const top=`<h2 class="hd">${tx('Stretching')}</h2><p class="meta">${esc(sessName(h.session,h.name))} · ${esc(when)} · ${stp.done.length}/${list.length} ${tx('done')}</p>`;
  if(!list.length)return top+`<p class="empty">${tx('No stretch for the muscles of this workout.')}</p>`;
  return top+list.map(stretchCard).join('')+(all?`<p class="empty">${tx('Stretching done. Well done!')}</p>`:'')+`<button class="finish" data-view="train">${tx(all?'Go to the workout':'Finish stretching')}</button>`}

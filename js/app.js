"use strict";
/* Page shell, navigation and events. Add a plane by adding a line to VIEWS. */
const VIEWS={plan:['Plan',planHTML],ex:['Exercises',exHTML],train:['Workout',trainHTML],stretch:['Stretching',stretchHTML],more:['Menu',moreHTML]};
/* v29: two areas on top. Planning holds planes 1 and 2, Train holds the workout and stretching (later cardio). */
const AREAS=[['plan','plan','Planning'],['work','train','Train']],AREA={plan:'plan',ex:'plan',train:'work',stretch:'work'};
function subHTML(area){
  if(area==='plan')return ['plan','ex'].map((v,i)=>{const ok=[planReady,exReady][i]();return `<button data-view="${v}" aria-pressed="${S.view===v}"><i aria-hidden="true">${ok?'✓':i+1}</i><b>${tx(VIEWS[v][0])}</b>${ok?`<span class="vh">, ${tx('Done')}</span>`:''}</button>`}).join('<span class="go" aria-hidden="true">›</span>');
  if(area==='work')return isBasic()?'':['train','stretch'].map(v=>`<button data-view="${v}" aria-pressed="${S.view===v}"><b>${tx(VIEWS[v][0])}</b></button>`).join('');
  return''}
const SHELL=`<div id="toast" role="status"></div>
<div id="zoom" hidden role="dialog" aria-modal="true" aria-labelledby="zt"><div class="zin"><div class="zh"><h2 id="zt"></h2><button id="zx" data-zclose></button></div><canvas id="zc" class="fig" width="760" height="760"></canvas></div></div>
<div id="ask" hidden role="alertdialog" aria-modal="true" aria-labelledby="askt"><div class="zin"><p id="askt"></p><div id="askb"></div></div></div>
<div id="page"><main><header><h1>Lift Log</h1><div class="hr"><button id="ab" data-ab></button><button id="gear" data-view="more">⚙</button><select id="lang"><option value="en">EN</option><option value="de">DE</option><option value="fr">FR</option></select></div></header><nav class="views" id="views"></nav><nav class="sub" id="sub" hidden></nav>
<div id="warn" role="alert" hidden></div><div id="remind" hidden></div><div id="app"></div></main>
<div id="timer"><div id="next" role="status"></div><div class="in"><div id="tm">0:00</div><div class="lbl" id="tl"></div><button data-t="-15">−15</button><button data-t="15">+15</button><button data-t="0"></button></div></div></div>`;
const WARN={corrupt:'Saved data could not be read. The original was kept; the app started fresh.',newer:'This data comes from a newer app version. Nothing will be saved here.',blocked:'This browser blocks storage. Nothing will be saved.',full:'Saving failed. Your latest changes are not stored.',move:'There was no room to copy your data before the update. Nothing will be saved, so nothing is lost.'};
let tt;function toast(m){const el=$('#toast');el.textContent=m;el.style.display='block';clearTimeout(tt);tt=setTimeout(()=>el.style.display='none',2600)}
/* a button's identity across re-renders, so keyboard focus survives them */
const focusSel=el=>el&&el.closest&&el.closest('#app,#views,#sub,#remind,.hr')&&Object.keys(el.dataset).length?el.tagName.toLowerCase()+Object.entries(el.dataset).map(([k,v])=>`[data-${k}="${CSS.escape(v)}"]`).join(''):'';
function showWarn(){
  const p=Store.problem,w=$('#warn');let m=p?tx(WARN[p]):'';
  if(p==='corrupt'&&Store.locked)m=tx('Saved data could not be read or backed up. Nothing will be saved, so it is not overwritten.');
  w.hidden=!m;if(w.textContent!==m)w.textContent=m}
let shown='';
/* v33: Basic never shows the goal, the stretching library or stretching */
function basicFix(){if(!isBasic())return;if(S.view==='stretch')S.view='train';if(S.step===1)S.step=2;if(S.sec===3)S.sec=1}
/* the whole app turns once and comes back in the other mode */
function switchMode(){
  const to=isBasic()?'adv':'basic';
  change(()=>{S.mode=to},tx(to==='basic'?'Basic: only the essentials.':'Advanced: all functions.'));
  const p=$('#page');p.classList.remove('flip');void p.offsetWidth;p.classList.add('flip');$('#ab').focus({preventScroll:true});
  // v34: the turned page must be dropped at once afterwards; otherwise phones paint only part of the screen
  clearTimeout(flipT);flipT=setTimeout(endFlip,900);p.addEventListener('animationend',endFlip,{once:true})}
let flipT=0;
function endFlip(){clearTimeout(flipT);$('#page').classList.remove('flip')}
function render(){
  basicFix();
  const tl=$('#tline'),sx0=tl?tl.scrollLeft:0;
  const sel=focusSel(document.activeElement);
  $('#views').setAttribute('aria-label',tx('Menu'));
  const area=AREA[S.view]||'',sub=subHTML(area);if(S.view!=='stretch')stretchLeave();
  $('#views').innerHTML=AREAS.map(([a,v,l])=>`<button data-view="${v}" aria-pressed="${area===a}"><b>${tx(l)}</b></button>`).join('');
  const sb=$('#sub');sb.innerHTML=sub;sb.hidden=!sub;sb.setAttribute('aria-label',tx(area==='plan'?'Planning':'Train'));
  $('#app').innerHTML=VIEWS[S.view][1]();
  const ab=$('#ab');ab.textContent=tx(isBasic()?'Basic':'Advanced');ab.setAttribute('aria-label',`${tx(isBasic()?'Basic':'Advanced')}. ${tx(isBasic()?'Switch to Advanced':'Switch to Basic')}`);
  $('#gear').setAttribute('aria-label',tx('Menu'));$('#gear').setAttribute('aria-pressed',S.view==='more');
  $('#zx').textContent=tx('Close');document.documentElement.lang=S.lang;
  const l=$('#lang');l.value=S.lang;l.setAttribute('aria-label',tx('Language'));
  $('#timer [data-t="0"]').textContent=tx('Skip');if(!$('#timer').classList.contains('on'))$('#tl').textContent=tx('Rest');
  showWarn();showReminder();
  const t2=$('#tline'),now=S.view+S.pos;
  if(t2){const b=t2.querySelector('[aria-pressed=true]');if(shown===now)t2.scrollLeft=sx0;else if(b)t2.scrollLeft=b.offsetLeft-(t2.clientWidth-b.offsetWidth)/2}
  shown=now;
  if(sel){const el=$(sel);if(el)el.focus({preventScroll:true})}}
let back='';
function modal(id,open){
  if(open)back=focusSel(document.activeElement);
  $(id).hidden=!open;$('#page').inert=open;document.body.style.overflow=open?'hidden':'';
  if(!open){const el=back&&$(back);if(el)el.focus({preventScroll:true})}}
function openZoom(m,title){modal('#zoom',true);$('#zt').textContent=title;$('#zc').dataset.m=m;$('#zx').focus()}
let askCb=null;
function ask(text,options,cb){modal('#ask',true);askCb=cb;$('#askt').textContent=text;
  $('#askb').innerHTML=options.map(([k,l])=>`<button data-ans="${k}">${esc(tx(l))}</button>`).join('');$('#askb button:last-child').focus()}
function answer(k){const cb=askCb;askCb=null;modal('#ask',false);if(cb)cb(k)}
function doFinish(withLoose){
  const r=finishWorkout(withLoose);
  if(r==='ok'){opened.clear();foldShut.clear();stopTimer();
    // v29: straight on to stretching the muscles just trained
    const h=lastWorkout();if(!isBasic()&&h&&stretchList(h).length){stretchStart(h.id);S.view='stretch';save()}
    render();scrollTo(0,0);toast(tx('Workout saved.'));return}
  render();toast(tx({empty:'Mark at least one set done first.',bad:'Check the highlighted values first.',unsaved:'Saving failed. Your workout is still open.'}[r]))}
function finish(){
  const r=review();
  if(r.bad){render();toast(tx('Check the highlighted values first.'));return}
  if(!r.loose){doFinish(false);return}
  ask(`${tx('Sets filled in but not ticked:')} ${r.loose}`,[['with','Save them too'],...(r.done?[['without','Leave them out']]:[]),['no','Keep training']],k=>{if(k!=='no')doFinish(k==='with')})}
function wipe(){ask(tx('Delete all saved workouts?')+(unsaved()?` ${tx('Not backed up:')} ${unsaved()}`:''),[['yes','Delete all data'],['no','Cancel']],k=>{
  if(k!=='yes')return;if(!commit(()=>{S.hist=[];S.cur={};S.saved=[];S.later=0;S.done={}})){toast(tx('Saving failed. Your latest changes are not stored.'))}render()})}
function onClick(e){
  const t=e.target.closest('button');
  if(!t){if(e.target.id==='zoom')modal('#zoom',false);return}
  const d=t.dataset;
  if('t'in d){timerClick(+d.t);return}
  if('zclose'in d){modal('#zoom',false);return}
  if('ab'in d){switchMode();return}
  if('ans'in d){answer(d.ans);return}
  if(d.zoom){openZoom(d.zoom,d.title);return}
  if(d.turn){turn(d.turn);return}
  if(d.q){plusClick(d.q,d.x,d.v);return}
  if(d.ver){pickVersion(d.id,d.ver);return}
  if(d.w){toolClick(d.w,d.id);return}
  if(d.tools){tools=tools===d.tools?'':d.tools;render();return}
  if(d.metric){setMetric(d.metric,d.id);return}
  if(d.mode){setMode(d.mode,d.id);return}
  if(d.fold){toggleFold(d.fold);return}
  if(d.n){mkClick(d.n,d.id);return}
  if('addex'in d){fPick=false;draft=null;S.view='ex';S.sec=1;fSplit='';fNo=0;fOrder=false;query='';plus={ex:'',split:''};tools='';scrollTo(0,0);save();render();return}
  if(d.d){deviceClick(d.d,d.id,d.x);return}
  if(d.m){const s=fSplit?mShut:mOpen;if(!s.delete(d.m))s.add(d.m);plus={ex:'',split:''};render();return}
  if('f'in d){fPick=false;fSplit=d.f;mOpen.clear();mShut.clear();plus={ex:'',split:''};fOrder=false;render();return}
  if('no'in d){fPick=false;fNo=+d.no;fOrder=false;render();return}
  if('order'in d){orderClick();render();scrollTo(0,0);return}
  if(d.pick){pickOrder(d.pick);render();scrollTo(0,0);return}
  if('orderdone'in d){fPick=fOrder=false;fNo=0;render();scrollTo(0,0);return}
  if('arr'in d){arrange=!arrange;tools='';render();scrollTo(0,0);const f=$('[data-arr]');if(f)f.focus({preventScroll:true});return}
  if(d.l){libClick(d.l,d.id);return}
  if(d.cs){coachClick(d.cs,d.id,d.x);return}
  if(d.st){stretchClick(d.st);return}
  if('so'in d){stretchFold(+d.so);return}
  if(d.he){histOpen(d.he,d.x);return}
  if(d.hx){histAct(d.hx,d);return}
  if(d.roll){rollDice(d.roll);return}
  if('finish'in d){finish();return}
  if(d.bk){backupClick(d.bk);return}
  if('wipe'in d){wipe();return}
  if('g'in d){setGoal(d.g);return}
  if(d.c){cycleClick(d.c,d.id);return}
  if(d.p){planClick(d.p,d.id);return}
  if(d.step||d.sec||d.view||d.day){draft=null;fPick=arrange=false}
  if(d.step){S.view='plan';S.step=+d.step;scrollTo(0,0)}
  else if(d.sec){S.view='ex';S.sec=+d.sec;query='';plus={ex:'',split:''};tools='';devAdd=false;scrollTo(0,0)}
  else if(d.view){S.view=d.view;query='';plus={ex:'',split:''};tools='';devAdd=false;scrollTo(0,0)}
  else if(d.day){tools='';S.pos=d.day;scrollTo(0,0)}
  else if(d.done){const[id,i]=d.done.split(':'),slot=slotOf(id),s=entry(slot).sets[+i];
    if(!toggleDone(slot,+i))toast(tx('Check the highlighted values first.'));else if(s.d){
      startTimer(restOf(slot));
      if(complete(entry(slot))){opened.delete(tkey(slot));foldShut.delete(tkey(slot));if(tools===slot.id)tools='';save();render();const f=$(`[data-fold="${slot.id}"]`);if(f)f.focus({preventScroll:true});return}}}
  else if(d.add)addSet(slotOf(d.add));
  else if(d.rem){if(!removeSet(slotOf(d.rem)))toast(tx('Ticked sets and the last set stay.'))}
  else return;
  save();render()}
function boot(backend){
  load(backend);$('#root').innerHTML=SHELL;
  document.addEventListener('click',onClick);document.addEventListener('pointerdown',dragStart);
  document.addEventListener('input',e=>{const el=e.target;if(el.id==='find'){searchInput(el);return}if(el.id.startsWith('mk')){mkInput(el);return}if(el.dataset.hk){histInput(el);return}if(!el.dataset.k)return;
    const en=entry(slotOf(el.dataset.e));en.sets[+el.dataset.i][el.dataset.k]=el.value;en.mod=1;
    if(el.tagName==='INPUT')el.toggleAttribute('aria-invalid',(el.dataset.k==='w'?num:reps)(el.value)===null);
    if(el.hasAttribute('aria-invalid'))el.setAttribute('aria-invalid','true');
    save();showWarn()});
  document.addEventListener('change',e=>{const el=e.target;if(el.dataset.hk)histInput(el);else if(el.dataset.rest)pauseChange(el);else if(el.dataset.cf)cycleChange(el);else if(el.dataset.pf)planChange(el);else if(el.dataset.df)deviceChange(el)});
  $('#lang').addEventListener('change',e=>{S.lang=e.target.value;save();render()});
  document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!$('#zoom').hidden)modal('#zoom',false);else if(!$('#ask').hidden)answer('no')});
  home();startFit();save();render();fit();requestAnimationFrame(loop)}

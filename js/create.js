"use strict";
/* Plane 2: create an own exercise, with a machine chosen from the gallery of saved devices if wanted */
let draft=null;                                          // open form: {name,muscle,dev,step,warm}; only for the moment
const warmBtn=(on,attrs,label)=>`<button class="chip warm" ${attrs} aria-pressed="${!!on}"${label?` aria-label="${label}"`:''}>${on?'✓ ':''}${tx('Warm-up')}</button>`;
const nb=(a,l,id,cls,off)=>`<button class="${cls||'wide'}" data-n="${a}"${id?` data-id="${id}"`:''}${off?' aria-pressed="true"':''}>${l}</button>`;
const mkBtn=()=>nb('open','+ '+tx('Own exercise'));
const mkHTML=()=>draft.step==='gal'?galleryHTML():formHTML();
function formHTML(){
  const d=devOf(draft.dev);
  return nb('close','‹ '+tx('Go back'),'','link')+`<h2 class="hd">${tx('Own exercise')}</h2><div class="mkf">
   <label>${tx('Name')}<input class="txt" id="mkname" maxlength="60" autocomplete="off" value="${esc(draft.name)}"></label>
   <label>${tx('Muscle')}<select class="txt" id="mkmus"><option value="">${tx('Please choose')}</option>${MUSCLES.map(m=>`<option value="${m}"${m===draft.muscle?' selected':''}>${tx(m)}</option>`).join('')}</select></label>
   <button class="mkdev" data-n="gal">${d?tileIn(d):`<span class="grow"><b>${tx('Machine (optional)')}</b></span>`}<i aria-hidden="true">›</i></button>
   ${isBasic()?'':`<div class="line">${warmBtn(draft.warm,'data-n="warm"')}<small class="meta">${tx('Always 2 sets, stays light')}</small></div>`}
   ${nb('save',tx('Create'),'','finish')}</div>`}
const tileIn=d=>{const l=groups().find(g=>g.id===d.id).exs;return `${l.length?mini3D([...l].sort(byMuscle)[0]):'<span class="g3" aria-hidden="true"></span>'}<span class="grow"><b>${esc(L10(d.name))}</b><small>${nrText(d.id)}${nEx(l.length)}</small></span>`};
const galleryHTML=()=>nb('form','‹ '+tx('Go back'),'','link')+`<h2 class="hd">${tx('Which machine?')}</h2><div class="gal">`
   +nb('dev',`<span class="grow"><b>${tx('No machine')}</b></span>`,'','tile',!draft.dev)
   +shownGroups().filter(g=>devOf(g.id)).map(g=>nb('dev',tileIn(devOf(g.id)),g.id,'tile',draft.dev===g.id)).join('')
   +`</div><div class="card"><h3>+ ${tx('New device')}</h3><div class="own"><input class="txt" id="mkdn" maxlength="60" autocomplete="off" placeholder="${tx('Name')}" aria-label="${tx('Name of the device')}"><select class="txt" id="mkdt" aria-label="${tx('Kind')}"><option value="m">${tx('Machine')}</option><option value="c">${tx('Cable')}</option><option value="f">${tx('Free weights')}</option></select>${nb('newdev','+ '+tx('Create'))}</div></div>`;
/* typed text is kept at once, so nothing that redraws the page can lose it */
function mkInput(el){if(draft&&el.id==='mkname')draft.name=el.value;else if(draft&&el.id==='mkmus')draft.muscle=el.value}
function mkPick(id){draft.dev=id;draft.step='form';const g=id&&groups().find(g=>g.id===id);if(g&&g.exs.length&&!draft.muscle)draft.muscle=muscleOf([...g.exs].sort(byMuscle)[0])}
/* a new exercise without a machine is a plain weight */
function mkSave(){
  const n=draft.name.trim(),{muscle,dev,warm}=draft;let e='';
  if(!okText(n)||n.length>60){toast(tx('Please enter a name.'));$('#mkname').focus();return}
  if(!MUSCLES.includes(muscle)){toast(tx('Please choose a muscle.'));$('#mkmus').focus();return}
  if(!commit(()=>{const d=devOf(dev);e=addOwn(n,d?kindFor(dev):2,muscle,warm);if(d)linkEx(dev,e)})){toast(tx(SAVE_FAILED));showWarn();return}
  // show it at once, ready to be assigned
  draft=null;query='';fSplit='';fNo=0;fOrder=false;mOpen.add(muscle);unfolded.add(dev||'free');plus={ex:e,split:''};
  render();const el=$(`[data-ex="${e}"]`);if(el)el.scrollIntoView({block:'center'});const p=$(`[data-q=open][data-x="${e}"]`);if(p)p.focus({preventScroll:true});toast(n+' ✓')}
function mkClick(a,id){
  if(a==='open'){draft={name:'',muscle:'',dev:'',step:'form',warm:false};render();scrollTo(0,0);$('#mkname').focus()}
  else if(a==='warm'){draft.warm=!draft.warm;render();$('[data-n=warm]').focus()}
  else if(a==='close'){draft=null;render();scrollTo(0,0);$('[data-n=open]').focus()}
  else if(a==='gal'){draft.step='gal';render();scrollTo(0,0);$('[data-n=form]').focus()}
  else if(a==='form'){draft.step='form';render();scrollTo(0,0);$('[data-n=gal]').focus()}
  else if(a==='dev'){mkPick(id||'');render();scrollTo(0,0);$('[data-n=gal]').focus()}
  else if(a==='newdev'){const n=$('#mkdn').value,t=$('#mkdt').value;let d='';
    if(!okText(n)||n.trim().length>60){toast(tx('Please enter a name.'));return}
    if(!commit(()=>{d=newDevice(n,t)})){toast(tx(SAVE_FAILED));showWarn();return}
    mkPick(d);render();scrollTo(0,0);$('[data-n=gal]').focus();toast(n.trim()+' ✓')}
  else if(a==='save')mkSave()}

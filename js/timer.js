"use strict";
/* rest timer */
let endAt=0,tick=null,bye=null,actx=null;
const fmt=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
/* after the end: a small pop-up, then everything closes by itself */
const LINGER=10000;
function startTimer(sec){
  try{actx=actx||new(window.AudioContext||window.webkitAudioContext)()}catch(e){}
  endAt=Date.now()+sec*1000;$('#timer').classList.add('on');$('#timer').classList.remove('end');$('#tl').textContent=tx('Rest');
  clearTimeout(bye);$('#next').textContent='';clearInterval(tick);tick=setInterval(upd,250);upd()}
function stopTimer(){clearTimeout(bye);$('#next').textContent='';clearInterval(tick);$('#timer').classList.remove('on','end')}
function upd(){
  const left=Math.ceil((endAt-Date.now())/1000);
  if(left>0){$('#tm').textContent=fmt(left);return}
  $('#tm').textContent='0:00';$('#tl').textContent=tx('Rest over.');$('#timer').classList.add('end');
  $('#next').innerHTML=`<button data-t="0">${tx('Next set')}</button>`;clearTimeout(bye);bye=setTimeout(stopTimer,LINGER);
  clearInterval(tick);beep();if(navigator.vibrate)try{navigator.vibrate([200,100,200])}catch(e){}}
function beep(){
  if(!actx)return;try{[0,.25,.5].forEach(d=>{const o=actx.createOscillator(),g=actx.createGain();o.frequency.value=880;g.gain.value=.15;
    o.connect(g);g.connect(actx.destination);o.start(actx.currentTime+d);o.stop(actx.currentTime+d+.15)})}catch(e){}}
function timerClick(v){
  if(v===0){stopTimer();return}
  if($('#timer').classList.contains('end')){if(v>0)startTimer(v);return}
  endAt+=v*1000;upd()}

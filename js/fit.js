"use strict";
// Phones that show the desktop version of a page lay out at ~1000px and shrink it; scale up to the real screen width.
/* Some phone browsers/wrappers lay the page out ~980px wide and only show a slice of it.
   Measure the slice that is actually visible (IntersectionObserver works across iframes) and fit the app into it. */
let vis=null,io=null;
function fit(){
  const R=document.documentElement,B=document.body,m=document.querySelector('main'),w=innerWidth,sw=screen.width,
    wide=navigator.maxTouchPoints>0&&sw>0&&w>sw*1.1;
  if(!wide){R.classList.remove('ph');B.style.zoom='';['--vl','--vw','--vc'].forEach(k=>R.style.removeProperty(k));m.style.maxWidth=m.style.marginLeft=m.style.marginRight='';return}
  // visible slice of the (too wide) layout, in layout px; scale the app so it renders at the phone's real size
  const vw=vis&&vis.w>40?Math.min(vis.w,w):sw,vl=vis&&vis.w>40?Math.max(0,Math.min(vis.l,w-vw)):0,z=Math.max(1,vw/sw),cw=vw/z,cl=vl/z;
  R.classList.add('ph');B.style.zoom=z===1?'':z.toFixed(4);
  R.style.setProperty('--vl',cl+'px');R.style.setProperty('--vw',cw+'px');R.style.setProperty('--vc',(cl+cw/2)+'px');
  m.style.maxWidth=cw+'px';m.style.marginLeft=cl+'px';m.style.marginRight='0'}
function probe(){
  if(!('IntersectionObserver' in window)||!(navigator.maxTouchPoints>0&&innerWidth>screen.width*1.1))return;
  try{io&&io.disconnect();io=new IntersectionObserver(es=>{const e=es[es.length-1],r=e.intersectionRect;
    if(r&&r.width>0){const n={w:r.width,l:r.left};if(!vis||Math.abs(vis.w-n.w)>2||Math.abs(vis.l-n.l)>2){vis=n;fit()}}},{threshold:[0,.05,.25,.5,.75,1]});io.observe(document.documentElement)}catch(e){}}
function startFit(){addEventListener("resize",()=>{fit();probe()});addEventListener("orientationchange",()=>{fit();probe()});fit();probe();setInterval(probe,600)}


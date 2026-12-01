// Open native disclosure ancestors for shareable project hashes and in-page links.
(() => {
  function reveal(id) {
    const aliases={"all-research":"research","all-building":"ventures","all-projects":"projects","all-recognition":"recognition"};
    const target=document.getElementById(aliases[id]||id);
    if (!target) return null;
    let parent=target.parentElement;
    while(parent){if(parent instanceof HTMLDetailsElement) parent.open=true;parent=parent.parentElement;}
    if(target.matches(".work-section")) target.open=true;
    return target;
  }
  function readHash(){try{return decodeURIComponent(location.hash.slice(1));}catch{return "";}}
  function sync(){const target=reveal(readHash());if(target)requestAnimationFrame(()=>target.scrollIntoView({block:"start"}));}
  document.addEventListener("click",event=>{
    const link=event.target instanceof Element && event.target.closest('a[href^="#"]');
    if(!link||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    let id;try{id=decodeURIComponent(link.hash.slice(1));}catch{return;}
    reveal(id);
  });
  window.addEventListener("hashchange",sync);
  if(location.hash)sync();
})();


// Personal research mascot: quiet cursor tracking + click reactions.
(() => {
  const mascot=document.querySelector(".site-mascot");
  if(!mascot) return;
  const thought=mascot.querySelector(".mascot-thought");
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const coarse=matchMedia("(pointer: coarse)");
  const lines=["testing…","rerun?","not convinced.","one more check.","ship it?"];
  let line=0,speakTimer=0,reactTimer=0;
  function setEyes(x,y){
    if(reduced.matches||coarse.matches) return;
    const r=mascot.getBoundingClientRect();
    const cx=r.left+r.width/2,cy=r.top+r.height/2;
    const dx=x-cx,dy=y-cy;
    const mag=Math.hypot(dx,dy)||1;
    const step=Math.min(1.25,mag/180);
    mascot.style.setProperty("--eye-x",(dx/mag*step).toFixed(2)+"px");
    mascot.style.setProperty("--eye-y",(dy/mag*step).toFixed(2)+"px");
  }
  window.addEventListener("pointermove",e=>setEyes(e.clientX,e.clientY),{passive:true});
  mascot.addEventListener("click",()=>{
    line=(line+1)%lines.length;thought.textContent=lines[line];
    mascot.classList.remove("is-reacting");void mascot.offsetWidth;
    mascot.classList.add("is-speaking","is-reacting");
    clearTimeout(speakTimer);clearTimeout(reactTimer);
    speakTimer=setTimeout(()=>mascot.classList.remove("is-speaking"),1700);
    reactTimer=setTimeout(()=>mascot.classList.remove("is-reacting"),500);
  });
})();

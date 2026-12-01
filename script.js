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


// Personal research mascot: cursor-aware, context-aware and deliberately quiet.
(() => {
  const mascot=document.querySelector(".site-mascot");
  if(!mascot) return;
  const thought=mascot.querySelector(".mascot-thought");
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const coarse=matchMedia("(pointer: coarse)");
  const reactions=[
    {text:"rerun?",cls:"is-thinking"},
    {text:"not convinced.",cls:"is-scan"},
    {text:"one more check.",cls:"is-wave"},
    {text:"ship it?",cls:"is-reacting"},
    {text:"hmm.",cls:"is-thinking"}
  ];
  const contexts=[
    ['a[href*="work/somno"],#somno a',"baseline?"],
    ['a[href*="work/agnxiv"],#agnxiv a',"verify."],
    ['a[href*="work/kernellum-k1"],#k1 a',"route it."],
    ['a[href*="work/copycat"],#copycat a',"same outputs."],
    ['a[href*="work/theorica"],#theorica a',"falsify it."]
  ];
  let line=-1,speakTimer=0,reactTimer=0,idleTimer=0,scrollTimer=0,lastY=scrollY,lastT=performance.now();

  function wake(){
    mascot.classList.remove("is-sleeping");
    clearTimeout(idleTimer);
    idleTimer=setTimeout(()=>mascot.classList.add("is-sleeping"),14000);
  }
  function say(text,ms=1500,context=false){
    thought.textContent=text;
    mascot.classList.add("is-speaking");
    mascot.classList.toggle("is-context",context);
    clearTimeout(speakTimer);
    speakTimer=setTimeout(()=>mascot.classList.remove("is-speaking","is-context"),ms);
  }
  function clearReaction(){
    mascot.classList.remove("is-reacting","is-wave","is-thinking","is-scan");
  }
  function react(cls){
    clearReaction();
    void mascot.offsetWidth;
    mascot.classList.add("is-reacting",cls);
    clearTimeout(reactTimer);
    reactTimer=setTimeout(clearReaction,760);
  }
  function setEyes(x,y){
    if(reduced.matches||coarse.matches||mascot.classList.contains("is-sleeping")) return;
    const r=mascot.getBoundingClientRect();
    const cx=r.left+r.width*.5,cy=r.top+r.height*.43;
    const dx=x-cx,dy=y-cy,mag=Math.hypot(dx,dy)||1;
    const step=Math.min(2.1,mag/125);
    mascot.style.setProperty("--eye-x",(dx/mag*step).toFixed(2)+"px");
    mascot.style.setProperty("--eye-y",(dy/mag*step).toFixed(2)+"px");
  }

  window.addEventListener("pointermove",e=>{wake();setEyes(e.clientX,e.clientY)},{passive:true});
  window.addEventListener("keydown",wake,{passive:true});
  window.addEventListener("scroll",()=>{
    wake();
    const now=performance.now(),dy=Math.abs(scrollY-lastY),dt=Math.max(16,now-lastT);
    const fast=dy/dt>.9;
    lastY=scrollY;lastT=now;
    if(fast){
      mascot.classList.add("is-hide-scroll");
      clearTimeout(scrollTimer);
      scrollTimer=setTimeout(()=>mascot.classList.remove("is-hide-scroll"),280);
    }
  },{passive:true});

  mascot.addEventListener("mouseenter",()=>{wake();say("testing…",900)});
  mascot.addEventListener("click",()=>{
    wake();
    line=(line+1)%reactions.length;
    const r=reactions[line];
    say(r.text,1650);
    react(r.cls);
  });

  contexts.forEach(([selector,text])=>{
    document.querySelectorAll(selector).forEach(el=>{
      el.addEventListener("mouseenter",()=>{wake();say(text,1050,true);mascot.classList.add("is-thinking")});
      el.addEventListener("mouseleave",()=>mascot.classList.remove("is-thinking"));
    });
  });

  wake();
})();

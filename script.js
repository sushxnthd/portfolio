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


// Living research sprite: page-native context actions, no chatter.
(() => {
  const root=document.querySelector(".site-sprite");
  const home=root?.querySelector(".sprite-home");
  const utility=root?.querySelector(".sprite-utility");
  if(!root||!home||!utility) return;

  const themeControl=document.querySelector(".theme-control");
  const trailToggle=document.querySelector(".trail-toggle");
  const coarse=matchMedia("(pointer: coarse)");
  const reduce=matchMedia("(prefers-reduced-motion: reduce)");

  const projectBehaviors={
    somno:"is-sleeping",
    agnxiv:"is-verifying",
    k1:"is-routing",
    copycat:"is-split",
    theorica:"is-testing"
  };

  let currentRecord=null,currentSection=null,idleTimer=0,pressTimer=0,scrollTimer=0,suppressClick=false;

  function clearModes(){
    root.classList.remove("is-sleeping","is-verifying","is-routing","is-split","is-testing","is-section");
  }
  function setHome(){
    root.classList.remove("is-perched");
    root.style.removeProperty("--sprite-left");
    root.style.removeProperty("--sprite-top");
  }
  function perchOnRule(el){
    if(!el||coarse.matches||innerWidth<760){setHome();return;}
    const r=el.getBoundingClientRect();
    if(r.bottom<52||r.top>innerHeight-36){setHome();return;}
    const left=Math.min(innerWidth-52,Math.max(8,r.right-40));
    const top=Math.min(innerHeight-48,Math.max(6,r.top-26));
    root.style.setProperty("--sprite-left",left+"px");
    root.style.setProperty("--sprite-top",top+"px");
    root.classList.add("is-perched");
  }
  function wake(){
    root.classList.remove("is-hidden");
    if(currentRecord?.id!=="somno") root.classList.remove("is-sleeping");
    clearTimeout(idleTimer);
    idleTimer=setTimeout(()=>{
      if(!currentRecord&&!currentSection){
        clearModes();
        root.classList.add("is-sleeping");
      }
    },12000);
  }
  function applyRecord(record){
    currentSection=null;
    currentRecord=record;
    clearModes();
    if(!record){setHome();return;}
    const cls=projectBehaviors[record.id];
    if(cls) root.classList.add(cls);
    perchOnRule(record);
  }
  function applySection(section){
    currentRecord=null;
    currentSection=section;
    clearModes();
    if(!section){setHome();return;}
    root.classList.add("is-section");
    perchOnRule(section.querySelector("summary")||section);
  }
  function primaryLink(record){
    if(!record) return null;
    const links=[...record.querySelectorAll(".record-links a[href]")];
    return links.find(a=>/work\//.test(a.getAttribute("href")||""))||links[0]||null;
  }
  function activateLink(a){
    if(!a) return false;
    const href=a.getAttribute("href");
    if(!href) return false;
    if(href.startsWith("#")){
      document.getElementById(href.slice(1))?.scrollIntoView({behavior:reduce.matches?"auto":"smooth",block:"start"});
    }else if(/^https?:/i.test(a.href)){
      window.open(a.href,"_blank","noopener");
    }else location.href=a.href;
    return true;
  }
  function nextMajor(){
    const ids=["research","ventures","projects","recognition","elsewhere"];
    const y=scrollY+innerHeight*.25;
    const next=ids.map(id=>document.getElementById(id)).find(el=>el&&el.offsetTop>y);
    (next||document.getElementById("about"))?.scrollIntoView({behavior:reduce.matches?"auto":"smooth",block:"start"});
  }
  function cycleTheme(){
    if(!themeControl) return;
    const order=["system","light","dark"];
    const current=document.documentElement.dataset.themePreference||"system";
    const next=order[(order.indexOf(current)+1)%order.length];
    themeControl.querySelector('button[data-choice="'+next+'"]')?.click();
  }
  function toggleTrail(){
    if(!trailToggle||trailToggle.hidden) return;
    trailToggle.click();
  }
  function flash(){
    root.classList.remove("is-clicked");
    void root.offsetWidth;
    root.classList.add("is-clicked");
    setTimeout(()=>root.classList.remove("is-clicked"),280);
  }
  function toggleUtility(force){
    utility.hidden=!(typeof force==="boolean"?force:utility.hidden);
  }
  function trackEyes(x,y){
    if(coarse.matches||reduce.matches||root.classList.contains("is-sleeping")) return;
    const r=root.getBoundingClientRect();
    const cx=r.left+r.width*.5,cy=r.top+r.height*.42;
    const dx=x-cx,dy=y-cy,mag=Math.hypot(dx,dy)||1;
    const step=Math.min(1.4,mag/180);
    root.style.setProperty("--sprite-eye-x",(dx/mag*step).toFixed(1)+"px");
    root.style.setProperty("--sprite-eye-y",(dy/mag*step).toFixed(1)+"px");
  }

  document.addEventListener("pointermove",e=>{wake();trackEyes(e.clientX,e.clientY)},{passive:true});
  document.addEventListener("pointerover",e=>{
    const target=e.target instanceof Element?e.target:null;
    if(!target||root.contains(target)) return;
    const record=target.closest("article.record");
    if(record){applyRecord(record);return;}
    const section=target.closest("details.work-section");
    if(section) applySection(section);
  },{passive:true});
  document.addEventListener("focusin",e=>{
    const target=e.target instanceof Element?e.target:null;
    if(!target||root.contains(target)) return;
    const record=target.closest("article.record");
    if(record){wake();applyRecord(record);return;}
    const section=target.closest("details.work-section");
    if(section){wake();applySection(section);}
  });
  document.addEventListener("pointerout",e=>{
    if(coarse.matches) return;
    const from=e.target instanceof Element?e.target.closest("article.record,details.work-section"):null;
    const to=e.relatedTarget instanceof Element?e.relatedTarget.closest("article.record,details.work-section"):null;
    if(from&&from!==to&&!to){
      currentRecord=null;currentSection=null;clearModes();setHome();
    }
  },{passive:true});
  window.addEventListener("scroll",()=>{
    root.classList.add("is-hidden");
    clearTimeout(scrollTimer);
    scrollTimer=setTimeout(()=>{
      root.classList.remove("is-hidden");
      if(currentRecord)perchOnRule(currentRecord);
      else if(currentSection)perchOnRule(currentSection.querySelector("summary")||currentSection);
    },170);
  },{passive:true});

  home.addEventListener("click",()=>{
    if(suppressClick){suppressClick=false;return;}
    wake();flash();
    if(currentRecord&&activateLink(primaryLink(currentRecord))) return;
    if(currentSection){currentSection.open=!currentSection.open;return;}
    nextMajor();
  });
  home.addEventListener("pointerdown",()=>{
    clearTimeout(pressTimer);
    pressTimer=setTimeout(()=>{suppressClick=true;toggleUtility(true);},500);
  });
  ["pointerup","pointerleave","pointercancel"].forEach(type=>home.addEventListener(type,()=>clearTimeout(pressTimer)));
  home.addEventListener("contextmenu",e=>{e.preventDefault();toggleUtility(true);});

  utility.addEventListener("click",e=>{
    const btn=e.target.closest("button[data-sprite-action]");
    if(!btn) return;
    switch(btn.dataset.spriteAction){
      case "theme":cycleTheme();break;
      case "trail":toggleTrail();break;
      case "top":scrollTo({top:0,behavior:reduce.matches?"auto":"smooth"});break;
      case "home":currentRecord=null;currentSection=null;clearModes();setHome();break;
      case "close":toggleUtility(false);break;
    }
  });
  document.addEventListener("pointerdown",e=>{if(!root.contains(e.target))toggleUtility(false);});
  document.addEventListener("keydown",e=>{if(e.key==="Escape")toggleUtility(false);});

  clearModes();
  setHome();
  wake();
})();

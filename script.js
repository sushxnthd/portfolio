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
  const label=root?.querySelector(".sprite-label");
  if(!root||!home||!utility||!label) return;

  const themeControl=document.querySelector(".theme-control");
  const trailToggle=document.querySelector(".trail-toggle");
  const coarse=matchMedia("(pointer: coarse)");
  const reduce=matchMedia("(prefers-reduced-motion: reduce)");

  const projectBehaviors={
    somno:{label:"sleep",cls:"is-sleeping"},
    agnxiv:{label:"verify",cls:"is-verifying"},
    k1:{label:"route",cls:"is-moving"},
    copycat:{label:"split",cls:"is-split"},
    theorica:{label:"test",cls:"is-thinking"}
  };

  let currentRecord=null,currentSection=null,idleTimer=0,pressTimer=0,scrollTimer=0,suppressClick=false;

  function clearModes(){
    root.classList.remove("is-moving","is-thinking","is-split","is-sleeping","is-verifying");
  }
  function setLabel(text){label.textContent=text;}
  function setHome(){
    root.classList.remove("is-perched");
    root.style.removeProperty("--sprite-left");
    root.style.removeProperty("--sprite-top");
  }
  function perchBeside(el){
    if(!el||coarse.matches||innerWidth<760){setHome();return;}
    const r=el.getBoundingClientRect();
    if(r.bottom<70||r.top>innerHeight-70){setHome();return;}
    const left=Math.min(innerWidth-56,Math.max(8,r.right+10));
    const top=Math.min(innerHeight-60,Math.max(8,r.top+Math.min(18,r.height*.18)));
    root.style.setProperty("--sprite-left",left+"px");
    root.style.setProperty("--sprite-top",top+"px");
    root.classList.add("is-perched");
  }
  function wake(){
    root.classList.remove("is-hidden");
    clearTimeout(idleTimer);
    idleTimer=setTimeout(()=>{
      if(!currentRecord&&!currentSection){
        clearModes();
        root.classList.add("is-sleeping");
        setLabel("idle");
      }
    },11000);
  }
  function applyRecord(record){
    currentSection=null;
    currentRecord=record;
    clearModes();
    if(!record){setLabel("ready");setHome();return;}
    const cfg=projectBehaviors[record.id]||{label:"open",cls:"is-thinking"};
    root.classList.add(cfg.cls);
    setLabel(cfg.label);
    perchBeside(record);
  }
  function applySection(section){
    currentRecord=null;
    currentSection=section;
    clearModes();
    if(!section){setLabel("ready");setHome();return;}
    setLabel(section.open?"close":"open");
    root.classList.add("is-thinking");
    perchBeside(section.querySelector("summary")||section);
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
      const target=document.getElementById(href.slice(1));
      target?.scrollIntoView({behavior:reduce.matches?"auto":"smooth",block:"start"});
      return true;
    }
    if(/^https?:/i.test(a.href)) window.open(a.href,"_blank","noopener");
    else location.href=a.href;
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
    setLabel(next);
  }
  function toggleTrail(){
    if(!trailToggle||trailToggle.hidden){setLabel("no trail");return;}
    trailToggle.click();
    requestAnimationFrame(()=>setLabel(trailToggle.getAttribute("aria-pressed")==="true"?"trail on":"trail off"));
  }
  function flash(){
    root.classList.remove("is-clicked");
    void root.offsetWidth;
    root.classList.add("is-clicked");
    setTimeout(()=>root.classList.remove("is-clicked"),280);
  }
  function toggleUtility(force){
    const open=typeof force==="boolean"?force:utility.hidden;
    utility.hidden=!open;
  }

  document.addEventListener("pointerover",e=>{
    const target=e.target instanceof Element?e.target:null;
    if(!target||root.contains(target)) return;
    const record=target.closest("article.record");
    if(record){wake();applyRecord(record);return;}
    const section=target.closest("details.work-section");
    if(section){wake();applySection(section);}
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
      currentRecord=null;currentSection=null;clearModes();setLabel("ready");setHome();
    }
  },{passive:true});

  window.addEventListener("scroll",()=>{
    root.classList.add("is-hidden");
    clearTimeout(scrollTimer);
    scrollTimer=setTimeout(()=>{root.classList.remove("is-hidden");if(currentRecord)perchBeside(currentRecord);else if(currentSection)perchBeside(currentSection.querySelector("summary")||currentSection);},180);
  },{passive:true});

  home.addEventListener("click",()=>{
    if(suppressClick){suppressClick=false;return;}
    wake();flash();
    if(currentRecord&&activateLink(primaryLink(currentRecord))) return;
    if(currentSection){currentSection.open=!currentSection.open;setLabel(currentSection.open?"close":"open");return;}
    nextMajor();
  });

  home.addEventListener("pointerdown",()=>{
    clearTimeout(pressTimer);
    pressTimer=setTimeout(()=>{suppressClick=true;toggleUtility(true);},480);
  });
  ["pointerup","pointerleave","pointercancel"].forEach(type=>home.addEventListener(type,()=>clearTimeout(pressTimer)));

  utility.addEventListener("click",e=>{
    const btn=e.target.closest("button[data-sprite-action]");
    if(!btn) return;
    switch(btn.dataset.spriteAction){
      case "theme":cycleTheme();break;
      case "trail":toggleTrail();break;
      case "top":scrollTo({top:0,behavior:reduce.matches?"auto":"smooth"});setLabel("top");break;
      case "home":currentRecord=null;currentSection=null;clearModes();setHome();setLabel("ready");break;
      case "close":toggleUtility(false);break;
    }
  });
  document.addEventListener("pointerdown",e=>{if(!root.contains(e.target))toggleUtility(false);});
  document.addEventListener("keydown",e=>{if(e.key==="Escape")toggleUtility(false);});

  clearModes();
  setLabel("ready");
  wake();
})();

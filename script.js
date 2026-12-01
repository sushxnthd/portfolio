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


// Pixel portfolio terminal: contextual project controls + real site utilities.
(() => {
  const root=document.querySelector(".site-terminal");
  const buddy=root?.querySelector(".terminal-buddy");
  const panel=root?.querySelector(".terminal-panel");
  if(!root||!buddy||!panel) return;

  const miniMode=root.querySelector(".terminal-mini-mode");
  const miniContext=root.querySelector(".terminal-mini-context");
  const contextName=root.querySelector(".terminal-context-name");
  const primaryButton=root.querySelector('[data-terminal-action="primary"]');
  const secondaryButton=root.querySelector('[data-terminal-action="secondary"]');
  const primaryLabel=root.querySelector(".terminal-primary-label");
  const secondaryLabel=root.querySelector(".terminal-secondary-label");
  const status=root.querySelector(".terminal-status");
  const themeLabel=root.querySelector(".terminal-theme-label");
  const trailLabel=root.querySelector(".terminal-trail-label");
  const majorIds=["research","ventures","projects","recognition","elsewhere"];
  let context=null,statusTimer=0;

  const compact=s=>(s||"").replace(/\s+/g," ").trim();
  const short=s=>{
    const clean=compact(s).replace(/[^a-zA-Z0-9/+&.-]/g,"");
    return (clean||"READY").slice(0,9).toUpperCase();
  };
  const linkLabel=a=>{
    const t=compact(a?.textContent).replace(/[↗→]/g,"").trim();
    if(/case study|proof page/i.test(t)) return "Open case";
    if(/source|repository|code/i.test(t)) return "Source";
    if(/product|live|verifier|workspace|demo/i.test(t)) return "Live";
    if(/paper|pdf|manuscript/i.test(t)) return "Paper";
    if(/experiment|report|reproduction/i.test(t)) return "Evidence";
    if(/release|android/i.test(t)) return "Release";
    return t.slice(0,18)||"Open";
  };
  function setStatus(message,ms=1300){
    status.textContent=message;
    clearTimeout(statusTimer);
    statusTimer=setTimeout(()=>status.textContent="ready",ms);
  }
  function projectContext(article){
    if(!article?.id) return null;
    const title=compact(article.querySelector("h3")?.textContent||article.id);
    const links=[...article.querySelectorAll(".record-links a[href]")];
    const primary=links.find(a=>/work\//.test(a.getAttribute("href")||""))||links[0]||null;
    const secondary=links.find(a=>a!==primary&&/(source|repository|live|product|verifier|experiment|report|paper|pdf|release|reproduction)/i.test(a.textContent))||links.find(a=>a!==primary)||null;
    return {id:article.id,title,primary,secondary};
  }
  function applyContext(next){
    context=next;
    const title=context?.title||"page";
    contextName.textContent=title;
    miniMode.textContent=context?"CTX":"NAV";
    miniContext.textContent=context?short(title):"READY";
    root.classList.toggle("is-active",!!context);
    if(context?.primary){
      primaryButton.hidden=false;
      primaryLabel.textContent=linkLabel(context.primary);
    } else primaryButton.hidden=true;
    if(context?.secondary){
      secondaryButton.hidden=false;
      secondaryLabel.textContent=linkLabel(context.secondary);
    } else secondaryButton.hidden=true;
  }
  function openPanel(force){
    const open=typeof force==="boolean"?force:panel.hidden;
    panel.hidden=!open;
    buddy.setAttribute("aria-expanded",String(open));
    root.classList.toggle("is-open",open);
    if(open){
      syncUtilities();
      requestAnimationFrame(()=>panel.querySelector("button:not([hidden])")?.focus());
    } else buddy.focus({preventScroll:true});
  }
  function navigateAnchor(id){
    const target=document.getElementById(id);
    if(!target) return;
    let p=target;
    while(p){if(p instanceof HTMLDetailsElement)p.open=true;p=p.parentElement;}
    history.replaceState(null,"","#"+id);
    target.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"});
    applyContext(target.matches(".record")?projectContext(target):null);
    openPanel(false);
  }
  function activateLink(a){
    if(!a) return;
    const href=a.getAttribute("href");
    if(!href) return;
    if(href.startsWith("#")) navigateAnchor(href.slice(1));
    else if(/^https?:/i.test(a.href)) window.open(a.href,"_blank","noopener");
    else location.href=a.href;
  }
  async function copyCurrent(){
    const url=new URL(location.href);
    if(context?.id) url.hash=context.id;
    try{
      await navigator.clipboard.writeText(url.href);
      setStatus("link copied");
      root.classList.add("is-success");
      setTimeout(()=>root.classList.remove("is-success"),700);
    }catch{
      location.hash=context?.id||"";
      setStatus("link selected");
    }
  }
  function currentMajorIndex(){
    const y=scrollY+innerHeight*.36;
    let best=0;
    majorIds.forEach((id,i)=>{
      const el=document.getElementById(id);
      if(el&&el.offsetTop<=y) best=i;
    });
    return best;
  }
  function nextSection(){
    const i=currentMajorIndex();
    navigateAnchor(majorIds[Math.min(i+1,majorIds.length-1)]);
  }
  function cycleTheme(){
    const control=document.querySelector(".theme-control");
    if(!control) return;
    const order=["system","light","dark"];
    const current=document.documentElement.dataset.themePreference||"system";
    const next=order[(order.indexOf(current)+1)%order.length];
    control.querySelector('button[data-choice="'+next+'"]')?.click();
    syncUtilities();
    setStatus("theme: "+next);
  }
  function toggleTrail(){
    const toggle=document.querySelector(".trail-toggle");
    if(!toggle||toggle.hidden){setStatus("trail unavailable");return;}
    toggle.click();
    requestAnimationFrame(syncUtilities);
    setTimeout(syncUtilities,30);
    setStatus("trail toggled");
  }
  function syncUtilities(){
    const pref=document.documentElement.dataset.themePreference||"system";
    themeLabel.textContent="Theme · "+pref;
    const trail=document.querySelector(".trail-toggle");
    const on=trail?.getAttribute("aria-pressed")==="true";
    trailLabel.textContent=trail?.hidden?"Trail · off":"Trail · "+(on?"on":"off");
  }

  document.addEventListener("pointerover",e=>{
    const article=e.target instanceof Element?e.target.closest("article.record"):null;
    if(article) applyContext(projectContext(article));
  },{passive:true});
  document.addEventListener("focusin",e=>{
    const article=e.target instanceof Element?e.target.closest("article.record"):null;
    if(article) applyContext(projectContext(article));
  });

  buddy.addEventListener("click",()=>openPanel());
  panel.addEventListener("click",e=>{
    const button=e.target.closest("button");
    if(!button) return;
    const jump=button.dataset.terminalJump;
    if(jump){navigateAnchor(jump);return;}
    switch(button.dataset.terminalAction){
      case "close": openPanel(false); break;
      case "primary": activateLink(context?.primary); break;
      case "secondary": activateLink(context?.secondary); break;
      case "copy": copyCurrent(); break;
      case "next": nextSection(); break;
      case "top": scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});openPanel(false);break;
      case "theme": cycleTheme(); break;
      case "trail": toggleTrail(); break;
    }
  });
  document.addEventListener("keydown",e=>{
    if(panel.hidden) return;
    if(e.key==="Escape"){e.preventDefault();openPanel(false);return;}
    if(e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement) return;
    const key=e.key.toLowerCase();
    const map={r:"research",b:"ventures",s:"projects",a:"recognition"};
    if(map[key]){e.preventDefault();navigateAnchor(map[key]);return;}
    if(key==="c"){e.preventDefault();copyCurrent();}
    if(key==="n"){e.preventDefault();nextSection();}
    if(key==="t"){e.preventDefault();cycleTheme();}
  });
  document.addEventListener("pointerdown",e=>{
    if(!panel.hidden&&!root.contains(e.target)) openPanel(false);
  });
  window.addEventListener("scroll",()=>{
    root.classList.add("is-scanning");
    clearTimeout(root._scanTimer);
    root._scanTimer=setTimeout(()=>root.classList.remove("is-scanning"),120);
  },{passive:true});

  applyContext(null);
  syncUtilities();
})();

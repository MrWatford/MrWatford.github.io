(function () {
  "use strict";
  const controls=document.getElementById("dig-ambience");
  if (!controls) return;
  const { sites }=window.DigCatalog;
  const key=new URLSearchParams(location.search).get("site");
  const site=Object.hasOwn(sites,key) ? key : "badlands";
  const recordings = {
    stream:["Stream near a hemlock","Dirtslayer · public domain","Hemlock_stream.ogg","https://creativecommons.org/publicdomain/mark/1.0/"],
    wind:["Wind in a Swedish pine forest","W.carter · CC BY-SA 4.0","Wind_in_Swedish_pine_forest_at_25_mps.ogg","https://creativecommons.org/licenses/by-sa/4.0/"],
    ocean:["Sound near the sea surface","L. Ginzkey · CC BY 2.5","Meeresrauschen.ogg","https://creativecommons.org/licenses/by/2.5/"]
  };
  const track = ["riverbank","forest"].includes(site)? "stream" : site === "seabed" ? "ocean" : "wind";
  const [title,author,source,license]=recordings[track];
  const audio=document.createElement("audio");
  audio.preload="none";audio.loop=true;audio.volume=.24;
  const toggle=document.createElement("button");
  toggle.type="button";toggle.className="dig-action";toggle.textContent="Play field recording";
  toggle.setAttribute("aria-pressed","false");
  const credits=document.createElement("details");
  const summary=document.createElement("summary");summary.textContent="Recording credit";
  const origin=document.createElement("a");
  origin.href="https://commons.wikimedia.org/wiki/File:"+encodeURIComponent(source);
  origin.textContent=title+" — "+author;
  const permission=document.createElement("a");permission.href=license;permission.textContent="License";
  const state=document.createElement("p");state.setAttribute("role","status");
  credits.append(summary,origin," · ",permission);
  function update(){
    const playing=!audio.paused;
    toggle.setAttribute("aria-pressed",String(playing));
    toggle.textContent=playing?"Pause field recording":"Play field recording";
  }
  audio.addEventListener("playing",update);
  audio.addEventListener("pause",update);
  toggle.addEventListener("click",()=>{
    if (!audio.paused){audio.pause();return;}
    if (!audio.getAttribute("src")) audio.src="../../images/science/museum/audio/field-"+track+".mp3";
    state.textContent="";
    audio.play().catch(()=>{state.textContent="The recording could not play in this browser.";update();});
  });
  document.addEventListener("visibilitychange",()=>{if(document.hidden) audio.pause();});
  window.addEventListener("pagehide",()=>audio.pause());
  controls.append(toggle,credits,state,audio);
})();

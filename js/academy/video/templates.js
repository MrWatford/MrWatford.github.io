/* Editable template blueprints: assembled from actual catalog media, never flattened videos. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory(require("./engine.js"),require("./presets.js"));else root.WatfordVideoTemplates=factory(root.WatfordVideoEngine,root.WatfordVideoPresets);})(globalThis,function(E,P){
"use strict";
const I="stock-photo-",V="stock-video-",M="stock-music-";
const shot=(source,slot,seconds,style,text,sub="",transition="cross-dissolve",extra={})=>({source,slot,seconds,style,text,sub,transition,...extra});
const bg=(name)=>I+"bg-"+name;
const u=name=>I+"usgs-"+name,n=name=>I+"nasa-"+name,c=name=>I+"commons-"+name,j=name=>V+"jsc-"+name;
const video=(category,index)=>({type:"video",category,index});
const definitions=[
 {id:"clean-slideshow",name:"Clean Photo Slideshow",ratio:"16:9",category:"Photo & story",music:"bright-ideas",description:"Six photos, gentle transitions, a clear opening and editable closing.",shots:[
 shot(u("yosemite-valley-and-merced-river"),"Opening landscape",3.2,"clean-title","A DAY TO REMEMBER","YOUR PHOTO STORY"),
 shot(u("upper-yosemite-falls-1"),"Photo 02",3.2,"location","Yosemite","THE JOURNEY"),
 shot(u("werc-great-basin-wildflowers"),"Photo 03",3.2,"simple-subtitle","Notice the details"),
 shot(u("autumn-forests-lakes-and-mountains-canada"),"Photo 04",3.2,"simple-subtitle","A quiet moment"),
 shot(u("unknown-lake-mt-rainier-national-park"),"Photo 05",3.2,"location","Mount Rainier","FIELD JOURNAL"),
 shot(u("bridalveil-fall"),"Final photo",3.2,"thanks-card","THANK YOU","FOR SHARING THE JOURNEY")]},
 {id:"nature-cinematic",name:"Nature Cinematic",ratio:"16:9",category:"Documentary",music:"dawn-over-the-valley",description:"Scenic moving B-roll, quiet pacing and a warm cinematic title.",shots:[
 shot(V+"redwood-fern-canyon-part-1-1","Wide establishing shot",5,"cinematic-title","INTO THE WILD","A NATURE FILM"),
 shot(V+"redwood-fern-canyon-part-2-1","Close observation",5,"backed-caption","Take a closer look"),
 shot(V+"redwood-canopy-pan","Moving landscape",5,"location","A world of wonder","NATURE IN MOTION"),
 shot(V+"redwood-waterfalls-1","Final landscape",5,"soft-fade-opener","A moment of peace","THE END")]},
 {id:"wildlife-documentary",name:"Wildlife Documentary",ratio:"16:9",category:"Documentary",music:"a-new-discovery",voiceover:true,description:"Actual animal clips, caption cards and room for your own narration.",shots:[
 shot(V+"redwood-elk-by-beach-1","Habitat footage",4.5,"documentary-opening","WILDLIFE WATCH","FIELD NOTES / 01"),
 shot(V+"redwood-banana-slug-1","Animal behavior",5,"backed-caption","Observe how the animal moves."),
 shot(V+"redwood-banana-slug-2","Detail shot",5,"fact-label","FIELD OBSERVATION","Record one behavior you can see."),
 shot(V+"redwood-elk-by-beach-2","Closing observation",4.5,"sources-card","FIELD NOTES","Add the source and creator credit.")]},
 {id:"space-exploration",name:"Space Exploration",ratio:"16:9",category:"Science & learning",music:"orbit-study-original",description:"Actual space footage and NASA imagery with educational labels.",shots:[
 shot(j("continents"),"Orbital opening",3.5,"cinematic-title","BEYOND EARTH","A JOURNEY FROM ORBIT"),
 shot(n("as08-14-2506"),"Moon photograph",3.5,"fact-label","THE MOON","Earth’s natural satellite."),
 shot(j("aurora"),"Aurora footage",3.5,"location","Aurora from orbit","NASA / ISS"),
 shot(n("pia08823"),"Planet photograph",3.5,"sources-card","SATURN","Image: NASA/JPL/Space Science Institute")]},
 {id:"science-explainer",name:"Science Explainer",ratio:"16:9",category:"Science & learning",music:"a-new-discovery",description:"Scientific tools, observational footage, editable steps and a review question.",shots:[
 shot(bg("blueprint"),"Opening diagram background",3.5,"question-card","How do scientists observe Earth?","Think like a researcher."),
 shot(j("continents"),"Observation footage",4,"step-label","STEP 01","Observe Earth from above."),
 shot(u("laboratory-instrument-test-water-quality"),"Measurement photograph",4,"step-label","STEP 02","Collect measurements."),
 shot(u("three-component-seismometer"),"Instrument photograph",4,"step-label","STEP 03","Use the right instrument."),
 shot(bg("graph-paper"),"Replace with your graph",3.5,"question-card","What did your data reveal?","Share your own evidence.")]},
 {id:"sports-highlight",name:"Sports Highlight Reel",ratio:"16:9",category:"Sports & events",music:"small-victories",description:"Action footage, fast cuts, a sample score graphic and an adjustable slow-motion clip.",shots:[
 shot(V+"dvids-track-02","Opening action",3,"sports-opener","GAME DAY","HIGHLIGHT REEL","fade-white"),
 shot(V+"dvids-track-03","Action beat",3,"sports-score","SAMPLE 3 : 2","EDIT YOUR OWN SCORE","push-left"),
 shot(V+"dvids-track-07","Slow-motion replay",3.5,"backed-caption","REPLAY","", "wipe-left",{speed:.5}),
 shot(V+"dvids-track-08","Closing action",3,"end-slate","WHAT A GAME","YOUR TEAM / YOUR STORY")]},
 {id:"travel-commercial",name:"Travel Commercial",ratio:"16:9",category:"Travel & places",music:"new-horizons",description:"Real scenic pictures and orbital travel footage, location titles and an invitation.",shots:[
 shot(u("arches-national-park-landscape-arch"),"Destination establishing shot",3.5,"cinematic-title","EXPLORE THE WORLD","YOUR NEXT ADVENTURE"),
 shot(j("africa-transit"),"Travel footage",4,"location","Africa from orbit","NASA / ISS"),
 shot(u("yosemite-valley-and-merced-river"),"Scenic photo",4,"location","Yosemite Valley","CALIFORNIA"),
 shot(u("unknown-lake-mt-rainier-national-park"),"Final destination",4,"thanks-card","WHERE TO NEXT?","PLAN YOUR OWN JOURNEY")]},
 {id:"school-announcement",name:"School Announcement",ratio:"16:9",category:"Sports & events",music:"ready-to-begin",description:"A school news opener, a bookish scene and a date/place invitation.",shots:[
 shot(bg("chalkboard"),"School opener",4,"chapter-card","SCHOOL UPDATE","THIS WEEK"),
 shot(c("58865699"),"School activity photograph",4,"news-interview","READING WEEK","Replace with your announcement"),
 shot(c("51439899"),"Activity details",4,"gradient-backing","Bring your materials","EDIT THE DETAILS"),
 shot(bg("modern-diagonal"),"Date and place",4,"thanks-card","SEE YOU THERE","ADD DATE / TIME / LOCATION")]},
 {id:"news-bulletin",name:"News Bulletin",ratio:"16:9",category:"Reporting",music:"opening-the-doors",description:"An original news intro, real B-roll, a lower third and a sign-off.",voiceover:true,shots:[
 shot(bg("midnight-grid"),"News intro",3.5,"news-interview","STUDIO NEWS","TODAY’S TOP STORY"),
 shot(j("oregon-yucatan"),"Relevant news B-roll",4,"location","Earth from orbit","SCIENCE DESK"),
 shot(u("laboratory-instrument-test-water-quality"),"Cutaway image",4,"news-interview","SCIENCE UPDATE","Add confirmed details."),
 shot(bg("modern-diagonal"),"Studio sign-off",3.5,"end-slate","THANKS FOR WATCHING","REPORTING TEAM")]},
 {id:"weather-report",name:"Local Weather Report",ratio:"16:9",category:"Reporting",music:"light-through-clouds",description:"Weather imagery, cloud observations and an editable forecast; no pretend live forecast.",voiceover:true,shots:[
 shot(bg("ocean-current"),"Weather opener",3.5,"chapter-card","WEATHER DESK","SAMPLE REPORT"),
 shot(u("towering-offshore-thundercloud"),"Weather photograph",4,"fact-label","CLOUDS","Towering thunderclouds can bring storms."),
 shot(j("polar-clouds"),"Atmospheric footage",4,"location","Polar clouds from orbit","NASA / ISS"),
 shot(bg("midnight-grid"),"Editable forecast card",4,"question-card","Your local forecast","Replace with verified weather data.")]},
 {id:"product-ad",name:"Fictional Product Ad",ratio:"16:9",category:"Marketing",music:"small-victories",description:"A fictional paper craft kit, product picture, benefits and an editable action card.",shots:[
 shot(bg("soft-lavender"),"Brand opening",3,"cinematic-title","PAPERCRAFT LAB","FICTIONAL STUDENT BRAND"),
 shot(c("112838043"),"Product hero",4,"gradient-backing","Make something new","CRAFT / CREATE / SHARE"),
 shot(c("86647011"),"Product in use",4,"step-label","IDEA 01","Design your own paper project."),
 shot(bg("warm-terrazzo"),"Action card",3.5,"thanks-card","START CREATING","REPLACE WITH YOUR OWN INVITATION")]},
 {id:"movie-trailer",name:"Original Movie Trailer",ratio:"16:9",category:"Photo & story",music:"into-the-unknown",description:"An original space-adventure trailer: quick cuts, dramatic cards and a title reveal.",shots:[
 shot(n("201107080028hq"),"Launch image",3,"cinematic-title","ONE IDEA","ONE JOURNEY","fade-white"),
 shot(j("shuttle-discovery"),"Moving spacecraft shot",3,"backed-caption","Beyond the familiar","","push-left"),
 shot(j("comet-lovejoy"),"Mystery shot",3,"chapter-card","EVERY QUESTION","OPENS A NEW DOOR","wipe-right"),
 shot(j("aurora-australis"),"Final reveal",4,"cinematic-title","THE EXPLORER","AN ORIGINAL STUDENT FILM")]},
 {id:"short-film-opening",name:"Short Film Opening",ratio:"16:9",category:"Photo & story",music:"a-moment-of-wonder",description:"A quiet first scene, a title and credits, ready for your original short film.",shots:[
 shot(u("autumn-forests-lakes-and-mountains-canada"),"Opening scene",4,"soft-fade-opener","THE QUIET HOUR","A SHORT FILM"),
 shot(u("mountain-river-waterfall"),"Detail scene",4,"simple-subtitle","A new day begins."),
 shot(bg("vintage-film"),"Opening credits",4,"crew-card","CREATED BY","YOUR FILMMAKING TEAM")]},
 {id:"history-doc",name:"Historical Documentary",ratio:"16:9",category:"Documentary",music:"golden-passage",description:"Authentic Apollo imagery, a historical date, place labels and source credit.",voiceover:true,shots:[
 shot(n("as11-40-5874"),"Historic establishing image",4,"documentary-opening","APOLLO 11","JULY 1969"),
 shot(n("as11-40-5902"),"Historical detail image",4,"location","Lunar surface","JULY 20, 1969"),
 shot(n("as11-40-5964"),"Evidence photograph",4,"fact-label","SCIENCE ON THE MOON","Astronauts deployed scientific equipment."),
 shot(bg("charcoal-linen"),"Source card",4,"sources-card","ARCHIVE SOURCE","NASA / Johnson Space Center")]},
 {id:"how-to",name:"How-To Tutorial",ratio:"16:9",category:"Science & learning",music:"bright-ideas",voiceover:true,description:"Four practical paper collage steps with a narration track to record your own demonstration.",shots:[
 shot(c("51439899"),"Materials",4,"step-label","STEP 01","Gather paper and pencils."),
 shot(c("112838043"),"Plan your design",4,"step-label","STEP 02","Sketch and measure the pieces."),
 shot(c("77379279"),"Prepare pieces",4,"step-label","STEP 03","Cut carefully with suitable scissors."),
 shot(c("86647011"),"Assemble",4,"step-label","STEP 04","Arrange and assemble your collage.")]},
 {id:"inspirational-quote",name:"Inspirational Quote",ratio:"1:1",category:"Social & design",music:"field-of-light",description:"A square quote film with an original message and editable text card.",shots:[
 shot(bg("forest-hills"),"Quote background",5,"centered-quote","Every discovery starts with a question.","A THOUGHT FOR TODAY"),
 shot(bg("golden-hour"),"Closing background",4,"soft-fade-opener","Stay curious.","KEEP LEARNING")]},
 {id:"birthday-greeting",name:"Birthday Greeting",ratio:"1:1",category:"Social & design",music:"small-victories",description:"A square greeting with editable name, photo slots and an original message.",shots:[
 shot(bg("warm-terrazzo"),"Greeting card",3.5,"clean-title","HAPPY BIRTHDAY!","ADD A FRIEND’S NAME"),
 shot(c("51439899"),"Replace with favorite photo",3.5,"gradient-backing","A day to celebrate","YOUR FAVORITE MEMORY"),
 shot(bg("soft-lavender"),"Final greeting",4,"thanks-card","HAVE A GREAT DAY!","FROM YOUR FRIENDS")]},
 {id:"digital-postcard",name:"Digital Postcard",ratio:"1:1",category:"Social & design",music:"the-way-home",description:"A square photo-in-photo postcard with an editable destination and message.",inset:u("delicate-arch-after-rain"),shots:[
 shot(bg("cream-paper"),"Postcard paper",5,"location","Greetings from Utah","A DIGITAL POSTCARD"),
 shot(u("arches-national-park-landscape-arch"),"Scenic destination photo",4,"gradient-backing","Wish you were here!","YOUR MESSAGE")]},
 {id:"vertical-travel",portraitBackdrop:bg("ocean-current"),name:"Vertical Travel Reel",ratio:"9:16",category:"Travel & places",music:"new-horizons",description:"A phone-friendly travel story with actual moving geographic shots and safe labels.",shots:[
 shot(j("africa-alps"),"Vertical travel clip",3.5,"location","AFRICA TO EUROPE","FROM ORBIT","cross-dissolve",{fit:"contain"}),
 shot(j("indonesia"),"Nighttime travel clip",3.5,"location","INDONESIA","CITY LIGHTS","cross-dissolve",{fit:"contain"}),
 shot(u("upper-yosemite-falls-1"),"Destination photo",3.5,"gradient-backing","Yosemite Falls","ADD YOUR OWN LOCATION"),
 shot(bg("forest-hills"),"Closing card",3,"thanks-card","GO EXPLORE","YOUR NEXT JOURNEY")]},
 {id:"vertical-science",portraitBackdrop:bg("midnight-grid"),name:"Vertical Science Fact",ratio:"9:16",category:"Science & learning",music:"bright-ideas",description:"Quick question, actual solar system imagery, two facts and a closing challenge.",shots:[
 shot(bg("midnight-grid"),"Question cover",3,"question-card","What surrounds Saturn?","SCIENCE IN SECONDS"),
 shot(n("pia08823"),"Planet image",4,"fact-label","SATURN","Saturn has a large ring system.","cross-dissolve",{fit:"contain"}),
 shot(n("pia12694"),"Ring detail",4,"fact-label","RINGS","Mostly ice particles, with rock and dust.","cross-dissolve",{fit:"contain"}),
 shot(bg("ocean-current"),"Closing question",3,"question-card","What would you explore?","MAKE YOUR OWN FACT VIDEO")]},
 {id:"vertical-sports",portraitBackdrop:bg("sports-arena"),name:"Vertical Sports Edit",ratio:"9:16",category:"Sports & events",music:"small-victories",description:"Portrait sports action clips with short, rhythmic captions and replay.",shots:[
 shot(V+"dvids-track-09","Opening action",3,"sports-opener","GAME TIME","VERTICAL HIGHLIGHTS","fade-white",{fit:"contain"}),
 shot(V+"dvids-track-10","Action beat",3,"backed-caption","THE BIG MOMENT","","push-left",{fit:"contain"}),
 shot(V+"dvids-track-12","Replay beat",3.5,"sports-score","SAMPLE 3 : 2","EDIT YOUR OWN SCORE","cross-dissolve",{fit:"contain",speed:.5}),
 shot(bg("sports-arena"),"End card",3,"end-slate","GREAT GAME","YOUR TEAM")]},
 {id:"event-invitation",name:"Event Invitation",ratio:"9:16",category:"Sports & events",music:"ready-to-begin",description:"An original event invitation format with editable event name, date, location and call to action.",shots:[
 shot(bg("dusty-rose"),"Event opener",4,"clean-title","YOU’RE INVITED","YOUR EVENT"),
 shot(bg("golden-hour"),"Event details",4,"time-location","ADD DATE / TIME","ADD LOCATION"),
 shot(bg("soft-lavender"),"Invitation closing",4,"thanks-card","JOIN US!","ADD YOUR INVITATION DETAILS")]},
 {id:"interview",name:"Interview / Conversation",ratio:"16:9",category:"Reporting",music:"light-through-clouds",voiceover:true,description:"An interview practice starter with two explicitly replaceable recording slots, sample speaker labels and real cutaway imagery.",shots:[
 shot(bg("stage-spotlight"),"Replace with host recording",4,"name-role","YOUR HOST","STUDENT INTERVIEWER"),
 shot(bg("modern-diagonal"),"Replace with guest recording",4,"speaker-identifier","YOUR GUEST","ADD NAME AND ROLE"),
 shot(c("26212602"),"Supporting B-roll / photo",4,"backed-caption","Add a relevant cutaway."),
 shot(bg("charcoal-linen"),"Close",4,"thanks-card","THANK YOU","FOR THE CONVERSATION")]},
 {id:"public-service",name:"Public Service Announcement",ratio:"16:9",category:"Reporting",music:"a-brighter-tomorrow",description:"A classroom-appropriate message about saving paper, with issue, action and a clean closing.",shots:[
 shot(c("63192800"),"Opening issue photo",4,"question-card","How can we use less paper?","A STUDENT PSA"),
 shot(c("112838043"),"Constructive action",4,"step-label","TAKE ACTION","Save clean scraps for your next project."),
 shot(bg("forest-hills"),"Closing action card",4,"thanks-card","SMALL STEPS MATTER","REUSE RESPONSIBLY")]},
 {id:"credits-outro",name:"Credits & Documentary Outro",ratio:"16:9",category:"Photo & story",music:"end-of-the-chapter",description:"A source slate, editable crew roll and a final film title.",shots:[
 shot(bg("midnight-grid"),"Sources slate",4,"sources-card","MEDIA SOURCES","List creator, source and license."),
 shot(bg("charcoal-linen"),"Credits roll",6,"rolling-credits","FILM CREW\nDirector · Your name\nEditor · Your name\nMusic · Original score\nFootage · See sources","END CREDITS"),
 shot(bg("stage-spotlight"),"Final film title",4,"end-slate","THE END","YOUR DOCUMENTARY TITLE")]}
];
function resolve(spec,catalog){if(typeof spec==="string")return catalog.find(x=>x.id===spec);const matches=catalog.filter(a=>a.type===spec.type&&a.category===spec.category);return matches[spec.index];}
function missing(def,catalog){return [...def.shots.map(s=>s.source),M+def.music,...(def.inset?[def.inset]:[]),...(def.portraitBackdrop?[def.portraitBackdrop]:[])].filter(s=>!resolve(s,catalog)).map(s=>typeof s==="string"?s:s.category+" "+s.type+" "+(s.index+1));}
function instantiate(id,catalog){
 const def=definitions.find(d=>d.id===id);if(!def)throw Error("Unknown template.");const absent=missing(def,catalog);if(absent.length)throw Error("Template media is not ready: "+absent.join(", "));
 const e=new E.Engine(E.create(def.name,def.ratio)),visual=e.project.tracks[2].id,overlay=e.project.tracks[3].id;
 const add=a=>{if(!e.project.assets.some(x=>x.id===a.id))e.addAsset(a);return a.id;};
 let at=0;const clips=[];
 for(const s of def.shots){const a=resolve(s.source,catalog),frames=Math.round(s.seconds*E.FPS);if(a.type==="video"&&frames/E.FPS*(s.speed||1)>a.duration)throw Error("Source too short for "+s.slot);const cid=e.insert(visual,add(a),at,frames);e.updateClip(cid,{name:s.slot,speed:s.speed||1,props:{fit:s.fit||"cover",gain:0}});clips.push(cid);at+=frames;}
 for(let i=1;i<clips.length;i++){const tr=def.shots[i].transition;if(tr!=="cut")e.applyTransition(clips[i],tr,Math.min(12,Math.floor(E.clipBy(e.project,clips[i]).clip.duration/5)));}
 for(let i=0;i<clips.length;i++){
  const s=def.shots[i],c=E.clipBy(e.project,clips[i]).clip,p=P.titles.find(x=>x.id==="title-"+s.style);if(!p)throw Error("Unknown title preset "+s.style);
  const next=i<clips.length-1?E.clipBy(e.project,clips[i+1]).clip.start:c.start+c.duration;const len=next-c.start;
  const cid=e.insert(overlay,null,c.start,len);
  e.updateClip(cid,{name:"Edit "+s.slot+" text",text:s.text,props:{...p.props,subtitle:s.sub,transitionIn:Math.min(8,len),transitionOut:Math.min(8,len)}});
  e.marker(c.start,s.slot);
 }
 if(def.portraitBackdrop){e.mode("advanced");const t=e.addTrack("Portrait background","visual");e.reorderTrack(t,2);const a=resolve(def.portraitBackdrop,catalog);const id=e.insert(t,add(a),0,E.extent(e.project));e.updateClip(id,{name:"Replace portrait backdrop",props:{fit:"cover"}});}
 if(def.inset){e.mode("advanced");const t=e.addTrack("Postcard photo inset","visual");e.reorderTrack(t,3);const a=resolve(def.inset,catalog),first=E.clipBy(e.project,clips[0]).clip;const cid=e.insert(t,add(a),first.start,first.duration);e.updateClip(cid,{name:"Replace postcard inset photograph",props:{scale:.66,y:-.06,x:0,fit:"contain",rotation:-3,opacity:1}});}
 if(def.voiceover)e.updateTrack(e.project.tracks[1].id,{name:"Record your narration here"});
 const music=resolve(M+def.music,catalog);const total=E.extent(e.project);if(total/E.FPS>music.duration)throw Error("Music does not cover template.");const mc=e.insert(e.project.tracks[0].id,add(music),0,total);e.updateClip(mc,{name:"Replace original backing music",props:{gain:def.voiceover ? .23 : .42,fadeIn:Math.min(18,total),fadeOut:Math.min(36,total)}});
 e.edit("Plan template",p=>{p.planner.script=def.voiceover?"Write or record your own narration. Confirm facts and cite your media sources.":"";});
 e.undoStack=[];e.redoStack=[];return e.project;
}
function list(catalog){return definitions.map(d=>({...d,available:missing(d,catalog).length===0,missing:missing(d,catalog),poster:"../../../images/academy/video-stock/templates/"+d.id+".jpg"}));}
return {definitions,instantiate,list,missing};
});

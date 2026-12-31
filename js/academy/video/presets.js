/* Original editable title/overlay designs: each is a live canvas preset, not an image. */
(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.WatfordVideoPresets=api;})(globalThis,function(){
"use strict";
const rows=[
 ["clean-title","Clean title","Openers","A NEW PERSPECTIVE","A film by your team","clean","rise",0,-.02,"#f7fbff","#8bd5e3","#102a3a",.075],
 ["cinematic-title","Cinematic title","Openers","BEYOND THE HORIZON","A VISUAL JOURNEY","cinematic","wide",0,0,"#fff4d3","#f3c66d","#152236",.085],
 ["documentary-opening","Documentary opening","Openers","Discover our planet","FIELD NOTES  /  01","documentary","slide",-.04,-.04,"#fcf8e8","#efd079","#1c4e45",.068],
 ["lower-center-intro","Lower-center intro","Openers","Our world in motion","Explore the story","lower-center","rise",0,.28,"#ffffff","#94c9ff","#182d45",.06],
 ["sports-opener","Sports opener","Openers","GAME DAY","HIGHLIGHT REEL","sports","slide",0,0,"#ffffff","#ffd36a","#153c62",.095],
 ["chapter-card","Chapter card","Openers","CHAPTER 01","Discoveries","chapter","scale",0,-.02,"#f7f7ed","#f3cc73","#1c4941",.075],
 ["type-on-heading","Type-on heading","Openers","Every idea begins here.","","type-on","type",0,0,"#e7f8fb","#75d4d4","#142b41",.063],
 ["soft-fade-opener","Soft fade opener","Openers","A quiet moment","A SHORT FILM","soft-fade","fade",0,-.02,"#fbf5e9","#f4cf8e","#1c3b4a",.072],
 ["name-role","Name & role","Lower thirds","Jordan Lee","Student filmmaker","name-role","slide",-.22,.32,"#ffffff","#f2cf77","#173754",.047],
 ["location","Location label","Lower thirds","Mobile, Alabama","FIELD JOURNAL","location","rise",-.22,.29,"#f6fcfd","#7bd4cb","#173f42",.045],
 ["news-interview","News interview","Lower thirds","SCHOOL NEWS","Guest interview","news","slide",-.14,.32,"#ffffff","#f5b96c","#244b79",.047],
 ["sports-score","Sports score","Lower thirds","HOME  3  :  2  AWAY","SAMPLE SCORE","score","scale",0,.33,"#f9fcff","#ffcb56","#142d4a",.047],
 ["fact-label","Science fact label","Lower thirds","SCIENCE FACT","Earth has one natural moon.","fact","rise",-.17,.27,"#fffbea","#f1cc73","#1f5043",.047],
 ["speaker-identifier","Speaker identifier","Lower thirds","NARRATOR","Science in focus","speaker","slide",-.2,.31,"#f4f9ff","#8fc9f6","#172f4c",.048],
 ["simple-subtitle","Simple subtitle","Captions","Our journey starts here.","","subtitle","fade",0,.36,"#ffffff","#f8d18d","#111c29",.047],
 ["backed-caption","Backed caption","Captions","The clouds drift below us.","","backed","rise",0,.31,"#ffffff","#96dce4","#111c29",.05],
 ["left-annotation","Left annotation","Captions","Observe the cloud layers.","Look closely","annotation","slide",-.2,-.14,"#fffdf1","#f3cf78","#17394c",.048],
 ["question-card","Question card","Captions","What do you notice?","PAUSE AND THINK","question","scale",0,0,"#173442","#dfad54","#f7f2df",.062],
 ["centered-quote","Centered quote","Captions","Every discovery starts with a question.","SCIENCE JOURNAL","quote","fade",0,-.02,"#fff5d7","#f5cd80","#182b41",.06],
 ["step-label","Step label","Captions","STEP 01","Observe and record","step","slide",-.25,.23,"#ffffff","#8dd8cc","#1c5149",.048],
 ["rolling-credits","Rolling credits","Credits","FILM CREW\nDirector · Your name\nEditor · Your name\nMusic · Original score\nFootage · See sources","END CREDITS","roll","roll",0,0,"#f7f8f2","#edcc80","#101d2a",.049],
 ["crew-card","Crew card","Credits","CREATED BY","A student production","crew","scale",0,-.02,"#f9faf5","#f1d189","#1a3d48",.062],
 ["sources-card","Sources card","Credits","MEDIA SOURCES","Add your creator and license credits","sources","rise",0,0,"#f9f9f6","#9cd6d0","#153943",.052],
 ["thanks-card","Thanks card","Credits","THANK YOU","For watching","thanks","fade",0,0,"#faf1d9","#f5ca70","#244a45",.077],
 ["end-slate","End slate","Credits","THE END","A WATFORD STUDIO PROJECT","end","wide",0,0,"#f5f9f4","#f2cb70","#182d46",.081],
 ["split-border","Split-screen border","Overlays","SIDE BY SIDE","COMPARE","split","fade",0,0,"#ffffff","#f7d078","#153449",.039],
 ["photo-frame","Photo frame","Overlays","FIELD PHOTO","CAPTION HERE","photo","scale",0,0,"#183344","#f0c769","#fbf4e5",.043],
 ["gradient-backing","Text gradient backing","Overlays","A moment to remember","EDIT THIS TEXT","gradient","rise",0,.26,"#ffffff","#b9d7ed","#102333",.052],
 ["time-location","Time/location stamp","Overlays","MONDAY · 10:30 AM","MOBILE, ALABAMA","stamp","slide",.21,-.32,"#fffbdc","#f5d18a","#172d40",.039],
 ["callout-arrow","Callout arrow","Overlays","Look here","EDIT LABEL","callout","rise",-.14,-.04,"#ffffff","#f4cf74","#1c4055",.045]
];
const titles=rows.map(([id,name,category,text,subtitle,titleStyle,titleMotion,x,y,color,titleAccent,titleBg,fontSize])=>({id:"title-"+id,name,category,type:"title-preset",text,subtitle,props:{titleStyle,titleMotion,x,y,color,titleAccent,titleBg,fontSize,fontFamily:["cinematic","quote","end"].includes(titleStyle)?"Georgia":"Nunito Sans",align:"center",bold:true,shadow:true},duration:120,poster:"../../../images/academy/video-stock/presets/title-"+id+".jpg",creator:"Mr. Watford Video Editing Studio original design",license:"Original editable canvas title preset; no external template assets."}));
return {titles};
});

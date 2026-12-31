const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),assert=require("node:assert/strict"),{createCanvas,loadImage,GlobalFonts}=require("@napi-rs/canvas"),E=require("../../js/academy/video/engine.js"),R=require("../../js/academy/video/render.js"),P=require("../../js/academy/video/presets.js");
GlobalFonts.registerFromPath("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf","Nunito Sans");GlobalFonts.registerFromPath("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf","Nunito Sans");GlobalFonts.registerFromPath("/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf","Georgia");GlobalFonts.registerFromPath("/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf","Georgia");
(async()=>{const base=path.resolve(__dirname,"../.."),source=await loadImage(path.join(base,"images/academy/video-stock/posters/jsc-continents.jpg")),out=path.join(base,"pilot-output"),thumbs=path.join(base,"images/academy/video-stock/presets");fs.mkdirSync(thumbs,{recursive:true});assert.equal(P.titles.length,30);assert.equal(new Set(P.titles.map(a=>a.id)).size,30);const expected={"Openers":8,"Lower thirds":6,"Captions":6,"Credits":5,"Overlays":5};for(const [cat,n] of Object.entries(expected))assert.equal(P.titles.filter(x=>x.category===cat).length,n);const signatures=new Set;let actual=0;
for(const format of ["16:9","9:16","1:1"]){const [W,H]=format==="16:9"?[300,169]:format==="9:16"?[169,300]:[220,220],cols=format==="9:16"?5:4,cellW=W+14,cellH=H+32,grid=createCanvas(cellW*cols,cellH*Math.ceil(30/cols)),g=grid.getContext("2d");g.fillStyle="#15293d";g.fillRect(0,0,grid.width,grid.height);g.font="14px Nunito Sans";
 for(const [i,p] of P.titles.entries()){
  const e=new E.Engine(E.create(p.name,format)),a=e.addAsset({type:"image",name:"Test source"});e.insert(e.project.tracks[2].id,a,0,120);const id=e.insert(e.project.tracks[3].id,null,0,120);e.updateClip(id,{name:p.name,text:p.text,props:{...p.props,subtitle:p.subtitle}});
  const cv=createCanvas(1,1),r=new R.Compositor(cv,async()=>source),hashes=[];
  for(const f of [8,60,112]){await r.draw(e.project,f,{resolution:480});const bytes=cv.toBuffer("image/png");hashes.push(crypto.createHash("sha256").update(bytes).digest("hex"));actual++;
   if(f===60){const x=(i%cols)*cellW+7,y=Math.floor(i/cols)*cellH+5;g.drawImage(cv,x,y,W,H);g.fillStyle="#f5d581";g.fillText(String(i+1).padStart(2,"0")+" "+p.name,x,y+H+19);if(format==="16:9"){const thumb=createCanvas(320,180);thumb.getContext("2d").drawImage(cv,0,0,320,180);fs.writeFileSync(path.join(thumbs,p.id+".jpg"),thumb.toBuffer("image/jpeg",85));}}
  }
  assert(hashes[0]!==hashes[2],"Title motion is not changing: "+p.name);
  if(format==="16:9")signatures.add(hashes.join(":"));
  const prior=hashes[1];e.updateClip(id,{text:"MY EDITED TITLE",props:{subtitle:"Student-created subtitle",titleAccent:"#aeefc3"}});await r.draw(e.project,60,{resolution:480});assert.notEqual(crypto.createHash("sha256").update(cv.toBuffer("image/png")).digest("hex"),prior,"Preset is not editable: "+p.name);
 }
 fs.writeFileSync(path.join(out,"titles-"+format.replace(":","x")+".png"),grid.toBuffer("image/png"));
}
assert.equal(signatures.size,30);console.log("PASS",actual,"actual title animation frames, 30 distinct editable presets across three ratios; category counts exact.");
})().catch(e=>{console.error(e);process.exit(1)});

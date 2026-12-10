(function () {
  "use strict";
  const el = window.MuseumUI.el;
  const progress = window.MuseumProgress;
  const assets = "../../images/science/museum/extension/";
  const lesson = [
    ["animals","frog-webbing","American bullfrog · Webbed feet","Animal discovery","Side view of an American bullfrog with its front and hind toes visible",
      "Which feature is most direct evidence that a bullfrog can push against water efficiently?",
      ["Wide webbing between the toes","Its body color","The position of its eyes"],0,
      "Webbing increases the surface area of each kick, helping move water backward as the frog swims.","nps-bullfrog"],
    ["animals","gecko-eye","Leopard gecko · Eyelids","Animal discovery","Close-up of a leopard gecko’s eye and surrounding scales",
      "Which observation distinguishes leopard gecko eyes from those of many other geckos?",
      ["They have no pupils","The eyelids can close","They lack a clear surface"],1,
      "Leopard geckos have movable eyelids. This is an observation about the species.","sdz-leopard-gecko"],
    ["plants","pea-dispersal","Garden pea · Seeds","Plant discovery","An open pea pod containing round green peas",
      "Which part would you plant to grow a new pea plant?",
      ["The tendril","The pod wall","A pea seed from inside the pod"],2,
      "A pea is a seed that can germinate and grow into a new plant in suitable conditions.","umn-peas"],
    ["plants","fern-sori","Fern · Spore clusters","Plant discovery","The underside of a fern frond with rows of small brown clusters on each leaflet",
      "On a fern frond, what should you examine if you want to compare structures that produce spores?",
      ["Clusters on the underside of the frond","A seed formed inside a pod","A flower petal"],0,
      "Many ferns bear clusters called sori on portions of their fronds. These clusters contain structures that make spores.","ox-seedless"],
    ["geology","pumice-bubbles","Pumice · Vesicles","Geology discovery","A light volcanic rock with many round and stretched holes",
      "Which observation points to gas bubbles in cooling volcanic material?",
      ["Visible grains fit together like a mosaic","There are many open holes throughout the rock","The rock splits along one flat surface"],1,
      "Gas bubbles left holes called vesicles as the volcanic material cooled.","nps-igneous"],
    ["geology","granite-grains","Granite · Interlocking grains","Geology discovery","A granite specimen with interlocking pink, gray, and black grains",
      "Which evidence best supports a sample being granite?",
      ["Repeated shell shapes","A smooth glassy crust","Visible interlocking mineral grains"],2,
      "Granite has visible interlocking mineral grains, which form as magma cools below the surface.","nps-igneous"],
    ["oceans","whale-breathing","Blue whale · Breathing air","Animal discovery","A blue whale exhaling at the surface with a trailing mist of spray",
      "What would distinguish a breathing blue whale from a gill-breathing shark?",
      ["It can pass water over its gills","It can breathe through blowholes at the surface","It moves under water"],1,
      "Whales breathe air at the surface. Sharks use gills to take in dissolved oxygen from water.","noaa-blue-whale"],
    ["oceans","octopus-arms","Octopus · Suckers","Animal discovery","The underside of an octopus arm showing round suckers",
      "Which feature should you compare when investigating how an octopus explores a rock?",
      ["The suckers on its arms","Its back fin","Its external shell"],0,
      "An octopus can use the suckers on its arms to grip and sense surfaces.","noaa-octopus"]
  ];
  const specimens = Object.fromEntries(lesson.map(([wing,id,name,group,alt,question,choices,answer,explanation,source]) => {
    const photo = window.MuseumUI.photos[id];
    const image = photo ? "../../images/science/museum/photos/" + photo.file : assets + "evidence-" + id + ".jpg";
    return [id,{wing,id,name,group,alt:photo ? photo.alt : alt,question,choices,answer,explanation,source,image,photo}];
  }));
  window.MuseumExtension = { specimens };

  const wing = document.body.dataset.wing;
  const main = document.getElementById("main");
  const activity = document.getElementById("mu-activity");

  function button(label, callback) {
    const b = el("button", "btn", label);
    b.type = "button"; b.addEventListener("click",callback);
    return b;
  }
  function select(label, choices) {
    const control = el("select", "museum-input");
    control.append(...choices.map(([id,value])=>new Option(value,id)));
    const wrapper = el("label", "museum-extension-field");
    wrapper.append(el("span","",label),control);
    return {wrapper,control};
  }
  function status() {
    const p=el("p","museum-extension-status");
    p.setAttribute("role","status");
    return p;
  }
  function section(id, title, parent = activity) {
    const block=el("section","museum-extension-panel");
    block.id=id;
    block.setAttribute("aria-labelledby",id+"-title");
    const heading=el("h3","",title); heading.id=id+"-title";
    block.append(heading);
    parent.append(block);
    return block;
  }
  function link(label,url) {
    const a=el("a","",label); a.href=url;
    return a;
  }
  function image(src, alt) {
    const img=el("img"); img.loading="lazy"; if (src) img.src=src; img.alt=alt;
    return img;
  }

  function discoveryGallery() {
    const entries=Object.values(specimens).filter(x=>x.wing===wing);
    if (!entries.length) return;
    const block=section("gallery-discoveries","Gallery discoveries");
    block.append(el("p","","Identify evidence from a specimen to add it to My Museum Collection."));
    const {wrapper,control}=select("Gallery specimen",entries.map(x=>[x.id,x.name]));
    const linkedSpecimen = new URLSearchParams(location.search).get("specimen");
    if (entries.some(entry => entry.id === linkedSpecimen)) control.value = linkedSpecimen;
    const panel=el("div","museum-discovery-grid");
    block.append(wrapper,panel);
    const collection=link("Open My Museum Collection","dig.html#collection");
    collection.className="museum-collection-link";
    block.append(collection);
    function show() {
      const entry=specimens[control.value];
      const art=el("figure","museum-discovery-art");
      const caption = el("figcaption","mu-art-label");
      caption.append(entry.photo ? window.MuseumUI.photoCredit(entry.photo) : "Teaching illustration");
      art.append(image(entry.image,entry.alt),caption);
      if (entry.photo) art.classList.add("museum-discovery-photo");
      const controls=el("div","museum-discovery-form");
      const evidence=select(entry.question,[["","Select evidence"],...entry.choices.map((answer,index)=>[String(index),answer])]);
      const response=status();
      const noteLabel=el("label","museum-extension-field");
      const observation=el("textarea","museum-input");
      observation.maxLength=360;
      observation.rows=2;
      const saved=(progress.read().galleryFinds || {})[entry.id];
      observation.value=saved?.note || "";
      noteLabel.append(el("span","","Observation (optional)"),observation);
      let accepted=Boolean(saved);
      const save=button(saved?"Update collection entry":"Add discovery to collection",()=>{
        if (!accepted) return;
        const galleryFinds=progress.read().galleryFinds || {};
        const worked=progress.save({galleryFinds:{...galleryFinds,[entry.id]:{note:observation.value.trim()}}});
        response.textContent=worked?"Saved in My Museum Collection. "+entry.explanation:"Browser storage is unavailable.";
        if (worked) save.textContent="Update collection entry";
      });
      save.disabled=!accepted;
      const check=button("Check evidence",()=>{
        if (evidence.control.value==="") { response.textContent="Choose an observation first.";return; }
        const correct=Number(evidence.control.value)===entry.answer;
        if (correct) {accepted=true;save.disabled=false;}
        response.textContent=correct?entry.explanation:"Look at the specimen’s structure and try another observation.";
      });
      controls.append(evidence.wrapper,check,noteLabel,save,response,window.MuseumUI.sourceLinks([entry.source]));
      panel.replaceChildren(art,controls);
    }
    control.addEventListener("change",show); show();
  }

  const microscopeViews = [
    ["onion-40","Onion bulb epidermis","40×","Find repeated cell walls and look at how many cells fit in the field.",
      "Onion_Epidermis_Cells_W.M._40x_-_104.jpg","loganrickert · CC BY 2.0","https://creativecommons.org/licenses/by/2.0/"],
    ["onion-100","Onion scale crystals","100×","Look for bright angular crystals in the onion scale.",
      "Prismatic_crystals_in_onion_scale.jpg","Agong1 · CC0","https://creativecommons.org/publicdomain/zero/1.0/"],
    ["onion-400","Onion root tip","400×","Look for dark chromosomes in some of the dividing cells.",
      "Mitotic_Stages_in_Apical_Meristem_of_Allium_Root_Tip_(23581049708).jpg","Berkshire Community College Bioscience Image Library · CC0","https://creativecommons.org/publicdomain/zero/1.0/"]
  ];

  function microscopeReference() {
    const block=section("microscope-reference","Recorded microscope views");
    block.append(el("p","","Compare three independently recorded optical views. The specimens, stains, and instruments differ. The reported magnification is the capture setting. Screen size can change how large the photo looks."));
    const selection=select("Recorded optical view",microscopeViews.map(([key,name,power])=>[key,name+" · "+power]));
    const panel=el("div","museum-reference-grid");
    const fig=el("figure","museum-reference-image");
    const photo=image("","");
    const caption=el("figcaption");
    fig.append(photo,caption);
    const controls=el("div","museum-discovery-form");
    const tip=el("p");
    const observation=el("textarea","museum-input");observation.rows=3;observation.maxLength=500;
    const noteLabel=el("label","museum-extension-field");noteLabel.append(el("span","","Record what you see"),observation);
    const response=status();
    const save=button("Save recorded-view observation",()=>{
      const slideNotes=progress.read().slideNotes || {};
      response.textContent=progress.save({slideNotes:{...slideNotes,[selection.control.value]:observation.value.trim()}}) ?
        "Observation saved in My Museum Collection." : "Browser storage is unavailable.";
    });
    controls.append(selection.wrapper,tip,noteLabel,save,response);
    panel.append(fig,controls);block.append(panel);
    function show() {
      const [key,name,power,hint,filename,author,license]=microscopeViews.find(item=>item[0]===selection.control.value);
      photo.src=assets+key+".jpg";photo.alt=name+" recorded at "+power+" magnification";
      caption.replaceChildren(link(author,"https://commons.wikimedia.org/wiki/File:"+encodeURIComponent(filename))," · ",link("License",license));
      tip.textContent=hint;
      observation.value=(progress.read().slideNotes || {})[key] || "";
      response.textContent="";
    }
    selection.control.addEventListener("change",show); show();

    const exercise=el("details","museum-calibration");
    exercise.append(el("summary","","Set a practice scale"));
    const info=el("p","","In this simulation, a stage micrometer is 0.10 mm long and spans 10 equal divisions. Find the real length of one division.");
    const scale=el("div","museum-calibration-scale");
    scale.setAttribute("aria-hidden","true");
    const choices=select("Length per division",[["","Choose a length"],["1","1 µm"],["10","10 µm"],["100","100 µm"]]);
    const answer=status();
    const check=button("Check calibration",()=>{
      answer.textContent=choices.control.value==="10" ?
        "0.10 mm is 100 µm. Dividing by 10 gives 10 µm per division." :
        "Convert 0.10 mm to micrometers, then divide by the number of divisions.";
    });
    exercise.append(info,scale,choices.wrapper,check,answer);
    block.append(exercise);
  }

  function movingHero() {
    const hero=main.querySelector(".museum-wing-hero");
    if (!hero || !["oceans","space"].includes(wing)) return;
    const layer=el("div","museum-environment-layer museum-environment-"+wing);
    layer.setAttribute("aria-hidden","true");
    layer.append(el("i"),el("i"));
    hero.prepend(layer);
    let visible = true;
    function pause(){layer.toggleAttribute("data-paused",!visible || document.hidden);}
    if ("IntersectionObserver" in window) {
      const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;pause();});
      observer.observe(hero);
    }
    document.addEventListener("visibilitychange",pause);
  }

  function saturnGallery() {
    const block=section("saturn-gallery","Cassini’s view of Saturn");
    block.append(el("p","","Look for three features in the natural-color Cassini mosaic."));
    const panel=el("div","museum-reference-grid");
    const fig=el("figure","museum-saturn-view");
    const markedImage=el("div","museum-saturn-image");
    const photograph=image(assets+"saturn.jpg","Saturn and its rings in a NASA Cassini color mosaic");
    const caption=el("figcaption");
    caption.append(link("NASA / JPL-Caltech / SSI / Cornell","https://science.nasa.gov/photojournal/jewel-of-the-solar-system/"));
    markedImage.append(photograph);
    fig.append(markedImage,caption);
    const controls=el("div","museum-discovery-form");
    const explanations=[
      ["Rings","The bright bands are rings made of many orbiting particles, mainly ice. Dark gaps separate some of the bands."],
      ["Cloud bands","Compare the light and dark bands across the planet. Saturn’s atmosphere moves in belts."],
      ["North pole","Find the small polygon-shaped jet stream near the north pole. Its outline is roughly hexagonal."]
    ];
    const cue=status();
    const buttons=el("div","museum-feature-choices");
    explanations.forEach(([name,description])=>{
      const control=button(name,()=>{
        buttons.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b===control)));
        markedImage.dataset.feature=name.toLowerCase().replaceAll(" ","-");
        cue.textContent=description;
      });
      control.setAttribute("aria-pressed","false");
      buttons.append(control);
    });
    controls.append(buttons,cue);
    panel.append(fig,controls);block.append(panel);
  }

  const hints = {
    dinosaurs:["Look at teeth and jaw shape before you compare length.","Give me one hint for comparing two dinosaur skulls in Dinosaur Hall. Ask me to describe evidence from the teeth."],
    animals:["Start with an observable structure and connect it to what the animal does.","Give me one hint for using an animal’s body structures as evidence of an adaptation. Ask me to explain what I noticed."],
    plants:["Compare the part a plant uses to reproduce with the structures used for support.","Give me one hint for telling a pea seed from structures on a fern. Ask a follow-up question instead of completing the gallery check."],
    geology:["Consider visible grains, holes, or layers before you try naming a rock.","Help me compare rock textures in Geology. Give me one observation to look for and let me classify the sample."],
    oceans:["Compare how an animal breathes or moves with the area of the ocean where it lives.","Give me one hint for using visible evidence to compare whales and sharks in the Aquatic Life wing. Ask me to make my own comparison."],
    space:["Separate direct observations in the Cassini image from interpretations about Saturn.","Give me one hint for reading the Cassini photo of Saturn in the Planetarium. Ask me to point out an observable feature."],
    birds:["Compare the form of the wing or beak with the way the bird moves or feeds.","Give me one hint for connecting a bird’s wing or beak shape with its behavior. Ask me for evidence."],
    insects:["Count legs at their attachment points, then check for antennae.","Give me one hint for classifying an arthropod by visible features in the museum. Let me decide its group."],
    microscope:["Start with the wider view, then compare the visible structures and capture settings.","Give me one hint for comparing different magnifications in the museum microscope. Help me read the scale without giving away the check."],
    fossils:["A fossil can record part of an organism or a trace of what it did.","Give me one hint for distinguishing a body fossil from a trace fossil at the museum. Ask what evidence I can see."],
    "physical-science":["Change one variable at a time and compare the period across trials.","Give me one hint for testing a pendulum fairly. Ask which variable I would hold constant."],
    cheeto:["Look for shelter, water, and temperature choices in the exhibit.","Give me one hint about an observable leopard gecko habitat feature. Keep this to the virtual museum exhibit."]
  };
  function addHint(parent,id,data) {
    if (!parent) return;
    const [hint,prompt]=data;
    const details=el("details","museum-exhibit-hint");
    details.id=id;
    details.append(el("summary","","Need an exhibit hint?"),el("p","",hint));
    const feedback=status();
    const ask = button("Ask the AI Helper",()=>{
      if (window.WatfordAI?.open({prompt})) return;
      feedback.textContent="The AI panel is still loading. You can use the exhibit hint above.";
    });
    details.append(ask,feedback);
    parent.append(details);
  }

  if (activity) {
    discoveryGallery();
    if (wing==="microscope") microscopeReference();
    if (wing==="space") saturnGallery();
    movingHero();
    if (hints[wing]) addHint(activity,"exhibit-hint",hints[wing]);
  } else if (document.body.dataset.museum === "field") {
    addHint(document.querySelector(".dig-tool-panel"),"dig-exhibit-hint",[
      "Try each tool on the material it was designed for. Record where you found it, then brush, measure, and match it in the prep lab.",
      "Give me a hint for the Virtual Dig Kit. Explain which tool to use for loose sediment or compact material without identifying my fossil."
    ]);
  }
})();

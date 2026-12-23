/* Science Fair Workshop • Research & Writing Center
 * All guidance comes from PROJECTS, the existing Science Project Guide, or original
 * explicitly fictional practice examples. Nothing generates a student's final paper.
 */
(function () {
  "use strict";
  const GRADE = ["6","7","8"];
  const VIEWS = ["academy","planner","sources","practice","proof"];
  const NOTES = ["question","background","hypothesis","method","results","conclusion","sources"];
  const SOURCE_FIELDS = ["type","title","author","date","location","page","use","reliable","notes","connection","kind"];
  const TYPES = ["Book","Article","Webpage","Other"];
  const KINDS = ["My own words","Direct quotation","My own question"];
  const CHECKS = [
    ["length","I checked my grade's required paper length."],
    ["question","My paper opens with a clear project or research question."],
    ["background","I explain relevant science and define unfamiliar words."],
    ["original","I used my own words and recorded my sources."],
    ["method","I accurately describe what I actually did or built."],
    ["evidence","I discuss real results, or researched facts and model findings."],
    ["limits","I explain limits, what I learned and a possible improvement."],
    ["writing","My ideas are organized in complete sentences with correct spelling and punctuation."],
    ["labels","If I include tables, graphs or diagrams, I label them clearly."],
    ["bring","I have a plan to bring my finished research paper to the fair."]
  ];
  const plain = (v,n=4000) => typeof v==="string"?v.replace(/\u0000/g,"").slice(0,n):"";
  const obj = v => v && typeof v==="object" && !Array.isArray(v)?v:{};
  const oneOf = (v,a,f) => a.includes(v)?v:f;
  const QUESTIONS = {
    detective: [
      {q:"You're investigating which material keeps a drink cool. Which source best explains insulation?",a:["A manufacturer says its brand is the best but provides no measurements.","A science educator explains heat transfer, gives test details, and cites supporting evidence."],right:1,why:"The educator provides a relevant explanation and evidence you can check. A seller's claim alone may be influenced by its purpose."},
      {q:"Two sources disagree about how a plant grows. What should you do next?",a:["Choose the answer that agrees with your prediction.","Read the evidence and compare it with another trustworthy source."],right:1,why:"Comparing independent evidence helps resolve disagreement; your prediction does not decide what is true."},
      {q:"You need to interpret your actual trial results. Which source is primary data for your project?",a:["Your dated logbook with the original measurements and units.","A general article about the topic with no connection to your test."],right:0,why:"Your original observations are primary data for this investigation. An article may help explain the science but cannot substitute for measurements."},
      {q:"A science site has an impressive domain name but no author, date, or evidence. What does that mean?",a:["Its web address proves that every fact is accurate.","Check who wrote it, why, how it supports claims, and compare with other sources."],right:1,why:"A domain suffix alone cannot establish credibility. Look for authorship, evidence, purpose, relevance and supporting sources."},
      {q:"You find a post recommending a product. Which detail matters most when checking its purpose?",a:["The author is paid to advertise the product and does not describe testing.","The page has an attractive picture."],right:0,why:"A financial interest can affect how a claim is presented. Look for independent evidence and meaningful testing."}
    ],
    citation: [
      {q:"A book helped you explain friction. Which record will make it easier to find the exact information again?",a:["Book title, author, publication details and the page where you found the information.","The color of the book's cover."],right:0,why:"Record enough information to identify the source and locate the evidence again."},
      {q:"The webpage has a title but you cannot find a publication date. What should you record?",a:["Make up a reasonable date so the citation looks complete.","Record what you can verify; note the missing date and look for reliable publication information."],right:1,why:"Never invent reference details. A date might be unavailable; document the uncertainty."},
      {q:"You copy a short sentence exactly from a source. What should you do?",a:["Put it in quotation marks, credit the source, and use your own explanation around it.","Change one word and leave out the source."],right:0,why:"A direct quotation must be marked and credited. A tiny wording change does not make copied work yours."}
    ],
    paraphrase: [
      {passage:"A wheel can help a load move because rolling contact behaves differently from sliding contact.",q:"Which is the strongest paraphrase?",a:["A wheel helps a load move because rolling contact behaves differently than sliding contact.","A rolling wheel changes how two surfaces move against each other, which can make transporting a load easier. (Credit the source.)"],right:1,why:"The second version preserves the idea in a new sentence structure and includes source credit. The first mostly repeats the sentence."},
      {passage:"A material may absorb water into tiny spaces between its fibers; different structures can hold different quantities.",q:"Which note records the idea without changing its scientific meaning?",a:["Fiber arrangement can affect the amount of water a material holds. (Credit the source.)","All fibers absorb exactly the same amount of water."],right:0,why:"The first note expresses the relationship in different words and preserves the qualified meaning. The other invents a universal claim."},
      {passage:"In a fair test, repeated trials can reveal whether an observed pattern is consistent.",q:"Which explanation is both original and accurate?",a:["Repeat a test to see whether you find a similar pattern more than once. (Credit the source.)","Repeated trials guarantee your first prediction is correct."],right:0,why:"Repetition can reveal variation or consistency. It never guarantees a particular result."}
    ],
    proofreading: [
      {q:"Which sentence reports the evidence more clearly?",a:["It went lots farther and was good.","In this trial, the car traveled 42 cm from the end of the ramp."],right:1,why:"The second example uses a specific measurement and unit. The number is fictional practice data."},
      {q:"Which is a stronger conclusion when results don't support a prediction?",a:["My data did not support my prediction. I will explain the evidence and one limitation.","I changed my measurements to fit what I predicted."],right:0,why:"Unexpected results are scientifically useful. Keep the real measurements; explain rather than change them."},
      {q:"Which sentence is organized and complete?",a:["Because the test was repeated.","I repeated the test to see whether the pattern was consistent."],right:1,why:"The second is a complete sentence with the action and its reason. The first is an unfinished thought."}
    ]
  };
  const SAMPLES = {
    "6":[
      ["Question and introduction","In this fictional example, a student compares three recycled-paper labels to learn which one keeps its shape after a brief splash.","Notice how the opening identifies the model investigation and makes the purpose clear."],
      ["Background idea","Paper contains fibers. In this example, the student explains how a water-resistant coating could affect their movement when wet, using a credited source located by the student.","Explain a science idea before discussing the test. Your real paper must identify the source you actually read."],
      ["Results • fictional number","The practice label stayed flat in two of three trials, while the comparison label curled in all three.","A results sentence states what was observed, not what the writer hoped would happen."],
      ["Conclusion","This small practice investigation suggests a difference in how labels respond to water, but the limited number of trials cannot describe all paper.","Answer the question honestly, identify a limit, and think of what to test next."]
    ],
    "7":[
      ["Question and introduction","A fictional student studies whether a removable model tray affects the amount of a spill that stays in one place.","Define the purpose and the precise feature the experiment compares."],
      ["Background and meaning","A tray forms a boundary. The fictional writer would use background research to explain how the tray's shape and material could influence the path of water.","Connect a scientific principle to a question; cite sources you actually consult."],
      ["Results • fictional number","In the practice comparison, 18 mL remained inside the tray, compared with 7 mL on the unbounded surface. These are invented teaching numbers, not actual measurements.","Compare values with units. The student should discuss repeated trials and variation in a real paper."],
      ["Conclusion and limits","The practice observations suggest the boundary mattered under these example conditions. Different surfaces and tray sizes might produce a different outcome.","Use careful wording; identify a limitation and an improvement grounded in the evidence."]
    ]
  };
  const escBasic = s => String(s??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[ch]));
  const lengthFor = grade => grade==="6"?2:3;
  function cleanGrade(raw) {
    raw=obj(raw);
    const a=obj(raw.notes), b=obj(raw.checks), c=obj(raw.answers), d=obj(raw.reflections);
    const answers={};
    Object.entries(QUESTIONS).forEach(([key,items])=>{answers[key]=items.map((q,i)=>[0,1].includes((Array.isArray(c[key])?c[key]:[])[i])?c[key][i]:null)});
    // Backups may contain only genuine user-entered reference fields. No HTML or URLs are executed.
    return {mode:oneOf(raw.mode,["experiment","model"],"experiment"),
      notes:Object.fromEntries(NOTES.map(k=>[k,plain(a[k])])),
      actualSources:(Array.isArray(raw.actualSources)?raw.actualSources:[]).slice(0,40).map(source=>{
        source=obj(source);
        const result=Object.fromEntries(SOURCE_FIELDS.map(k=>[k,plain(source[k],k==="notes"?4000:1200)]));
        result.type=oneOf(result.type,TYPES,"Webpage"); result.kind=oneOf(result.kind,KINDS,"My own words");return result;
      }),
      checks:Object.fromEntries(CHECKS.map(([k])=>[k,b[k]===true])),
      practiceDraft:plain(raw.practiceDraft),
      reflections:Object.fromEntries(["meaning","structure","credit","review"].map(k=>[k,d[k]===true])),
      answers
    };
  }
  function validate(raw) {
    raw=obj(raw);
    const byGrade=obj(raw.byGrade);
    return {grade:oneOf(raw.grade,GRADE,"6"),view:oneOf(raw.view,VIEWS,"planner"),byGrade:Object.fromEntries(GRADE.map(g=>[g,cleanGrade(byGrade[g])]))};
  }
  // Canonical project data, never an invented parallel catalog.
  function guide(p) {
    if(!p || !p.id || !p.question) throw new Error("Choose an approved project.");
    const terms=[...new Set([...(p.keywords||[]).filter(w=>String(w).trim().length>1).slice(0,10)])];
    const concepts=terms.length?terms:[p.category,p.title].filter(Boolean);
    const researchLeads=[
      `What scientific ideas explain ${p.title.toLowerCase()}?`,
      `What does “${concepts[0]}” mean in this project?`,
      `How might ${p.independent||"the feature being investigated"} relate to ${p.dependent||"the observations"}?`
    ];
    return {id:p.id,title:p.title,question:p.question,investigating:p.investigating,
      concepts,keywords:concepts.map(c=>String(c)),researchLeads,independent:p.independent,dependent:p.dependent,
      controlled:p.controlled||[],procedure:p.procedure||[],questions:p.questions||[],comparison:p.comparison,repeat:p.repeat};
  }
  const art = `<svg viewBox="0 0 520 226" class="ws-r-desk-art" aria-hidden="true" focusable="false">
  <defs><linearGradient id="ws-r-wall" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#214f43"/><stop offset="1" stop-color="#102f28"/></linearGradient><linearGradient id="ws-r-wood" x2="0" y2="1"><stop stop-color="#a87544"/><stop offset="1" stop-color="#6b432b"/></linearGradient><pattern id="ws-r-pages" width="28" height="12" patternUnits="userSpaceOnUse"><path d="M2 8H24" stroke="#cebfa7" stroke-width=".8"/></pattern></defs>
  <rect width="520" height="226" rx="18" fill="url(#ws-r-wall)"/>
  <g opacity=".16" stroke="#e7d59c" stroke-width="1"><path d="M0 45H520M0 93H520M0 141H520"/><path d="M35 0V141M94 0V141M148 0V141M202 0V141M281 0V141M350 0V141M410 0V141M478 0V141"/></g>
  <path d="M8 147H512V220Q512 226 504 226H16Q8 226 8 219Z" fill="url(#ws-r-wood)"/><path d="M13 150H504M36 189H478" stroke="#c29260" opacity=".55"/>
  <g transform="translate(17 18)"><rect x="0" y="0" width="124" height="128" rx="5" fill="#68462e" stroke="#c6924e" stroke-width="2"/><rect x="8" y="7" width="108" height="112" fill="#243a2b"/>
  <path d="M5 61H119" stroke="#ad8757" stroke-width="7"/><g stroke="#103b38" stroke-width="1.5"><rect x="13" y="17" width="18" height="39" rx="2" fill="#a6c497"/><rect x="32" y="10" width="15" height="46" rx="2" fill="#d9b560"/><rect x="48" y="21" width="13" height="35" rx="2" fill="#b2765a"/><rect x="62" y="13" width="17" height="43" rx="2" fill="#8da3be"/><path d="M86 15l14-4 13 44-14 4Z" fill="#ccbea1"/><rect x="13" y="74" width="14" height="42" fill="#cfa664"/><rect x="29" y="80" width="18" height="36" fill="#6089a1"/><rect x="49" y="68" width="17" height="48" fill="#9cb885"/><rect x="68" y="82" width="18" height="34" fill="#c1775a"/><rect x="87" y="71" width="22" height="45" fill="#846da1"/></g>
  <g stroke="#eadcb8" opacity=".65"><path d="M20 25v22M39 18v28M54 28v20M69 20v30M21 83v23M37 90v19M57 77v29M78 90v17M98 81v26"/></g></g>
  <g transform="translate(155 6)"><rect x="0" y="7" width="101" height="103" rx="7" fill="#15332a" stroke="#a8be92" stroke-width="2"/><circle cx="50" cy="51" r="26" stroke="#bacb9b" fill="none" stroke-width="1"/><ellipse cx="50" cy="51" rx="18" ry="42" fill="none" stroke="#bacb9b" transform="rotate(37 50 51)"/><circle cx="32" cy="30" r="5" fill="#e6bf63"/><circle cx="70" cy="73" r="4" fill="#91ccca"/><path d="M34 96h33" stroke="#d6c68a" stroke-width="2"/></g>
  <g class="ws-r-lamp" transform="translate(351 25)"><path d="M81 111c5-47-50-64-50-86" stroke="#dcb968" stroke-width="7" stroke-linecap="round" fill="none"/><rect x="56" y="109" width="53" height="10" rx="5" fill="#d0b36f"/><path d="M2 32l27-30 29 30Z" fill="#e8bd58" stroke="#fff0c0" stroke-width="2"/><path d="M9 33L-20 126H79L51 33Z" fill="#f8dc76" opacity=".13"/><ellipse cx="30" cy="33" rx="25" ry="6" fill="#fff5c8"/></g>
  <g transform="translate(153 104) rotate(-4 98 52)"><path d="M0 11Q50-2 98 14q49-16 99-5v86q-50-10-99 8Q52 85 0 99Z" fill="#203f34" stroke="#183027" stroke-width="5"/><path d="M6 5Q54-8 98 9q46-16 94-6v86q-46-12-94 5Q52 77 6 91Z" fill="#fff7e1" stroke="#d5bc86" stroke-width="2"/><path d="M98 9v85M12 18q39-9 77 6M12 31q39-8 76 6M12 44q39-8 76 6M12 57q39-8 76 6M108 24q37-11 73-6M108 37q37-11 73-6M108 50q37-11 73-6M108 63q37-11 73-6" stroke="#c2ac92" fill="none" stroke-width="1.2"/><path d="M107 72l24-7" stroke="#bc7749" stroke-width="4" stroke-linecap="round"/></g>
  <g transform="translate(382 127) rotate(8 46 39)"><rect width="83" height="77" rx="5" fill="#e2c784" stroke="#4c4330" stroke-width="2"/><rect x="7" y="8" width="69" height="61" rx="2" fill="#fff8df"/><rect x="11" y="17" width="61" height="43" fill="url(#ws-r-pages)"/><path d="M10 4V13M20 4V13M30 4V13M40 4V13M50 4V13M60 4V13M70 4V13" stroke="#534833" stroke-width="2" stroke-linecap="round"/><path d="M14 30l4 5 8-10" class="ws-r-checkmark" stroke="#3a805d" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>
  <g transform="translate(41 158)"><rect x="0" y="16" width="92" height="30" rx="5" fill="#193e35"/><rect x="8" y="6" width="83" height="17" rx="3" fill="#cda764"/><rect x="5" y="7" width="83" height="3" fill="#f2dfae"/><path d="M9 35H78" stroke="#cba35e" stroke-width="2"/><path d="M79 28v12" stroke="#8ac5ae" stroke-width="2"/></g>
  <g transform="translate(464 150) rotate(28 17 17)"><circle cx="17" cy="17" r="15" fill="#b0ddd9" fill-opacity=".37" stroke="#ded6a7" stroke-width="4"/><path d="M17 33V60" stroke="#b99659" stroke-width="7" stroke-linecap="round"/><path d="M9 11l5-4" stroke="#d6eeea" stroke-width="2" stroke-linecap="round"/></g></svg>`;

  function render(ctx) {
    const {root,project:p}=ctx;
    const e=ctx.escape||escBasic;
    if(!p){root.innerHTML='<section class="ws-research"><h2>Research & Writing Center</h2><p>Select an approved project to start your research desk.</p></section>';return;}
    const state=ctx.state;
    Object.assign(state,validate(state));
    const g=guide(p);
    const url=`project-center.html#project-${encodeURIComponent(p.id)}`;
    const active=()=>state.byGrade[state.grade];
    const save=()=>ctx.save();
    const switchTo=next=>{state.view=next;save();paint();root.querySelector(".ws-r-active-view")?.focus({preventScroll:true});root.querySelector(".ws-r-tabs")?.scrollIntoView({block:"start",behavior:"auto"});};
    const button=(label,act,cls="")=>`<button type="button" class="${cls}" data-act="${act}">${label}</button>`;
    const topicLink=(label,tool)=>button(label,tool,"ws-r-jump");
    const nav=[
      ["planner","1. Plan my paper",""],["sources","2. Save my sources",""],["proof","3. Check my work",""],["academy","Learn how to research",""],["practice","Practice writing",""]
    ];
    function exercise(key,title){
      return `<section class="ws-r-exercise"><h3>${title}</h3><p class="ws-r-exercise-label">Practice only • fictional examples</p>${QUESTIONS[key].map((x,i)=>{
        let chosen=active().answers[key][i];
        return `<div class="ws-r-quiz-card"><div class="ws-r-quiz-count">Challenge ${i+1} of ${QUESTIONS[key].length}</div>
        ${x.passage?`<blockquote>${e(x.passage)}</blockquote>`:""}<h4>${e(x.q)}</h4><div class="ws-r-choices">${x.a.map((a,n)=>`<button type="button" data-exercise="${key}" data-index="${i}" data-answer="${n}" aria-pressed="${chosen===n}" class="${chosen===n?(n===x.right?"ws-r-right":"ws-r-retry"):""}">${e(a)}</button>`).join("")}</div>
        <div role="status" class="ws-r-feedback" data-feedback="${key}-${i}">${chosen!==null?`<strong>${chosen===x.right?"Good thinking!":"Try another look."}</strong> ${e(x.why)}`:""}</div></div>`
      }).join("")}</section>`;
    }
    function academy(){
      return `<div class="ws-r-paper ws-r-learning"><div class="ws-r-section-label">Start here</div><h2>Open your research notebook</h2><p>Background research teaches you the science. Your experiment observations show what happened in <em>your</em> test. Keep those two kinds of evidence separate.</p>
      <div class="ws-r-study-grid">
      <article><span class="ws-r-letter">01</span><h3>Find science</h3><p>Search for the meaning of important terms, not a finished answer. Ask your teacher for trustworthy books, articles and educational sites.</p></article>
      <article><span class="ws-r-letter">02</span><h3>Investigate sources</h3><p>Look for an author or organization, publication date, relevant evidence and purpose. Compare trustworthy sources.</p></article>
      <article><span class="ws-r-letter">03</span><h3>Write in your words</h3><p>Record a source, close it, explain what you learned, and compare your notes against the original for accuracy.</p></article></div>
      <div class="ws-r-info-strip"><strong>Primary evidence</strong> Your own dated measurements, notes or model observations. <strong>Background sources</strong> Books and educational references that help explain science. <strong>Claims to check carefully</strong> Personal opinions, advertisements and unsupported statements.</div>
      <div class="ws-r-project-focus"><div class="ws-r-project-art">${ctx.art?ctx.art(p):""}</div><div><div class="ws-r-section-label">On your research desk</div><h3>${e(g.title)}</h3><p>${e(g.question)}</p><p>Start with these research leads. They are search ideas, not findings or verified sources.</p><div class="ws-r-chips">${g.keywords.map(c=>`<span>${e(c)}</span>`).join("")}</div><ul>${g.researchLeads.map(l=>`<li>${e(l)}</li>`).join("")}</ul>
      <button class="ws-r-primary" type="button" data-act="planner">Open my paper planner</button></div></div></div>
      ${exercise("detective","Source Detective")}`;
    }
    function planner(){
      const mode=active().mode, model=mode==="model";
      const defs=[
        ["question","Introduction and question","What do you want to find out, and why did you choose this topic?",g.question],
        ["background","Background research","Explain the relevant science and unfamiliar terms. Which source supports each idea?",g.investigating],
        ["hypothesis",model?"Research questions":"Hypothesis",""+(model?"Which questions will help you explain the model and the science behind it?":"Write your own prediction and explain why you expect it. You may start with ‘If … then … because …’."),model?g.researchLeads.join(" "):`Reference only: Change — ${g.independent}. Measure — ${g.dependent}.`],
        ["method",model?"Model and labeled diagrams":"Experiment method",model?"Explain what you actually built. What are the important parts? Which labeled diagram will show them?":"Describe what you actually did. What did you change, measure, and hold the same? Include how you repeated the test.",model?`Project materials: ${(p.materials||[]).slice(0,5).join("; ")}`:`Controls: ${g.controlled.join("; ")}. ${g.repeat||""}`],
        ["results",model?"Key facts and model explanation":"Results and observations",model?"Which researched facts help explain how your model works? What did you observe while building? No invented data.":"Record only your own results and observations. What pattern do your real measurements show?",model?"Use researched facts, a labeled diagram and an explanation. Do not invent experiment results.":g.questions.slice(0,2).join(" ")],
        ["conclusion","Conclusion and reflection","What did you learn? How does evidence answer your question? What limitation or improvement would you describe?",g.questions.slice(2).join(" ")],
        ["sources","Source plan","Which sources support your ideas? Mark direct quotations and distinguish them from your own words.","Use Source Organizer to record actual books, articles or webpages. Do not invent information."]
      ];
      return `<div class="ws-r-paper"><div class="ws-r-section-label">Your own work</div><h2>Paper Planner · Grade ${state.grade}</h2><p>Required paper: <strong>${lengthFor(state.grade)} pages</strong>. Turn it in February 26, 2027. This is a planning notebook, not a finished research paper or a submission.</p>
      <fieldset class="ws-r-mode"><legend>What kind of project did your teacher approve?</legend><label><input type="radio" name="ws-r-mode" value="experiment" ${!model?"checked":""}> Experiment</label><label><input type="radio" name="ws-r-mode" value="model" ${model?"checked":""}> Research & model</label></fieldset>
      <details class="ws-r-tip"><summary>Writing tips for my grade</summary><strong>Optional writing tip:</strong> ${state.grade==="6"?"Make a short, clear outline that covers the whole investigation. Group closely related ideas as you draft your two-page paper.":"Use your three pages to add more scientific explanation, detail about the method, and discussion of evidence."} Your teacher's instructions take priority. No required paragraph count is set here.</details>
      <details class="ws-r-reference"><summary>See the approved project procedure and safety notes</summary><ol>${g.procedure.map(step=>`<li>${e(step)}</li>`).join("")}</ol><h3>Safety</h3><ul>${(p.safety||[]).map(step=>`<li>${e(step)}</li>`).join("")}</ul></details>
      <div class="ws-r-notebook">${defs.map(([id,title,prompt,ref],i)=>`<details class="ws-r-note" ${i===0?'open':''}><summary class="ws-r-note-head"><span class="ws-r-note-num">${i+1}</span><strong>${e(title)}</strong>${active().notes[id]?'<span class="ws-r-note-status">Notes saved</span>':''}</summary><label class="ws-r-sr" for="ws-r-note-${id}">${e(title)}</label><p>${e(prompt)}</p>${ref?`<details><summary>See project reference</summary><p>${e(ref)}</p></details>`:""}<textarea id="ws-r-note-${id}" data-note="${id}" maxlength="4000" rows="4" placeholder="Type your own ideas or notes here…">${e(active().notes[id])}</textarea>
      ${id==="results"&&!model?topicLink("Open my Data & Graph Studio","data"):""}${id==="sources"?button("Open Source Organizer","sources","ws-r-jump"):""}</details>`).join("")}</div>
      <div class="ws-r-actions">${button("Review my work","proof","ws-r-primary")}${button("Print or save planner PDF","print","ws-r-secondary")}</div></div>`;
    }
    function refText(s){
      const parts=[s.author||"[Author or organization not recorded]",s.title||"[Title not recorded]",s.date||"[Date not recorded]",s.location||"[Publication or link not recorded]"];
      if(s.page)parts.push("Page(s): "+s.page);
      return parts.join(". ")+".";
    }
    function sourceEntry(s,i){
      let fields=[["title","Title of source"],["author","Author / organization"],["date","Publication or update date (if known)"],["location","Web address or publication details"],["page","Page number (if relevant)"],["use","Useful information from this source"],["reliable","Why do I think it is reliable?"],["connection","Which paper idea does it support?"],["notes","My own notes or brief credited quotation"]];
      return `<article class="ws-r-source"><div class="ws-r-note-head"><span class="ws-r-note-num">${i+1}</span><h3>Source ${i+1}</h3><button class="ws-r-remove" type="button" data-remove-source="${i}">Remove</button></div>
      <div class="ws-r-source-fields"><label for="ws-r-s${i}-type">Source type<select id="ws-r-s${i}-type" data-source="${i}" data-field="type">${TYPES.map(type=>`<option ${s.type===type?"selected":""}>${type}</option>`).join("")}</select></label>${fields.map(([k,label])=>`<label for="ws-r-s${i}-${k}" class="${["use","reliable","notes","connection"].includes(k)?"ws-r-wide":""}">${label}${["use","reliable","notes","connection"].includes(k)?`<textarea id="ws-r-s${i}-${k}" data-source="${i}" data-field="${k}" rows="3" maxlength="${k==="notes"?4000:1200}">${e(s[k])}</textarea>`:`<input id="ws-r-s${i}-${k}" data-source="${i}" data-field="${k}" maxlength="1200" type="text" value="${e(s[k])}">`}</label>`).join("")}
      <label for="ws-r-s${i}-kind" class="ws-r-wide">How did I record this note?<select id="ws-r-s${i}-kind" data-source="${i}" data-field="kind">${KINDS.map(k=>`<option ${s.kind===k?"selected":""}>${k}</option>`).join("")}</select></label></div>
      <div class="ws-r-citation-preview"><strong>Working reference</strong><p data-reference="${i}">${e(refText(s))}</p><small>Review any missing details. This is a simple organizer, not verified citation formatting or a credibility rating.</small></div></article>`;
    }
    function sources(){
      let list=active().actualSources;
      return `<div class="ws-r-paper"><div class="ws-r-section-label">Your actual references</div><h2>Source Organizer</h2><p>Keep a record of the books, articles and webpages you really read. Find the author and title, link or publication details, and relevant page number when possible. Record what makes the evidence useful and which idea it supports.</p>
      <div class="ws-r-tip"><strong>Remember:</strong> Quotation marks show exact words. Paraphrases still require credit. Missing information is not a reason to invent it. Follow your teacher's instructions if a citation style is assigned.</div>
      ${list.length?list.map(sourceEntry).join(""):'<div class="ws-r-empty"><h3>Your source shelf is empty.</h3><p>Begin with a source you have already read. The practice exercises below do not count as real sources.</p></div>'}
      <div class="ws-r-actions">${button("Add a real source","add-source","ws-r-primary")}${button("Print or save source organizer","print","ws-r-secondary")}</div></div>${exercise("citation","Citation Workshop")}`;
    }
    function practice(){
      let sample=SAMPLES[state.grade==="6"?"6":"7"];
      return `<div class="ws-r-paper"><div class="ws-r-section-label">Read, think, try</div><h2>Practice Workshop</h2><p>Learn the difference between quoting, copying and paraphrasing. Read these short original practice passages and try the challenges.</p></div>
      ${exercise("paraphrase","Paraphrasing Practice")}
      <div class="ws-r-paper ws-r-free-practice"><h3>Write a practice note</h3><blockquote>When an object changes speed or direction, a net force acts on it.</blockquote><p>Read this fictional classroom source, then write the meaning in your own words and note that the original idea should be credited. This is self-reflection only — the website will not claim to detect AI or plagiarism.</p><label for="ws-r-practice-draft">My practice response</label><textarea rows="4" maxlength="4000" id="ws-r-practice-draft" data-practice placeholder="Try your own explanation…">${e(active().practiceDraft)}</textarea><div class="ws-r-checks">${[["meaning","I kept the original scientific meaning."],["structure","I used my own sentence structure."],["credit","I know to credit the original source."],["review","I reread my own response and compared it to the original."]].map(([id,label])=>`<label><input type="checkbox" data-reflection="${id}" ${active().reflections[id]?"checked":""}> <span>${label}</span></label>`).join("")}</div></div>
      <div class="ws-r-paper"><div class="ws-r-section-label">Grade ${state.grade} • instructional example</div><h2>See how a science paper is organized</h2><p><strong>Fictional mini-example, not a full paper.</strong> All example measurements are invented for practice, not evidence for your project. Do not copy this as your own work.</p>
      <div class="ws-r-samples">${sample.map(([h,ex,tip])=>`<article><h3>${e(h)}</h3><blockquote>${e(ex)}</blockquote><p><strong>Notice:</strong> ${e(tip)}</p></article>`).join("")}</div></div>`;
    }
    function proof(){
      const done=CHECKS.filter(([id])=>active().checks[id]).length;
      return `<div class="ws-r-paper"><div class="ws-r-section-label">Make it clear</div><h2>Proofreading Station</h2><p>A careful scientist explains evidence honestly. Review your own paper using the checklist. Checking boxes is a personal reminder, not an official grade or submission.</p>
      <div class="ws-r-progress"><strong data-check-total>${done} of ${CHECKS.length} reminders reviewed</strong><progress value="${done}" max="${CHECKS.length}" aria-label="Reviewed reminders"></progress></div>
      <div class="ws-r-checks">${CHECKS.map(([id,label])=>`<label><input type="checkbox" data-check="${id}" ${active().checks[id]?"checked":""}> <span>${e(label)}${id==="length"?` (Grade ${state.grade}: ${lengthFor(state.grade)} pages)`:""}</span></label>`).join("")}</div>
      <div class="ws-r-actions">${button("Print or save planning PDF","print","ws-r-primary")}${button("Download a backup","backup","ws-r-secondary")}${button("Restore a backup","restore","ws-r-secondary")}<input type="file" accept=".json,application/json" id="ws-r-restore" hidden></div>
      <p class="ws-r-private">Work is saved to this browser when possible, not sent to your teacher. Export a backup to move it to another device.</p></div>${exercise("proofreading","Proofreading practice")}`;
    }
    function paint(){
      root.innerHTML=`<section class="ws-research"><div class="ws-r-header">
      <div class="ws-r-header-text"><span class="ws-r-kicker">My research notebook</span><h2>My research paper</h2><p>Choose your grade, then start with your paper plan.</p>
      <div class="ws-r-grade-row"><label for="ws-r-grade">My grade</label><select id="ws-r-grade">${GRADE.map(x=>`<option value="${x}" ${state.grade===x?"selected":""}>Grade ${x}</option>`).join("")}</select><span class="ws-r-page-badge">${lengthFor(state.grade)}-page paper</span></div></div><div class="ws-r-art">${art}</div></div>
      <nav class="ws-r-tabs" aria-label="Research tools">${nav.map(([id,title,sub])=>`<button type="button" data-act="${id}" ${state.view===id?'aria-current="page"':''}><strong>${title}</strong>${sub?'<small>'+sub+'</small>':''}</button>`).join("")}</nav>
      <div class="ws-r-active-view" tabindex="-1">${{academy,planner,sources,practice,proof}[state.view]()}</div>
      <footer class="ws-r-footer"><a href="handouts/science-project-guide-grades-6-8.pdf?v=2">Official Science Project Guide (PDF)</a><a href="handouts/roadmap-to-the-science-fair-grades-6-8.pdf?v=2">Science Fair Roadmap (PDF)</a><a href="${url}">Return to approved project</a>${topicLink("Data & Graph Studio","data")}</footer></section>`;
      // Native fields and delegated controls remain usable with keyboard or touch.
      root.querySelector("#ws-r-grade").addEventListener("change",ev=>{state.grade=oneOf(ev.target.value,GRADE,"6");save();paint();root.querySelector("#ws-r-grade")?.focus();});
      root.querySelectorAll("[data-note]").forEach(el=>el.addEventListener("input",()=>{active().notes[el.dataset.note]=plain(el.value);save();}));
      root.querySelectorAll("[name=ws-r-mode]").forEach(el=>el.addEventListener("change",()=>{active().mode=oneOf(el.value,["experiment","model"],"experiment");save();paint();root.querySelector(`[name=ws-r-mode][value=${active().mode}]`)?.focus();}));
      root.querySelectorAll("[data-source]").forEach(el=>{
        const change=()=>{let s=active().actualSources[Number(el.dataset.source)];if(!s)return;let field=el.dataset.field;s[field]=plain(el.value,field==="notes"?4000:1200);save();const preview=root.querySelector(`[data-reference="${el.dataset.source}"]`);if(preview)preview.textContent=refText(s);};
        el.addEventListener(el.tagName==="SELECT"?"change":"input",change);
      });
      root.querySelector("[data-practice]")?.addEventListener("input",ev=>{active().practiceDraft=plain(ev.target.value);save();});
      root.querySelectorAll("[data-check],[data-reflection]").forEach(el=>el.addEventListener("change",()=>{
        const check=el.dataset.check;if(check){active().checks[check]=el.checked;let n=CHECKS.filter(([k])=>active().checks[k]).length;root.querySelector("[data-check-total]").textContent=`${n} of ${CHECKS.length} reminders reviewed`;root.querySelector(".ws-r-progress progress").value=n;}
        else active().reflections[el.dataset.reflection]=el.checked;
        save();
      }));
      root.querySelectorAll("[data-exercise]").forEach(el=>el.addEventListener("click",()=>{
        let key=el.dataset.exercise,index=Number(el.dataset.index),answer=Number(el.dataset.answer),q=QUESTIONS[key][index];
        active().answers[key][index]=answer;save();let card=el.closest(".ws-r-quiz-card");
        card.querySelectorAll("[data-answer]").forEach(b=>{b.setAttribute("aria-pressed",String(b===el));b.classList.toggle("ws-r-right",b===el&&answer===q.right);b.classList.toggle("ws-r-retry",b===el&&answer!==q.right);});
        card.querySelector(".ws-r-feedback").textContent=(answer===q.right?"Good thinking! ":"Try another look. ")+q.why;
      }));
      root.querySelectorAll("[data-remove-source]").forEach(el=>el.addEventListener("click",()=>{
        const i=Number(el.dataset.removeSource);if(!window.confirm("Remove this source from your own organizer?"))return;
        active().actualSources.splice(i,1);save();paint();root.querySelector('[data-act="add-source"]')?.focus();
      }));
      root.querySelectorAll("[data-act]").forEach(el=>el.addEventListener("click",()=>{
        const action=el.dataset.act;
        if(VIEWS.includes(action)){switchTo(action);return;}
        if(action==="data")ctx.go("data",p.id);
        if(action==="add-source"){
          const list=active().actualSources;if(list.length>=40){ctx.notify("The organizer holds up to 40 records.");return;}
          list.push({...Object.fromEntries(SOURCE_FIELDS.map(k=>[k,""])),type:"Webpage",kind:"My own words"});save();paint();root.querySelector(`#ws-r-s${list.length-1}-title`)?.focus();
        }
        if(action==="print")printPlan();
        if(action==="backup"){
          ctx.download(`research-plan-${p.id}.json`,JSON.stringify({format:"science-fair-research-v1",project:p.id,state:validate(state)},null,2),"application/json");
        }
        if(action==="restore")root.querySelector("#ws-r-restore")?.click();
      }));
      root.querySelector("#ws-r-restore")?.addEventListener("change",async ev=>{
        const file=ev.target.files?.[0];if(!file)return;
        try{
          if(file.size>1500000)throw new Error("This backup is too large.");
          let value=JSON.parse(await file.text());
          if(value?.format!=="science-fair-research-v1"||value.project!==p.id||!value.state||typeof value.state!=="object"||!value.state.byGrade||!GRADE.includes(value.state.grade))throw new Error("Choose a valid backup for this exact project.");
          let clean=validate(value.state);
          let n=GRADE.reduce((count,grade)=>count+clean.byGrade[grade].actualSources.length,0);
          if(!window.confirm(`Restore the Research & Writing backup for ${p.title}? It contains ${n} source record(s) across grades. This replaces this project's planner and source notes on this device.`))return;
          Object.assign(state,clean);save();paint();ctx.notify("Research planner backup restored.");
        }catch(err){ctx.notify("Could not restore: "+err.message);}
        finally{ev.target.value="";}
      });
    }
    function printPlan(){
      let d=active(), model=d.mode==="model";
      const labels={question:"Introduction and question",background:"Background research",hypothesis:model?"Research questions":"Hypothesis",method:model?"Model and labeled diagrams":"Method",results:model?"Key facts and model explanation":"Results and observations",conclusion:"Conclusion and reflection",sources:"Source plan"};
      const existing=document.getElementById("ws-research-print");existing?.remove();
      const printable=document.createElement("article");printable.id="ws-research-print";
      printable.innerHTML=`<h1>Science Fair Research Planner</h1><h2>${e(p.title)} · Grade ${e(state.grade)}</h2><p>Planning worksheet and self-review • Not a finished paper or submission</p><p>Required paper length: ${lengthFor(state.grade)} pages • Paper due February 26, 2027</p><p><strong>Approved project reference:</strong> ${e(p.question)}</p><h2>My planning notes</h2>${NOTES.map(k=>`<section><h3>${labels[k]}</h3><p>${d.notes[k]?e(d.notes[k]).replace(/\n/g,"<br>"):"<span>Not yet recorded.</span>"}</p></section>`).join("")}<h2>My source organizer</h2>${d.actualSources.length?d.actualSources.map(s=>`<section><h3>${e(s.title||"Untitled source")}</h3><p>${e(refText(s))}</p>${[["Useful information",s.use],["Reliability",s.reliable],["Idea supported",s.connection],["Notes · "+s.kind,s.notes]].map(([label,val])=>`<p><strong>${e(label)}:</strong> ${e(val||"Not yet recorded.")}</p>`).join("")}</section>`).join(""):"<p>No actual sources recorded yet.</p>"}<h2>My proofreading reminders</h2><ul>${CHECKS.map(([id,label])=>`<li>${d.checks[id]?"☑":"☐"} ${e(label)}</li>`).join("")}</ul><p>Self-review only. Follow the official Science Project Guide and your teacher's directions.</p>`;
      document.body.appendChild(printable);document.body.classList.add("ws-research-printing");
      const cleanup=()=>{document.body.classList.remove("ws-research-printing");printable.remove();};
      window.addEventListener("afterprint",cleanup,{once:true});
      window.print();
      // afterprint fires in supported browsers when the dialog closes.
    }
    paint();
  }
  Workshop.tools.research={render,validate,guide,lengthFor,refTextForTests:s=>[s.author||"[Author or organization not recorded]",s.title||"[Title not recorded]",s.date||"[Date not recorded]",s.location||"[Publication or link not recorded]"].join(". ")};
})();

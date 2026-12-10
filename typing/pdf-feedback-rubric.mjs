export const lessons=[
 ['sea-otter-formatting','Sea Otter Fact Sheet','The Amazing Sea Otter'],
 ['cheeto-care-chart','Cheeto’s Care Chart','Cheeto’s Care Chart'],
 ['dauphin-island','Lost on Dauphin Island','Lost on Dauphin Island'],
 ['write-the-principal','Write the Principal','Dear Principal'],
 ['science-fair-program','Lighthouse Science Fair Program','Lighthouse Science Fair'],
 ['breaking-news','Breaking News!','Bookmark Challenge'],
 ['mobile-museum-mystery','Mystery at the Mobile Museum','Mystery at the Mobile Museum'],
 ['seventh-grade-survival-guide','Seventh-Grade Survival Guide','Seventh-Grade Survival Guide'],
];
export const norm=s=>String(s??'').normalize('NFKC').replace(/[‘’]/g,"'").replace(/[–—]/g,'-').replace(/\s+/g,' ').trim();
const low=s=>norm(s).toLowerCase();
const wordCount=s=>norm(s).split(/\s+/).filter(w=>/\p{L}/u.test(w)).length;
const sentenceCount=s=>(norm(s).match(/[.!?](?=\s|$)/g)||[]).length;
const letterName=/^\p{L}[\p{L}.'’\-]*(?:\s+\p{L}[\p{L}.'’\-]*)+$/u;
const equal=(a,b)=>low(a)===low(b);
const around=(a,b,within=1)=>Math.abs(a-b)<=within;
const matching=(str,re)=>re.test(str||'');
function sampleFont(r,re){
 if(!r)return false;
 const fonts=r.items.filter(i=>/\p{L}/u.test(i.text)).map(i=>i.font).filter(f=>f&&!/^(sans-serif|serif|monospace|unknown)$/i.test(f));
 return !fonts.length?null:fonts.every(f=>re.test(f));
}
function combine(...v){return v.includes(false)?false:v.includes(null)?null:true;}
const bold=r=>sampleFont(r,/bold|black|demi|heavy/i);
const italic=r=>sampleFont(r,/italic|oblique/i);
const centered=r=>!!r&&around((r.x+r.right)/2,(r.bounds[0]+r.bounds[2])/2,14);
const sized=(r,pt)=>!!r&&around(r.size,pt,.9);
const textInk=r=>r?.colors?.length===1?r.colors[0]:null;
const rgb=ink=>typeof ink==='string'&&/^#[\da-f]{6}$/i.test(ink)?ink.slice(1).match(/../g).map(h=>parseInt(h,16)):null;
const dark=ink=>{let c=rgb(ink);return c?(.2126*c[0]+.7152*c[1]+.0722*c[2])<125:null;};
const blue=ink=>{let c=rgb(ink);return c?c[2]>c[0]+12&&c[2]>c[1]+6&&dark(ink):null;};
const cleanPDF=(rows)=>rows.every(r=>r.x>=r.bounds[0]-1&&r.right<=r.bounds[2]+1&&r.y>=r.bounds[1]-1&&r.y<=r.bounds[3]+1);
const hasPrefix=(r,s)=>low(r?.text).startsWith(low(s));
const checkNames=r=>!!r&&letterName.test(norm(r.text.replace(/^(?:created by|edited by|by)\s*:?\s*/i,'')));
export function grade(id,doc){
 const lesson=lessons.find(l=>l[0]===id);
 if(!lesson)throw Error('Choose the matching Google Docs assignment.');
 const {rows,links=[],images=[],numPages}=doc;
 if(!rows?.length)throw Error('No selectable text was found. Download a PDF directly from Google Docs; don’t use a screenshot or scan.');
 const plain=rows.map(r=>r.text).join('\n'), full=low(plain);
 const placeholders=/\[[^\]\n]{1,300}\]/.test(plain);
 const find=s=>rows.find(r=>equal(r.text,s));
 const starts=s=>rows.find(r=>hasPrefix(r,s));
 const has=s=>full.includes(low(s));
 const after=(r)=>rows.indexOf(r)<0?null:rows[rows.indexOf(r)+1];
 const between=(a,b)=>a?rows.slice(rows.indexOf(a)+1,b?rows.indexOf(b):rows.length):[];
 const clean=cleanPDF(rows);
 const first=rows[0], title=find(lesson[2]);
 if(!has(lesson[2]) && !(id==='breaking-news'&&has('book swap next week')))throw Error('This doesn’t look like the selected assignment. Check the assignment and choose its PDF.');
 const statuses=[];
 const add=(label,value,hint)=>statuses.push({label,status:value===true?'pass':value===false?'fix':'review',hint});
 const review=(label,note)=>add(label,null,note);
 const confirm=(label,present,fix,note)=>present?review(label,note):add(label,false,fix);
 const byline=(prefix)=>starts(prefix);
 const isTitle=(r)=>!!r&&r.size>=21&&rows.some(b=>b.page===r.page&&b.y<r.y&&b.size<=r.size-3);
 const hierarchy=(names,min=13)=>names.every(n=>{let r=find(n);return r&&r.size>=min;});
 const footers=()=>numPages===2&&[1,2].every(p=>rows.some(r=>r.page===p&&equal(r.text,String(p))&&r.y-r.bounds[1]<=85));
 const countPages=n=>numPages===n&&clean;
 const bodyOf=(start,end)=>between(start,end).map(r=>r.text).join(' ');
 const cells=(r)=>r?.groups??[];
 const dataGrid=(start,end,labels,total,columns)=>{
   let span=between(start,end);
   const header=span.find(r=>labels.every((x,i)=>equal(cells(r)[i]?.text,x))&&cells(r).length===columns);
   if(!header)return false;
   const cols=cells(header).map(c=>c.x);
   let matches=span.filter(r=>r.page===header.page&&r.y<=header.y&&cells(r).length===columns&&cells(r).every((c,i)=>around(c.x,cols[i],16)));
   return matches.length>=total;
 };
 switch(id){
 case 'sea-otter-formatting': {
  const by=byline('Created by:'), facts=find('Fun Facts'), clam=find('How a Sea Otter Eats a Clam'), home=find('Where Sea Otters Live');
  const body=starts('Sea otters are some of'), next=after(body);
  const marker=r=>/^[•●◦▪‣–]\s*/.test(r.text);
  const factRows=between(facts,clam), clamRows=between(clam,home);
  review('1. Set up and name your Doc','Check the live Google Doc title against the directions. The PDF name can be changed separately.');
  add('2. Format the title',combine(first===title,centered(title),sized(title,26),bold(title),dark(textInk(title))),'Use 26 pt, bold, centered type in a dark color.');
  confirm('3. Add your name and a divider',combine(checkNames(by),centered(by),italic(by))!==false,'Center and italicize the Created by line, and fill in your first and last name.','The byline looks plausible. Check its italics and the horizontal line beneath it in Docs.');
  const bodyRows=body?rows.filter(r=>r.page===body.page&&r.y<=body.y&&r.y>(facts?.y??0)):[]; 
  confirm('4. Set body font and spacing',bodyRows.length>0&&bodyRows.every(r=>sized(r,12)),'Set the body text to 12 pt.','Check Verdana and the 1.5 line-spacing setting in the original Doc.');
  review('5. Add the four text effects','Check the exact spans: playful is bold, the scientific name is italic, kelp forests is underlined, and the final sentence is highlighted yellow.');
  add('6. Format the three headings',combine(hierarchy(['Fun Facts','How a Sea Otter Eats a Clam','Where Sea Otters Live']),textInk(title)&&[facts,clam,home].every(r=>textInk(r))? [facts,clam,home].every(r=>textInk(r)===textInk(title)):null),'Make all three section headings stand out and match the title color. Check that they’re Heading 2 in Docs.');
  confirm('7. Bullet the original five facts',factRows.length>=5,'Keep all five original facts under Fun Facts.','Check that the five original facts use bullets. Some PDF exports draw them as shapes.');
  add('8. Move the raft fact',!has('MOVE ME:')&&factRows.some(r=>low(r.text).includes('called a raft'))&&factRows.filter(r=>low(r.text).includes('called a raft')).length===1&&(full.match(/called a raft/g)||[]).length===1,'Move the raft fact into Fun Facts once, and remove the MOVE ME: label.');
  add('9. Number the six clam steps',clamRows.filter((r)=>/^\d+[.)]\s/.test(r.text)).map(r=>parseInt(r.text,10)).join(',')==='1,2,3,4,5,6'?true:clamRows.length>=6?null:false,'Check for numbered steps 1–6. Some exports don’t extract the markers as text.');
  confirm('10. Add and center the sea otter picture',images.length>0,'Insert a sea otter photo after the first paragraph.','Make sure it is a sea otter, centered and about half the writing width.');
  break;
 }
 case 'cheeto-care-chart':{
  const care=find('Care Chart'), weekly=find('Weekly Checklist'), by=byline('Created by:');
  const grid=between(care,weekly), labels=['Care item','When to check','What to do'];
  const rowSet=[['Water dish','Each school day','empty'],['Hiding spot','Once a week','hide is in place'],['Tank glass','Once a week','smudged'],['Class notes','At the end of the week','one thing you noticed']];
  const hit=(i)=>grid.find(r=>hasPrefix(r,rowSet[i][0])&&low(r.text).includes(low(rowSet[i][1])));
  const complete=(i)=>{let r=hit(i);return !!r&&grid.slice(grid.indexOf(r),grid.indexOf(r)+minSpan(i)).map(x=>x.text).join(' ').toLowerCase().includes(rowSet[i][2]);};
  const minSpan=(i)=>i===3?3:Math.min(3,(hit(i+1)?grid.indexOf(hit(i+1))-grid.indexOf(hit(i)):3));
  const order=(a,b)=>!!hit(a)&&!!hit(b)&&grid.indexOf(hit(a))<grid.indexOf(hit(b));
  review('1. Set up and name your Doc','Check the original Google Doc’s title.');
  add('2. Format the title',combine(first===title,sized(title,24),bold(title),centered(title)),'Use 24 pt, bold, centered type.');
  add('3. Add your name',combine(checkNames(by),centered(by),italic(by)),'Fill in your name and italicize and center the entire byline.');
  add('4. Style the two headings',hierarchy(['Care Chart','Weekly Checklist']),'Make Care Chart and Weekly Checklist stand out. Use Heading 2 in Docs.');
  confirm('5. Create the care table',dataGrid(care,weekly,labels,5,3)||rowSet.every((_,i)=>!!hit(i)),'Check for the 3-column, 5-row care table and all four notes.','Verify the actual 3×5 table in Docs; wrapped cells can look like ordinary PDF text.');
  const head=grid.find(r=>labels.every(s=>low(r.text).includes(low(s))));
  add('6. Label the header row',head?bold(head):false,'Put Care item, When to check, and What to do in the top row, in bold.');
  add('7. Fill the first two rows',complete(0)&&complete(1)&&order(0,1),'Put Water dish first and Hiding spot second. Include when and what to do.');
  add('8. Fill the last two rows',complete(2)&&complete(3)&&order(1,2)&&order(2,3),'Put Tank glass third and Class notes fourth. Include when and what to do.');
  add('9. Remove the practice notes',!has('Practice notes')&&!rows.some(r=>r.text.includes('|'))&&!!weekly&&has('Look at the water dish from outside the tank'),'Delete the original note lines without deleting the care table or weekly checklist.');
  confirm('10. Create the interactive checklist',!!weekly&&['Look at the water dish from outside the tank','Check that the hiding spot is in place','Write one observation in the class notes'].every(has),'Keep the three weekly tasks under Weekly Checklist.','Click a box in Docs to confirm it’s interactive, then leave all three unchecked.');
  break;
 }
 case 'dauphin-island':{
  const by=byline('By '), opening=starts('Maya stopped'), ending=rows.findIndex(r=>low(r.text).includes('spotted one more clue.'));
  review('1. Set up and name your Doc','Check the name of the original Google Doc.');
  add('2. Format the headline',combine(centered(title),sized(title,24),bold(title)),'Use a 24 pt, bold, centered headline.');
  add('3. Write and format your byline',combine(checkNames(by),centered(by),italic(by)),'Use your first and last name; keep the byline centered and italic.');
  review('4. Confirm Pages mode','Check File → Page setup in the Google Doc. PDF pages alone don’t prove the original setting.');
  confirm('5. Insert the boardwalk photo',images.length>0,'Insert the boardwalk picture beside the opening paragraph.','Check that the image is the supplied boardwalk photograph and is beside the opening paragraph.');
  review('6. Resize the photo','Check that the image is about a third of the writing width and still has its original proportions.');
  review('7. Wrap text around the photo','Check that it sits at the right and that text flows beside and below it.');
  const second=starts('At the bottom of the sign');
  confirm('8. Write an italic caption',!has('[TYPE YOUR PHOTO CAPTION HERE]')&&between(opening,second).length>0,'Replace the caption placeholder with a sentence before the second paragraph.','Confirm that a separate italic caption describes the picture.');
  const endingText=ending>=0?rows.slice(ending+1).map(r=>r.text).join(' '):'';
  confirm('9. Write the three- or four-sentence ending',!has('[TYPE YOUR STORY ENDING HERE]')&&wordCount(endingText)>=8,'Replace the ending placeholder with three or four complete sentences.','Read the ending: Maya should spot a clue and make it back to her family. If the ending starts on the same line as the starter, check it directly in Docs.');
  add('10. Review the layout',!placeholders&&clean&&has('Maya stopped'),'Remove the placeholders and inspect the finished story for layout and readability.');
  break;
 }
 case 'write-the-principal':{
  const dear=find('Dear Principal:'), sign=find('Sincerely,'), date=rows.find(r=>/^(January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, \d{4}$/i.test(r.text));
  const thanks=find('Thank you for considering my idea.');
  const sigName=after(sign), principal=find('Principal'), school=find('Lighthouse Baptist Academy');
  review('1. Set up and name your Doc','Check the Google Doc’s title against the assignment.');
  confirm('2. Use 0.75-inch margins',!!date&&around(date.x-date.bounds[0],54,8),'Check Pages mode and 0.75-inch margins. The first line should start about 54 points from the left edge.','The left edge looks plausible. Verify Page setup → all four margins are 0.75 in Docs.');
  const perLine=rows.filter(r=>r.size>5).map(r=>combine(sized(r,11),sampleFont(r,/arial|liberationsans|arimo/i)));
  add('3. Format the letter',combine(...perLine,rows.every(r=>around(r.x,first.x,7))),'Use Arial 11 and left alignment. Check Single line spacing in Docs.');
  add('4. Write the date',!!date&&date===first,'Put the date first, with the month spelled out and the year included.');
  add('5. Fix the greeting',!!dear&&!!principal&&after(principal)===school&&rows.indexOf(school)<rows.indexOf(dear),'Keep the two recipient lines together and write Dear Principal: with a colon.');
  const proposal=bodyOf(dear,thanks);
  confirm('6. Write the proposal',!!dear&&!!thanks&&!/\[/.test(proposal)&&wordCount(proposal)>=12,'Replace the placeholder with four sentences making your request.','Read for four complete sentences: the request, two specifics, and the benefit to students.');
  add('7. Sign the letter',!!sign&&!!sigName&&letterName.test(sigName.text),'Write Sincerely, then put your first and last name on the next line.');
  add('8. Correct the spelling',!!thanks&&!has('considerng'),'Fix the typo in “Thank you for considering my idea.”');
  add('9. Review the layout',countPages(1)&&!placeholders&&!!school&&!!sigName,'Use one page, remove all placeholders, and check the blank line between each part.');
  add('10. Export a one-page PDF',countPages(1),'Export and open the PDF. Follow the existing turn-in directions.');
  break;
 }
 case 'science-fair-program':{
  const schedule=find('Evening Schedule'), cover=['Lighthouse Science Fair','Lighthouse Baptist Academy','Thursday, March 18, 2027','5:30 p.m. to 6:45 p.m. in the school gym','Practice event'].map(find);
  const times=['5:30 p.m.','5:45 p.m.','6:30 p.m.','6:45 p.m.'];
  const events=['Doors open','Families view student projects','Awards and recognition','Closing remarks'];
  const eventRows=times.map((t,i)=>rows.find(r=>r.page===2&&hasPrefix(r,t)&&low(r.text).includes(low(events[i]))));
  review('1. Set up and name your Doc','Check the name at the top of the Google Doc.');
  review('2. Confirm Pages mode','Check File → Page setup → Pages in the original Doc.');
  add('3. Center the five cover lines',cover.every(r=>r?.page===1&&centered(r)),'All five cover lines should be centered on page 1.');
  add('4. Style the cover title',combine(sized(title,28),bold(title)),'Use 28 pt bold for Lighthouse Science Fair.');
  add('5. Start the schedule on page two',schedule?.page===2&&rows.find(r=>r.page===2)===schedule,'Evening Schedule should be the first line on page 2.');
  add('6. Style the schedule heading',combine(sized(schedule,18),bold(schedule),!!schedule&&!!eventRows[0]&&around(schedule.x,eventRows[0].x,8)),'Use 18 pt bold, aligned with the schedule text at left.');
  const intro=bodyOf(schedule,eventRows[0]);
  const ordered=eventRows.every((r,i)=>!!r&&(!i||rows.indexOf(eventRows[i-1])<rows.indexOf(r)));
  confirm('7. Add a welcome and format the four times',ordered&&!has('[Type one welcome sentence for families here]')&&wordCount(intro)>=4,'Add the welcome sentence, then keep all four events and times in order.','Check that the welcome is in your own words and each of the four times is bold.');
  confirm('8. Put page numbers in the footer',footers(),'Add 1 and 2 near the bottom of the cover and schedule.','Both footer numbers are visible. Check that they were inserted as automatic page numbers.');
  add('9. Review the two-page program',countPages(2)&&schedule?.page===2&&!placeholders,'Check the numbered cover and schedule in Print Preview.');
  add('10. Export a two-page PDF',countPages(2),'Export both pages and follow the existing turn-in directions.');
  break;
 }
 case 'breaking-news':{
  const headlines=['Bookmark Challenge','Book Swap Next Week','Read of the Week'].map(find);
  const current=(full.match(/lighthouse baptist academy/g)||[]).length;
  const rooms=(full.match(/in the library/g)||[]).length;
  const pencil=starts('Bring a pencil'), by=byline('Edited by');
  const colorOf=textInk(headlines[0]);
  const appearance=headlines.every(r=>r&&sized(r,18));
  review('1. Open and rename the messy draft','Check the name and native Google Docs format in Drive.');
  add('2. Replace the old school name',!has('Harborview')&&current>=3,'Replace all three uses of the old school name with Lighthouse Baptist Academy.');
  add('3. Fill in the room',!has('ROOM TBD')&&rooms>=2,'Replace both ROOM TBD placeholders with the library.');
  confirm('4. Clear the distracting formatting',!!pencil&&has('extra supplies will be available'),'Keep the entire Bring a pencil paragraph.','Compare the paragraph with the surrounding body text, including color, highlight, and font.');
  add('5. Style the first headline',combine(sized(headlines[0],18),bold(headlines[0]),sampleFont(headlines[0],/arial|liberationsans|arimo/i),blue(colorOf)),'Use Arial, 18 pt, bold, dark blue on Bookmark Challenge.');
  add('6. Match the styles of all three headlines',combine(appearance,...headlines.map(bold),colorOf&&headlines.every(textInk)?headlines.every(r=>textInk(r)===colorOf):null),'The PDF checks the visible look. Use Paint format in Docs to make all three headlines match.');
  confirm('7. Leave the final sentence intact',!/(?:^|\s)test(?:\s|[.!,]|$)/i.test(plain)&&low(rows.at(-1)?.text).includes('lighthouse baptist academy'),'Remove TEST and verify the original last sentence remains.','Undo itself isn’t visible in PDF. Check the starter’s full last sentence stayed intact.');
  add('8. Fill out the editor byline',checkNames(by),'Replace the editor placeholder with your first and last name.');
  add('9. Review the final edits',countPages(1)&&!placeholders&&!has('Harborview')&&!has('ROOM TBD')&&rooms>=2&&current>=3,'Check the school and room replacements, headline styles and final layout.');
  add('10. Export a one-page PDF',countPages(1),'Export one readable page, then follow the existing turn-in directions.');
  break;
 }
 case 'mobile-museum-mystery':{
  const main=['Exhibit Overview','Clue Trail','Answer Key'];
  const clues=['Clue 1: The Cart Ticket','Clue 2: The Gallery Map','Clue 3: The Curator’s Note'];
  const headings=main.map(find), subs=clues.map(find), key=headings[2];
  const explanation=bodyOf(key,null);
  confirm('1. Set up your Doc and byline',checkNames(byline('By ')),'Replace [your name] with your first and last name.','Check the original file name and Pages mode in Docs.');
  add('2. Make the title stand out',isTitle(title),'Use the Title style in Google Docs and leave the byline smaller.');
  add('3. Format the main sections',hierarchy(main,16),'Use Heading 1 for Exhibit Overview, Clue Trail, and Answer Key.');
  add('4. Nest the three clue headings',hierarchy(clues,13)&&headings.filter(Boolean).length===3&&subs.every(r=>r.size<Math.max(...headings.map(h=>h.size))),'Make the clue headings look smaller than the main headings. Set them to Heading 2 in Docs.');
  review('5. Test the Google Docs outline','Open the outline in Docs and jump to Clue 2. A PDF cannot test the Docs sidebar.');
  confirm('6. Add a linked table of contents',!has('[Insert your table of contents here.]'),'Remove the placeholder and insert a table of contents.','Test the table of contents in Docs. This checker does not treat a PDF link as proof.');
  confirm('7. Explain your solution',!!key&&!/\[/.test(explanation)&&wordCount(explanation)>=12,'Replace both prompts under Answer Key with your solution and an explanation.','Check that your answer identifies the gallery and cabinet, and your own explanation uses evidence from two clues.');
  review('8. Bookmark the solution','Check the bookmark beside the solution sentence directly in Google Docs.');
  review('9. Test the solution shortcut','Click Go to the solution in Google Docs and check that it jumps to your bookmark.');
  confirm('10. Proofread and turn in the restricted Doc',!placeholders&&clean,'Remove unfinished brackets and check readability.','Keep the Doc Restricted and turn in the Google Doc link as directed. The PDF check does not submit it.');
  break;
 }
 case 'seventh-grade-survival-guide':{
  const sec=['Start Here','A Sample School Day','Tools That Help','One Last Piece of Advice'];
  const h=sec.map(find);
  const welcome=bodyOf(h[0],h[1]), advice=bodyOf(h[3],null);
  const target=links.some(a=>a.page===2&&/^https:\/\/mrwatford\.github\.io\/typing\/(index\.html)?$/.test(a.url||'')&&rows.some(r=>r.page===2&&r.y>=(a.rect?.[1]??0)-3&&r.y<=(a.rect?.[3]??-10)+3&&r.x<=(a.rect?.[2]??0)&&r.right>=(a.rect?.[0]??999)&&!low(r.text).includes('https://')));
  review('1. Set up the Doc in Pages mode','Check the original file name and Pages mode in Docs.');
  add('2. Format the title and byline',isTitle(title)&&checkNames(byline('By ')),'Use the Title style, and put your own name on the smaller byline.');
  add('3. Format all four section headings',hierarchy(sec,16),'Make the four section headings look distinct. Use Heading 1 in Docs.');
  confirm('4. Write a welcome and two tips',wordCount(welcome)>=12&&!/\[/.test(welcome),'Replace the starter prompt with a welcome and two tips.','Read the welcome and make sure the two tips give specific, useful actions.');
  confirm('5. Build the sample schedule',h[1]?.page===1&&h[2]?.page===2&&dataGrid(h[1],h[2],['When','What to Do'],4,2)&&/sample only/i.test(bodyOf(h[1],h[2])),'Include the sample-only label and a schedule with When and What to Do headers on page 1.','Check that all four rows are in a real two-column table and remain on page 1.');
  add('6. Start page two and link the Typing Classroom',h[2]?.page===2&&rows.find(r=>r.page===2)===h[2]&&target,'Put Tools That Help first on page 2. Link a descriptive phrase to the Typing Classroom.');
  confirm('7. Add the last tip, picture, and caption',wordCount(advice)>=8&&images.some(i=>i.page===2)&&!/\[/.test(advice),'Add your final advice and a teacher-approved image on page 2.','Check that the image is appropriate, readable, and has a caption explaining how it fits the advice.');
  confirm('8. Add the page numbers',footers(),'Put 1 and 2 in the respective page footers.','Check that the footer numbers are automatic in Docs.');
  add('9. Review the guide',countPages(2)&&!placeholders&&target,'Check for two clean pages, no starter prompts, and the working Typing Classroom link.');
  add('10. Export a two-page PDF',countPages(2),'Export both pages, then follow the existing turn-in directions.');
  break;
 }
 }
 const counts=Object.fromEntries(['pass','fix','review'].map(k=>[k,statuses.filter(s=>s.status===k).length]));
 return {title:lesson[1],checks:statuses,counts,pages:numPages};
}

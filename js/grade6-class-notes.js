(() => {
  'use strict';
  const root=document.querySelector('#class-notes');if(!root)return;
  const list=root.querySelector('[data-cn-list]'),status=root.querySelector('[data-cn-status]');
  const chapterTitles=['Plentiful Plants','The World of Invertebrates','Our Fascinating Earth','God’s Great Universe','Exploring Space'];
  const expected=[8,11,10,9,10].flatMap((n,i)=>Array.from({length:n},(_,j)=>(i+1)+'.'+(j+1)));
  const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
  const disclosure=(label,cls,group,body)=>{const d=el('details',undefined,cls);d.setAttribute('name',group);const s=el('summary');s.append(el('span',label),el('span',undefined,'cn-chevron'));s.lastChild.setAttribute('aria-hidden','true');d.append(s,body);return d};
  const urlFor=d=>'grade-6-slides/'+d.file+'#page='+d.start+'&view=FitH';
  let loaded=false,loading=false;
  function render(data){
    if(!data||Object.keys(data).length!==expected.length)throw Error('Incomplete slide index');
    for(const id of expected){const s=data[id];if(!s||typeof s.title!=='string'||!Array.isArray(s.decks)||s.decks.some(d=>!/^\d+-\d+(?:-\d+-\d+|-part[12])?\.pdf$/.test(d.file)||!Number.isInteger(d.slides)||!Number.isInteger(d.start)||d.start<1||d.start>d.slides||typeof d.label!=='string'))throw Error('Invalid section '+id);}
    const fragment=document.createDocumentFragment();
    for(let chapter=1;chapter<=5;chapter++){
      const body=el('div',undefined,'cn-chapter-list');
      for(const id of expected.filter(id=>id.startsWith(chapter+'.'))){
        const s=data[id],region=el('div',undefined,'cn-section-body'),section=disclosure(id+' · '+s.title+(s.decks.length?'':' · Coming soon'),'cn-section','cn-sections-'+chapter,region);
        if(!s.decks.length){region.append(el('p','The classroom slideshow for this section will be added here. Check with Mr. Watford in the meantime.','cn-pending'))}
        else{
          let active=0;const bar=el('div',undefined,'cn-slide-bar'), choices=el('div',undefined,'cn-slide-parts'), frameSlot=el('div',undefined,'cn-slide-slot'), link=el('a','Open full screen ↗','cn-slide-open'), count=el('p',undefined,'cn-slide-count');
          link.target='_blank';link.rel='noopener';bar.append(choices,link);region.append(bar,count,frameSlot);
          const buttons=s.decks.map((d,i)=>{const b=el('button',d.label,'cn-slide-part');b.type='button';b.addEventListener('click',()=>{active=i;show()});choices.append(b);return b});
          function show(){const d=s.decks[active],url=urlFor(d);link.href=url;count.textContent=d.slides+' slides'+(d.start>1?' · opens at this section':'')+(s.decks.length<s.expectedDecks?' · More lesson parts coming soon':'');buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(active===i)));if(!root.open||!section.open||!section.parentElement?.parentElement?.open)return;const frame=el('iframe',undefined,'cn-slide-frame');frame.src=url;frame.title=id+' '+s.title+' — '+d.label;frameSlot.replaceChildren(frame);}
          function sync(){if(root.open&&section.open&&section.parentElement?.parentElement?.open)show();else frameSlot.replaceChildren()}
          section.addEventListener('toggle',sync);root.addEventListener('toggle',sync);show();
          body.append(section);
        }
      }
      const ch=disclosure('Chapter '+chapter+' · '+chapterTitles[chapter-1],'cn-chapter','cn-chapters',body);
      ch.addEventListener('toggle',()=>{for(const section of body.querySelectorAll('.cn-section[open]'))section.dispatchEvent(new Event('toggle'))});
      fragment.append(ch);
    }
    list.replaceChildren(fragment);
  }
  async function load(){if(!root.open||loading||loaded)return;loading=true;status.className='';status.textContent='Loading classroom slides…';try{const response=await fetch('grade-6-class-notes.json?v=3',{credentials:'same-origin'});if(!response.ok)throw Error('Slides unavailable');const data=await response.json();render(data);loaded=true;const ready=new Set(Object.values(data).flatMap(s=>s.decks.map(d=>d.file))).size;status.textContent=ready===54?'48 sections available. Choose a chapter to begin.':ready+' of 54 lesson presentations ready. More slides are coming soon.';}catch(e){status.textContent='The slide list could not load. Check your connection and try again.';status.className='cn-status-error';const retry=el('button','Retry');retry.type='button';retry.addEventListener('click',load);status.append(document.createTextNode(' '),retry);}finally{loading=false;}}
  root.addEventListener('toggle',load);if(location.hash==='#class-notes')root.open=true;if(root.open)load();
})();
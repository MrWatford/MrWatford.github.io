(() => {
  'use strict';
  const root=document.querySelector('#class-notes');
  if(!root)return;
  const list=root.querySelector('[data-cn-list]'), status=root.querySelector('[data-cn-status]');
  const chapterTitles=['Plentiful Plants','The World of Invertebrates','Our Fascinating Earth','God’s Great Universe','Exploring Space'];
  const expected=[8,11,10,9,10].flatMap((n,i)=>Array.from({length:n},(_,j)=>(i+1)+'.'+(j+1)));
  const el=(tag,text,cls)=>{const element=document.createElement(tag);if(text!==undefined)element.textContent=text;if(cls)element.className=cls;return element};
  const disclosure=(label,cls,group,body)=>{
    const node=el('details',undefined,cls);node.setAttribute('name',group);
    const summary=el('summary');summary.append(el('span',label),el('span',undefined,'cn-chevron'));summary.lastChild.setAttribute('aria-hidden','true');
    node.append(summary,body);return node;
  };
  let loaded=false,loading=false;
  const render=data=>{
    if(!data||typeof data!=='object'||Object.keys(data).length!==expected.length)throw Error('Incomplete class notes');
    for(const id of expected){
      const section=data[id];
      if(!section||typeof section.title!=='string'||!Array.isArray(section.groups)||section.groups.some(g=>typeof g.heading!=='string'||!Array.isArray(g.points)||!g.points.length||g.points.some(p=>typeof p!=='string'||!p.trim())))throw Error('Invalid section '+id);
    }
    const fragment=document.createDocumentFragment();
    for(let chapter=1;chapter<=5;chapter++){
      const body=el('div',undefined,'cn-chapter-list');
      for(const id of expected.filter(id=>id.startsWith(chapter+'.'))){
        const section=data[id], notes=el('div',undefined,'cn-section-body');
        if(!section.groups.length){const pending=el('p','Class notes for this section will be added here. If you missed class, check with Mr. Watford in the meantime.','cn-pending');notes.append(pending);}
        for(const group of section.groups){
          const article=el('article',undefined,'cn-group'), ul=el('ul');
          article.append(el('h4',group.heading));
          for(const point of group.points){
            const li=el('li');
            const match=point.match(/^([^:—]{1,52})(?:\s*—\s*|:\s+)(.+)$/);
            if(match){li.append(el('strong',match[1]),document.createTextNode(' — '+match[2]))}else li.textContent=point;
            ul.append(li);
          }
          article.append(ul);notes.append(article);
        }
        body.append(disclosure(id+' · '+section.title+(section.groups.length?'':' · Coming soon'),'cn-section','cn-sections-'+chapter,notes));
      }
      fragment.append(disclosure('Chapter '+chapter+' · '+chapterTitles[chapter-1],'cn-chapter','cn-chapters',body));
    }
    list.replaceChildren(fragment);
  };
  async function load(){
    if(!root.open||loading||loaded)return;loading=true;status.className='';status.textContent='Loading class notes…';
    try{
      const response=await fetch('grade-6-class-notes.json?v=1',{credentials:'same-origin'});
      if(!response.ok)throw Error('Notes unavailable');
      const data=await response.json();render(data);loaded=true;const ready=expected.filter(id=>data[id].groups.length).length;status.textContent=ready===0?'48 sections listed. Class notes will be added soon.':ready===48?'48 sections available. Choose a chapter to begin.':ready+' of 48 sections have notes available. More notes are coming soon.';
    }catch(error){status.textContent='The notes could not load. Check your connection and try again.';status.className='cn-status-error';const retry=el('button','Retry');retry.type='button';retry.addEventListener('click',load);status.append(document.createTextNode(' '),retry);}
    finally{loading=false;}
  }
  root.addEventListener('toggle',load);
  if(location.hash==='#class-notes')root.open=true;
  if(root.open)load();
})();

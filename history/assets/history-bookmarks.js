(() => {
 const mainKey='watford-history-shelf-v1', oldKey='watford-history-timeline-v1';
 const buttons=[...document.querySelectorAll('[data-shelf-save]')];
 const view=document.querySelector('[data-shelf-list-view]');
 const note=document.querySelector('[data-shelf-note]');
 const find=k=>document.querySelector('[data-shelf-'+k+']');
 const validId=/^[a-z0-9][a-z0-9-]*$/;
 const validKey=/^(article|artifact|figure|source|destination|film):[a-z0-9][a-z0-9-]*$/;
 function read(key,pattern){
  let raw;
  try{raw=window.localStorage.getItem(key);}catch{return null;}
  try{
   const value=JSON.parse(raw||'[]');
   return new Set(Array.isArray(value)?value.filter(x=>typeof x==='string'&&pattern.test(x)):[]);
  }catch{return new Set();}
 }
 function write(key,items){
  try{window.localStorage.setItem(key,JSON.stringify([...items]));return true;}catch{return false;}
 }
 function speak(msg){if(note)note.textContent=msg;}
 function updateButtons(){
  const saved=read(mainKey,validKey);
  buttons.forEach(b=>{
   b.hidden=false;
   b.setAttribute('aria-disabled',String(!saved));
   const active=!!saved?.has(b.dataset.shelfSave);
   b.setAttribute('aria-pressed',String(active));
   b.querySelector('span').textContent=active?'Saved to My Shelf':'Save to My Shelf';
  });
  if(!saved&&buttons.length)speak('This browser is blocking local storage. Bookmarks cannot be saved here.');
 }
 buttons.forEach(button=>button.addEventListener('click',()=>{
  const saved=read(mainKey,validKey), key=button.dataset.shelfSave;
  if(!saved||!validKey.test(key)){speak('This browser cannot save that bookmark. Try your browser’s own bookmarks.');return;}
  const active=saved.has(key);
  if(active)saved.delete(key);else saved.add(key);
  if(!write(mainKey,saved)){speak('Could not change the bookmark. Your shelf was not updated.');return;}
  updateButtons();
  speak(active?'Removed from My Shelf.':'Bookmark saved in this browser.');
 }));
 function renderShelf(){
  if(!view)return;
  const list=find('list'),status=find('summary'),current=read(mainKey,validKey),legacy=read(oldKey,validId);
  list.replaceChildren();
  if(!current||!legacy){status.textContent='This browser is blocking local storage, so the bookmark shelf is not available.';return;}
  const catalog=find('catalog').content;
  const keep=new Set([...current,...[...legacy].map(id=>'event:'+id)]);
  const folded=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const needle=folded(find('query').value);
  const filter=find('filter').value;
  const all=[...catalog.querySelectorAll('[data-shelf-record]')].filter(a=>keep.has(a.dataset.shelfRecord));
  const matches=all.filter(a=>(!filter||a.dataset.shelfCategory===filter)&&folded(a.textContent).includes(needle));
  status.textContent=matches.length
   ? 'Showing '+matches.length+' of '+all.length+' bookmarks.'
   : all.length ? 'No bookmarks match these filters.' : 'Your shelf is empty. Save something you want to find again.';
  matches.sort((a,b)=>a.textContent.localeCompare(b.textContent,'en'));
  for(const entry of matches){
   const kind=entry.dataset.shelfCategory,key=entry.dataset.shelfRecord;
   const name=catalog.querySelector('[data-shelf-name="'+kind+'"]').textContent;
   const tile=document.createElement('article');tile.className='shelf-card';
   const art=document.createElement('img');art.loading='lazy';art.alt='';art.width=620;art.height=360;
   art.src=catalog.querySelector('[data-shelf-art="'+kind+'"]').dataset.image;
   const badge=document.createElement('p');badge.className='eyebrow';badge.textContent=name;
   const h=document.createElement('h3');
   const link=document.createElement('a');link.href=entry.getAttribute('href');link.textContent=entry.textContent;h.append(link);
   const remove=document.createElement('button');remove.type='button';remove.className='outline';remove.textContent='Remove';remove.setAttribute('aria-label','Remove bookmark: '+entry.textContent);
   remove.addEventListener('click',()=>{
    const store=kind==='event'?oldKey:mainKey;
    const ids=read(store,kind==='event'?validId:validKey);
    if(!ids){speak('This bookmark could not be removed.');return;}
    ids.delete(kind==='event'?key.slice(6):key);
    if(!write(store,ids)){speak('This bookmark could not be removed.');return;}
    renderShelf();
    const neighbors=[...list.querySelectorAll('button')];
    (neighbors[Math.min(matches.indexOf(entry),neighbors.length-1)]||find('query')).focus();
    speak('Removed '+entry.textContent+' from My Shelf.');
   });
   tile.append(art,badge,h,remove);list.append(tile);
  }
 }
 if(view){
  view.hidden=false;
  view.querySelector('form').addEventListener('submit',e=>e.preventDefault());
  find('query').addEventListener('input',renderShelf);
  find('filter').addEventListener('change',renderShelf);
  const confirm=find('confirm'), clear=find('clear');
  clear.addEventListener('click',()=>{confirm.hidden=false;find('clear-yes').focus();});
  find('cancel').addEventListener('click',()=>{confirm.hidden=true;clear.focus();});
  find('clear-yes').addEventListener('click',()=>{
   let cleared=false;
   try{window.localStorage.removeItem(mainKey);window.localStorage.removeItem(oldKey);cleared=true;}catch{}
   confirm.hidden=true;
   renderShelf();
   clear.focus();
   speak(cleared?'History bookmarks cleared in this browser.':'Could not clear all bookmarks. The shelf shows what remains.');
  });
  renderShelf();
 }
 updateButtons();
 function refresh(){updateButtons();renderShelf();}
 window.addEventListener('storage',e=>{if(e.key===mainKey||e.key===oldKey||e.key===null)refresh();});
 window.addEventListener('pageshow',refresh);
})();

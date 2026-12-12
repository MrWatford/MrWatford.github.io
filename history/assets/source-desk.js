(() => {
  const $=id=>document.getElementById(id), tool=$('source-desk-tool');
  if(!tool)return;
  const a=$('desk-a'), b=$('desk-b'), status=$('desk-status'), cards=$('desk-records'), question=$('desk-question'), note=$('desk-question-text');
  const source=new Map([...document.querySelectorAll('.archive-item')].map(x=>[x.id,x]));
  const pairs=[...document.querySelectorAll('[data-desk-pair]')];
  if(source.size<2||!pairs.length)return;
  function card(el, tag){
    const out=document.createElement('article');out.className='desk-card';
    const h=document.createElement('h3'), label=document.createElement('span');
    label.className='desk-letter';label.textContent=tag;
    h.append(label,document.createTextNode(el.querySelector('h3').textContent));
    const type=el.querySelector('.eyebrow').cloneNode(true);
    out.append(h,type);
    const template=document.querySelector('template[data-source-scan="'+el.id+'"]');
    if(template)out.append(template.content.cloneNode(true));
    out.append(el.querySelector('.archive-record-detail').cloneNode(true));
    return out;
  }
  function render(){
    const left=source.get(a.value),right=source.get(b.value);
    if(!left||!right)return;
    cards.replaceChildren();
    if(left===right){
      status.textContent='Choose a different source for B to compare.';
      question.hidden=true;return;
    }
    cards.append(card(left,'A'),card(right,'B'));
    status.textContent='Showing 2 sources.';
    const keys=[left.id,right.id].sort().join(',');
    const match=pairs.find(el=>el.dataset.deskPair.split(',').sort().join(',')===keys);
    note.textContent=match?.dataset.deskPrompt||'What can you observe directly in each source? Which parts depend on what its archive or community explains?';
    question.hidden=false;
  }
  pairs.forEach(p=>{
    p.hidden=false;
    p.addEventListener('click',()=>{
      [a.value,b.value]=p.dataset.deskPair.split(',');
      render();$('source-desk-title').focus();
    });
  });
  $('desk-swap').addEventListener('click',()=>{[a.value,b.value]=[b.value,a.value];render();});
  [a,b].forEach(s=>s.addEventListener('change',render));
  [a.value,b.value]=pairs[0].dataset.deskPair.split(',');
  $('desk-no-script').hidden=true;tool.hidden=false;render();
})();

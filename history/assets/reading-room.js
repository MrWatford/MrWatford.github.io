(() => {
 'use strict';
 const $=s=>document.getElementById(s),f=$('reading-filters');
 if(!f)return;
 const q=$('reading-query'), k=$('reading-kind'), rows=[...document.querySelectorAll('.archive-item')];
 const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 function render(){
  const terms=norm(q.value).split(/\s+/).filter(Boolean);let n=0;
  for(const el of rows){el.hidden=Boolean(k.value&&el.dataset.kind!==k.value)||!terms.every(t=>norm(el.dataset.search).includes(t));if(!el.hidden)n++;}
  $('reading-status').textContent=n===0?'No sources match. Try a shorter search or a different type.':n+(n===1?' source':' sources');
 }
 function clear(){q.value='';k.value='';render();}
 f.hidden=false;f.addEventListener('input',render);
 f.addEventListener('reset',e=>{e.preventDefault();clear()});f.addEventListener('submit',e=>{e.preventDefault();render()});
 document.querySelectorAll('#paired-sources a').forEach(a=>a.addEventListener('click',()=>{
  const target=$(a.hash.slice(1));if(target?.hidden)clear();target?.focus({preventScroll:true});
 }));
 render();
})();

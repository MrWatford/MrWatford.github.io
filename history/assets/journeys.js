(() => {
 'use strict';
 const $=id=>document.getElementById(id);
 const stage=$('journey-stage'), markerHost=$('journey-markers'), leader=$('journey-leaders');
 if(!stage||!markerHost)return;
 const reader=$('journey-reader'), title=$('journey-current'), text=$('journey-current-text');
 const stops=[...document.querySelectorAll('.journey-stop')];
 const entries=stops.map(li=>({li,title:li.querySelector('.journey-stop-title').textContent, x:Number(li.dataset.x),y:Number(li.dataset.y)}));
 const buttons=entries.map((item,i)=>{
   const b=document.createElement('button');
   b.className='journey-marker';b.type='button';b.textContent=i+1;
   b.setAttribute('aria-label','Stop '+(i+1)+': '+item.title);
   b.addEventListener('click',()=>select(i,true));return b;
 });
 markerHost.append(...buttons);
 const prev=$('journey-prev'),next=$('journey-next');
 let selected=0;
 function layout(){
   const width=stage.clientWidth,height=stage.clientHeight;
   if(!width||!height)return;
   leader.replaceChildren();
   const placed=[];
   const within=(x,y)=>x>=19&&x<=width-19&&y>=19&&y<=height-19;
   for(const [i,item] of entries.entries()){
     const x=item.x*width/100,y=item.y*height/100;
     const choices=[[0,0],[0,-38],[0,38],[-38,0],[38,0],[-31,-31],[31,-31],[-31,31],[31,31],[0,72],[0,-72]];
     const legal=choices.map(([dx,dy])=>[x+dx,y+dy]).filter(([u,v])=>within(u,v));
     const best=legal.find(([u,v])=>placed.every(([a,b])=>Math.hypot(u-a,v-b)>37))||legal[0]||[Math.min(width-19,Math.max(19,x)),Math.min(height-19,Math.max(19,y))];
     const b=buttons[i];placed.push(best);
     b.style.left=100*best[0]/width+'%';b.style.top=100*best[1]/height+'%';
     if(Math.hypot(x-best[0],y-best[1])>2){
       const line=document.createElementNS('http://www.w3.org/2000/svg','line');
       for(const [k,v] of Object.entries({x1:item.x,y1:item.y/2,x2:100*best[0]/width,y2:50*best[1]/height}))line.setAttribute(k,v);
       leader.append(line);
     }
     const dot=document.createElementNS('http://www.w3.org/2000/svg','circle');
     dot.setAttribute('cx',item.x);dot.setAttribute('cy',item.y/2);dot.setAttribute('r','.48');
     leader.append(dot);
   }
 }
 function select(i,focus){
   if(i<0||i>=entries.length)return;
   selected=i;const item=entries[i];
   $('journey-status').textContent='Stop '+(i+1)+' of '+entries.length;
   title.textContent=item.title;
   text.replaceChildren(item.li.querySelector('.journey-stop-body').cloneNode(true));
   buttons.forEach((b,j)=>{if(i===j)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
   prev.disabled=i===0;
   next.textContent=i===entries.length-1?'Review journey':'Next stop';
   if(focus)title.focus();
 }
 prev.addEventListener('click',()=>select(selected-1,true));
 next.addEventListener('click',()=>{
   if(selected<entries.length-1){select(selected+1,true);return;}
   const h=$('journey-review').querySelector('h2');h.tabIndex=-1;h.focus();
 });
 document.querySelectorAll('[data-go]').forEach((b,i)=>{b.hidden=false;b.addEventListener('click',()=>select(i,true))});
 reader.hidden=false;
 const requested=entries.findIndex(item=>'#'+item.li.id===location.hash);
 select(Math.max(0,requested),false);layout();
 if('ResizeObserver' in window)new ResizeObserver(layout).observe(stage);
})();

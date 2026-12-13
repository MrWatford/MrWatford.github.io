(() => {
 'use strict';
 const root=document.getElementById('jerusalem-market-scale');if(!root)return;
 const q=s=>root.querySelector(s), qa=s=>[...root.querySelectorAll(s)];
 const orders=[['barley',6],['figs',9],['lentils',11]], names=['Barley order','Fig order','Lentil order'];
 const order=q('[data-jm-order]'), status=q('[data-jm-status]'), next=q('[data-jm-next]'), check=q('[data-jm-test]'), clear=q('[data-jm-clear]');
 const stones=q('[data-jm-stones]'), beam=q('[data-jm-beam]'), l=q('[data-jm-left]'), r=q('[data-jm-right]');
 const svg='http://www.w3.org/2000/svg', pile=q('[data-jm-pile]');
 const selected=new Set();let current=0, locked=false;
 const total=()=>[...selected].reduce((a,b)=>a+b,0);
 function render(){
  const n=total(), target=orders[current][1], diff=n-target, angle=Math.max(-15,Math.min(15,diff*2.5));
  const radians=angle*Math.PI/180;
  beam.setAttribute('transform','rotate('+angle+' 230 108)');
  l.setAttribute('transform','translate('+(97*(1-Math.cos(radians)))+' '+(-97*Math.sin(radians))+')');
  r.setAttribute('transform','translate('+(-97*(1-Math.cos(radians)))+' '+(97*Math.sin(radians))+')');
  pile.replaceChildren(...[1,2,3,4,5].filter(n=>selected.has(n)).map((_,i)=>{
   const rock=document.createElementNS(svg,'path'),x=306+i*8,y=154-(i%2)*5;
   rock.setAttribute('d','M'+x+' '+(y+9)+'l1-6 5-3 4 4 0 5z');rock.setAttribute('fill','#777562');rock.setAttribute('stroke','#4f4837');return rock;
  }));
  q('[data-jm-reading]').textContent='Order: '+target+' units · Stones: '+n+' units · '+(diff===0?'Level':diff<0?'Order pan is heavier':'Stone pan is heavier');
  for(const b of stones.children){b.setAttribute('aria-pressed',String(selected.has(+b.dataset.jmStone)));b.disabled=locked;}
 }
 for(const n of [4,1,5,2,3]){
  const b=document.createElement('button');b.type='button';b.dataset.jmStone=n;b.textContent=n;
  b.setAttribute('aria-label','Stone worth '+n+(n===1?' unit':' units'));
  b.addEventListener('click',()=>{selected.has(n)?selected.delete(n):selected.add(n);status.textContent='';render();});
  stones.append(b);
 }
 function begin(focus){
  locked=false;selected.clear();order.textContent='Weigh '+orders[current][1]+' units of '+orders[current][0];
  q('[data-jm-round]').textContent='Order '+(current+1)+' of '+orders.length;
  status.textContent='';check.disabled=false;clear.disabled=false;next.hidden=true;render();
  if(focus)order.focus();
 }
 check.addEventListener('click',()=>{
  const diff=total()-orders[current][1];
  if(diff){status.textContent=(diff>0?'Too heavy. Remove ':'Too light. Add ')+Math.abs(diff)+(Math.abs(diff)===1?' unit.':' units.');return;}
  locked=true;const mark=q('[data-jm-check="'+current+'"]');mark.dataset.done='true';mark.textContent='✓ '+names[current];
  check.disabled=true;clear.disabled=true;next.hidden=false;
  next.textContent=current===2?'Replay the market':'Next order →';
  status.textContent=current===2?'Market complete. All three orders balance.':'Balanced. The order is ready.';
  render();next.focus();
 });
 clear.addEventListener('click',()=>{selected.clear();status.textContent='Weights cleared.';render();});
 next.addEventListener('click',()=>{
  current=(current+1)%orders.length;
  if(current===0)qa('[data-jm-check]').forEach((x,i)=>{delete x.dataset.done;x.textContent=names[i];});
  begin(true);
 });
 begin(false);q('[data-jm-game]').hidden=false;
})();

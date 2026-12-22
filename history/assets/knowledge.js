/* Quick-check questions inside the knowledge articles. Nothing is saved or sent. */
(()=>{'use strict';document.querySelectorAll('.kx-q').forEach((f,n)=>{const box=f.querySelector('.kx-opts'),say=f.querySelector('.kx-say'),b=[...box.children];
 const s=(document.body.dataset.article||'').length+n*2+1;const r=s%b.length;[...b.slice(r),...b.slice(0,r)].forEach(x=>box.append(x));
 b.forEach(x=>x.addEventListener('click',()=>{const ok=x.dataset.right==='1';x.classList.add(ok?'is-right':'is-wrong');if(ok){b.forEach(y=>y.disabled=true);say.textContent='Yes! '+f.dataset.why}else{x.disabled=true;say.textContent='Not quite. Look again and try another answer.'}}))});document.querySelectorAll('.kx-quiz[hidden]').forEach(q=>q.hidden=false)})();

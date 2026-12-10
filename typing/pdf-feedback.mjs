import {lessons} from './pdf-feedback-rubric.mjs';
const $=id=>document.getElementById(id);
const lesson=$('lesson'), pdf=$('pdf'), form=$('checker'), status=$('status'), result=$('result'), check=form.querySelector('button');
const selected=new URLSearchParams(location.search).get('lesson');
for(const [i,[id,title]] of lessons.entries()){
 const option=new Option('Lesson '+(i+1)+' · '+title,id);
 if(id===selected)option.selected=true;
 lesson.add(option);
}
const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt)n.textContent=txt;if(cls)n.className=cls;return n;};
const update=(text,bad=false)=>{status.textContent=text;status.hidden=!text;status.classList.toggle('error',bad);};
let generation=0, worker, timeout;
function cancel(){
 generation++;
 if(worker){worker.terminate();worker=undefined;}
 clearTimeout(timeout);
 check.disabled=false;
 form.removeAttribute('aria-busy');
}
function clear(){cancel();update('');result.hidden=true;$('checks').replaceChildren();$('stats').replaceChildren();}
lesson.addEventListener('change',clear);
pdf.addEventListener('change',clear);
form.addEventListener('submit',async e=>{
 e.preventDefault();
 clear();
 const task=generation,file=pdf.files[0],id=lesson.value;
 if(!id||!file)return;
 if(!/\.pdf$/i.test(file.name)){update('Choose the PDF downloaded from Google Docs.',true);return;}
 if(file.size>8*1024*1024){update('Your PDF is over 8 MB. Try a smaller photo and export it again.',true);return;}
 check.disabled=true;form.setAttribute('aria-busy','true');
 update('Reading your PDF on this device…');
 const error=msg=>{if(task===generation){cancel();update(msg,true);}};
 try{
  const buffer=await file.arrayBuffer();
  if(task!==generation)return;
  worker=new Worker(new URL('./pdf-feedback-worker.js',import.meta.url),{type:'module'});
  worker.onmessage=e=>{
   if(task!==generation||e.data?.type!=='assignment-pdf-result')return;
   if(e.data.error){error(e.data.error);return;}
   const r=e.data.result;
   if(!r||!Array.isArray(r.checks)){error('Couldn’t finish checking this PDF. Try a fresh export.');return;}
   cancel();
   update('');
   $('result-title').textContent=r.title;
   for(const [key,label] of [['pass','Looks good'],['fix','Check and fix'],['review','Review in Docs']]){
    $('stats').append(el('span',r.counts[key]+' '+label,'pill '+key));
   }
   for(const c of r.checks){
    const label={pass:'Looks good',fix:'Check and fix',review:'Review in Docs'}[c.status];
    const li=el('li',null,c.status);const row=el('div',null,'check-head');
    row.append(el('strong',c.label),el('span',label,'pill '+c.status));li.append(row);
    if(c.status!=='pass')li.append(el('p',c.hint));
    $('checks').append(li);
   }
   $('lesson-back').href=id+'.html';
   result.hidden=false;
   $('result-title').focus();
  };
  worker.onerror=()=>error('Couldn’t start the PDF checker. Try Chrome or Edge and reload the page.');
  timeout=setTimeout(()=>error('This PDF took too long to read. Try exporting a simpler PDF from Google Docs.'),18000);
  worker.postMessage({lesson:id,buffer},[buffer]);
 }catch{error('This PDF couldn’t be opened. Try downloading it again.');}
});

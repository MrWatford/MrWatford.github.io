(function(){
"use strict";
const K=window.AILabCore,G=window.AILabAgents,esc=K.esc;
const sampleCSV="Plant,Height (cm)\nA,12\nB,15\nC,9\nD,16";
const sampleText="Garden Club Practice Notes\nThe class planted four seeds in separate containers. They used the same soil and recorded plant height in centimeters. Students should compare the measurements and explain any differences using observations.";
const sampleJSON=JSON.stringify({project:"School garden",materials:["soil","seeds","cups"],measurements:[12,15,9,16],unit:"cm"},null,2);
function parseCSV(text){let rows=[],row=[],value="",quoted=false,afterQuote=false;
 for(let i=0;i<text.length;i++){let c=text[i];if(quoted){if(c==='"'){if(text[i+1]==='"'){value+='"';i++}else{quoted=false;afterQuote=true}}else value+=c;continue}
 if(afterQuote&&!['\r','\n',','].includes(c))throw Error("Unexpected text after a closing quote.");
 if(c==='"'){if(value.length)throw Error("A quote must begin a field.");quoted=true;afterQuote=false}
 else if(c===','){row.push(value);value="";afterQuote=false}
 else if(c==='\r'||c==='\n'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(value);if(row.some(v=>v.trim()!==""))rows.push(row);row=[];value="";afterQuote=false}
 else{value+=c;afterQuote=false}
 if(value.length>10000||row.length>100||rows.length>1000)throw Error("This classroom file is too large or wide. Use fewer than 1,000 rows and 100 columns.")}
 if(quoted)throw Error("A quoted field was not closed.");
 if(value.length||row.length){row.push(value);if(row.some(v=>v.trim()!==""))rows.push(row)}
 if(!rows.length||rows.length<2)throw Error("Include a header row and at least one data row.");
 let w=rows[0].length;if(rows.some(r=>r.length!==w))throw Error("Each row must contain the same number of fields.");return rows;
}
function stats(numbers){if(!numbers.length||numbers.some(v=>!Number.isFinite(v)))return null;let total=numbers.reduce((a,b)=>a+b,0);if(!Number.isFinite(total))return null;return{count:numbers.length,total,mean:total/numbers.length,min:Math.min(...numbers),max:Math.max(...numbers)}}
function analyze(value,format){let text=String(value||"");if(!text.trim())return{ok:false,error:"Paste or open a file first."};if(text.length>100000)return{ok:false,error:"Use a text, CSV or JSON file under 100 KB."};
 try{if(format==="csv"){let rows=parseCSV(text);let summaries=rows[0].map((name,i)=>{let nums=rows.slice(1).map(r=>r[i].trim());let result=nums.every(v=>v!==""&&/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(v))?stats(nums.map(Number)):null;return{name,result}});return {ok:true,kind:"csv",rows,summaries,message:(rows.length-1)+" data rows × "+rows[0].length+" columns. Numerical summaries use only complete numeric columns."}}
 if(format==="json"){let data=JSON.parse(text);if(data===null||typeof data!=="object")throw Error("Use a JSON object or array.");let stack=[{value:data,depth:0}],objects=0,arrays=0,strings=0,numbers=[],keys=0;while(stack.length){let {value,depth}=stack.pop();if(depth>30||objects+arrays+strings+numbers.length>10000)throw Error("JSON is too deeply nested or complex.");if(Array.isArray(value)){arrays++;value.forEach(v=>stack.push({value:v,depth:depth+1}))}else if(value&&typeof value==="object"){objects++;let ko=Object.keys(value);keys+=ko.length;ko.forEach(k=>stack.push({value:value[k],depth:depth+1}))}else if(typeof value==="string")strings++;else if(typeof value==="number"&&Number.isFinite(value))numbers.push(value)}
 return{ok:true,kind:"json",message:"Parsed local JSON safely.",details:["Objects: "+objects,"Arrays: "+arrays,"Object keys: "+keys,"Text values: "+strings,"Numeric values: "+numbers.length,"Numeric total (all numbers, units may differ): "+(stats(numbers)?.total??"not applicable")],topKeys:Object.keys(data).slice(0,12)}}
 let words=text.match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu)||[],freq={};words.forEach(w=>{w=w.toLowerCase();if(w.length>=4&&!["the","with","this","that","they","from","have","were","their"].includes(w))freq[w]=(freq[w]||0)+1});let top=Object.entries(freq).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,6);
 return{ok:true,kind:"text",message:"Local text analysis",details:["Words: "+words.length,"Characters: "+text.length,"Lines: "+text.split(/\r?\n/).length,"Common terms: "+(top.map(x=>x[0]+" ("+x[1]+")").join(", ")||"none")],excerpt:text.slice(0,500)}
 }catch(e){return{ok:false,error:e.message||"The file could not be parsed."}}
}
// Conversation attachment: keep only numeric/structural summaries, never original text, labels, keys, or filenames.
async function readChatFile(file){
 let ext=typeof file?.name==="string"?file.name.toLowerCase().split(".").pop():"";
 if(!file||!Number.isFinite(file.size)||file.size<0||file.size>100000||!["txt","csv","json"].includes(ext)||typeof file.text!=="function")return{ok:false,error:"Choose TXT, CSV or JSON under 100 KB."};
 try{const raw=await file.text();if(typeof raw!=="string"||raw.length>100000)return{ok:false,error:"Choose a practice file under 100 KB."};return{ok:true,raw,kind:ext==="txt"?"text":ext}}catch(e){return{ok:false,error:"Could not read this local file."}}
}
function chatAttachment(raw,format){
 if(!["csv","text","json"].includes(format))return{ok:false,error:"Only TXT, CSV and JSON practice files are supported."};
 if(typeof raw!=="string"||raw.length>100000)return{ok:false,error:"Choose a practice file under 100 KB."};
 if(K.isSensitive(raw))return{ok:false,error:"This file appears to contain private information. Use a fictional sample instead."};
 let r=analyze(raw,format);if(!r.ok)return r;
 let lines=[];
 if(format==="csv"){lines.push(r.message);r.summaries.slice(0,8).forEach((col,i)=>{let n=col.result;if(n)lines.push("Column "+(i+1)+": total "+n.total.toFixed(2)+", mean "+n.mean.toFixed(2)+", min "+n.min+", max "+n.max+".");});if(!r.summaries.some(s=>s.result))lines.push("No complete numeric columns; check the data types.");if(r.summaries.length>8)lines.push("Only the first 8 columns are summarized here.");}
 else if(format==="json"){lines.push(r.message,...r.details.slice(0,5));}
 else {lines.push("Local text analysis.",...r.details.slice(0,3));}
 lines.push("Check the original file to verify these results. The attachment content and filename are not saved; only this summary stays in your local conversation.");
 return{ok:true,kind:format,body:lines.join("\n")}
}
function dataFromCSV(result,index){if(!result?.ok||result.kind!=="csv"||!result.summaries[index]?.result||result.rows.length<2)return false;let rows=result.rows.slice(1);if(rows.length>12||rows.some(r=>Number(r[index])<0))return false;let labelIndex=index===0?(result.rows[0].length>1?1:-1):0;let p={id:"csv-import",type:"data",title:"Imported practice data",subtitle:"Local CSV analysis",body:"Imported from a local safe practice file.",unit:result.rows[0][index].slice(0,20),sections:rows.map((r,i)=>String(labelIndex>=0?r[labelIndex]:"Row "+(i+1)).replace(/\|/g," / ").slice(0,50)+"|"+Number(r[index])),theme:"#1f5131",background:"#f4f8ef",layout:"cards"};return K.newSlot(p)}
const pictures={
space:'<ellipse cx="320" cy="198" rx="82" ry="82" fill="currentColor" opacity=".88"/><ellipse cx="320" cy="198" rx="130" ry="31" fill="none" stroke="currentColor" stroke-width="15" transform="rotate(-22 320 198)"/><g fill="currentColor"><circle cx="126" cy="137" r="7"/><circle cx="487" cy="122" r="9"/><path d="M555 220l5 15 16 2-13 10 4 16-14-9-14 9 4-16-13-10 16-2z"/></g>',
nature:'<path d="M320 294V116" stroke="currentColor" stroke-width="7"/><path d="M320 169Q235 78 178 155Q246 224 320 169M320 215Q400 104 475 155Q420 245 320 215M320 258Q230 178 160 223Q228 291 320 258" fill="currentColor"/><path d="M230 294h180l-17 29H247z" fill="currentColor" opacity=".68"/>',
technology:'<rect x="168" y="110" width="304" height="178" rx="16" fill="currentColor" opacity=".86"/><rect x="186" y="130" width="268" height="138" rx="5" fill="#fff"/><path d="M213 185l28-24m-28 24l28 24m157-24l-28-24m28 24l-28 24m-63-43l-23 55" stroke="currentColor" stroke-width="10" fill="none"/><path d="M320 288v24m-54 0h108" stroke="currentColor" stroke-width="12" stroke-linecap="round"/>',
geometry:'<rect x="160" y="135" width="128" height="128" rx="20" fill="currentColor" opacity=".55" transform="rotate(-15 224 199)"/><circle cx="352" cy="194" r="82" fill="currentColor" opacity=".78"/><path d="M443 122l72 139H371z" fill="currentColor" opacity=".55"/>'};
function svg({title="Innovation",theme="technology",style="forest",shape="card",detail=true}={}){let color=({"forest":"#2d7548","ocean":"#24698a","sun":"#a86c1d","purple":"#67509c"})[style]||"#2d7548",bg=({forest:"#f1f7ed",ocean:"#edf5fb",sun:"#fff4d6",purple:"#f1edfb"})[style]||"#f1f7ed";let graphic=pictures[theme]||pictures.technology;const border=shape==="badge"?'<circle cx="320" cy="200" r="177" fill="none" stroke="'+color+'" stroke-width="4"/>':'<rect x="22" y="22" width="596" height="356" rx="25" fill="none" stroke="'+color+'" stroke-width="4"/>';
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" width="640" height="400" role="img" aria-label="'+esc(String(title).slice(0,65))+'"><rect width="640" height="400" rx="28" fill="'+bg+'"/>'+border+'<g color="'+color+'">'+graphic+'</g>'+(detail?'<path d="M110 64h420" stroke="'+color+'" stroke-width="2" opacity=".35"/><text x="320" y="54" font-family="system-ui,sans-serif" font-weight="600" font-size="14" letter-spacing="4" text-anchor="middle" fill="'+color+'">INNOVATION LAB</text>':'')+'<text x="320" y="360" font-family="system-ui,sans-serif" font-weight="750" font-size="'+(String(title).length>36?19:28)+'" text-anchor="middle" fill="'+color+'">'+esc(String(title).slice(0,65))+'</text></svg>'}
window.AILabTools={sampleCSV,sampleText,sampleJSON,analyze,readChatFile,chatAttachment,parseCSV,stats,dataFromCSV,svg};
})();

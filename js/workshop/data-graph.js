/* Science Fair Workshop · Data & Graph Studio
 * No external APIs, student measurements remain in the shared local workspace.
 * Every graph starts from the canonical project tables. Calculated values are an
 * overlay, never a replacement for an experiment log.
 */
(function () {
  'use strict';
  const W = window.Workshop = window.Workshop || {tools:{}};
  W.tools = W.tools || {};
  const COLORS = ['#246e58','#326bc9','#b47c0b','#a3448c','#bb4b32','#306d8b','#567c32','#6e55a9'];
  const MAX_ROWS = 160, MAX_TABLES = 24, CELL_MAX = 240;
  const KINDS = ['bar','line','scatter','grouped','table','spectrum'];
  const NUM = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;
  const text = v => String(v == null ? '' : v);
  const clean = (v,max=CELL_MAX) => text(v).slice(0,max);
  const copy = v => JSON.parse(JSON.stringify(v));
  const fmt = n => Number.isFinite(n) ? (n !== 0 && (Math.abs(n)>=1e7 || Math.abs(n)<.0001) ? n.toExponential(3) : +n.toPrecision(7)+'') : '—';
  const unitOf = s => {
    const u = text(s).match(/\(([^()]*)\)\s*$/);
    if (u) return u[1].trim();
    return /(?:^|\s)%/.test(s) || /%$/.test(s) ? '%' : '';
  };
  const normalizeUnit = s => text(s).toLowerCase().replace(/\s+/g,'').replace(/minutes?/g,'min').replace(/seconds?/g,'s').replace(/degrees?/g,'°').replace(/%retention/g,'%').replace(/serror/g,'s');
  const actualUnit = col => {
    const u = unitOf(col);
    return u && /^(?:cm(?:²|\/s)?|mm|mL(?:\/s|\/g| per hour)?|m|g|mg|s|s error|min|°C|°F|°|Hz|mA|mW|V|W|N|dB|hPa|km\/h|rotations\/min|%|% retention|coins|clips|pennies|words|turns|trips|#)$/i.test(u) ? u : /%/.test(col) ? '%' : '';
  };
  function parseReading(input, unit='') {
    let raw = text(input).trim().replace(/−/g,'-');
    if (!raw) return {kind:'blank',value:null};
    if (/^(?:[<>≤≥]|~|≈|\b(?:about|at least|at most|over|under)\b)/i.test(raw) || /^\d+(?:\.\d+)?\+\s*(?:[a-z%]+)?$/i.test(raw)) return {kind:'censored',value:null};
    if (/^(?:not (?:completed|measured|reached)|stuck|escaped|jam(?:med)?|n\/?a|no result|failed|timeout|timed out|miss)$/i.test(raw)) return {kind:'incomplete',value:null};
    if (!NUM.test(raw)) {
      // Permit only an explicitly matching written unit. Do not strip text
      // or infer/conflate units, and never convert a qualified reading.
      const m = raw.match(/^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*([^\d\s].*)$/);
      if (m && unit && normalizeUnit(m[2]) === normalizeUnit(unit)) raw = m[1];
      else return {kind:/^[+-]?(?:\d|\.\d)/.test(raw)?'check':'text',value:null};
    }
    const v = Number(raw);
    // Keep any raw number, but use only arithmetically/graphically safe values.
    return Number.isFinite(v) && Math.abs(v) <= 1e15 && (v===0 || Math.abs(v)>=1e-15) ? {kind:'number',value:v} : {kind:'check',value:null};
  }
  const number = (s,u) => parseReading(s,u).value;
  function numericX(label, unit, allowLabel=false) {
    const inp = text(label).trim();
    const n = number(inp,unit);
    if (n !== null) return n;
    if (!allowLabel) return null;
    const fraction = inp.match(/^([+-]?\d+)\s*\/\s*(\d+)(?:\s*(?:tsp|tablet))?$/i);
    if(fraction && +fraction[2]!==0) return +fraction[1]/+fraction[2];
    const unicodeFraction = inp.match(/^([¼½¾])(?:\s*tsp)?$/i);
    if (unicodeFraction) return {'¼':.25,'½':.5,'¾':.75}[unicodeFraction[1]];
    const known = inp.match(/^([+-]?\d+(?:\.\d+)?)\s*(?:cm|mm|mL|g|tsp|%|°|min|minutes?)?(?:\s*\((?:control|plain water|water only|uncoated)\))?$/i);
    if (known) {
      const suffix = inp.replace(known[1],'').replace(/\(.*\)/,'').trim();
      if (!suffix || !unit || normalizeUnit(suffix)===normalizeUnit(unit)) return Number(known[1]);
    }
    const day = inp.match(/^Day\s+(\d+)$/i);
    if(day) return +day[1];
    const duration=inp.match(/^(\d+(?:\.\d+)?)\s*min$/i);
    if(duration) return +duration[1];
    if(/^start$/i.test(inp)) return 0;
    return null;
  }
  const SPECIFIC_AXES={
    'pencil-eraser-battle':['Eraser type','Mean graphite darkness (0–5)'],
    'sticky-tape-showdown':['Tape type','Mean load held (coins)'],
    'pinecone-weather-mystery':['Moisture condition','Mean pinecone diameter (mm)'],
    'rubber-band-stretch-lab':['Added coins','Mean extension (mm)'],
    'sandcastle-challenge':['Water added (mL)','Mean supported load (coins)'],
    'celery-color-lab':['Elapsed time (minutes)','Mean visible dye distance (mm)'],
    'homemade-salad-dressing-lab':['Emulsifier ingredient','Mean separation time (s)'],
    'orange-juice-challenge':['Orange variety','Mean juice yield (mL/g)'],
    'settling-soil-showdown':['Sediment type','Mean settling time (s)'],
    'the-tipping-point':['Base width (cm)','Mean tipping angle (°)'],
    'sand-mountain-mystery':['Grain-size grade','Mean angle of repose (°)'],
    'shopping-bag-challenge':['Handle attachment design','Mean supported load (coins)'],
    'paper-funnel-challenge':['Outlet diameter (mm)','Mean flow time (s)'],
    'knot-strength-challenge':['Knot type','Mean load at first slip (coins)'],
    'siphon-tube-diameter':['Tubing inside diameter (mm)','Mean transfer rate (mL/s)'],
    'pulley-supporting-rope':['Supporting rope arrangement','Mean pulling force (N)'],
    'natural-dye-washfastness':['Dye source','Mean color retention (%)'],
    'homemade-glue-bond':['Glue formula','Mean supported mass (g)'],
    'bottle-water-clock-consistency':['Outlet diameter (mm)','Mean absolute timing error (s)'],
    'roller-diameter-force':['Roller diameter (cm)','Mean steady pulling force (N)'],
    'weaving-thread-spacing':['Warp spacing (mm)','Mean supported mass (g)'],
    'mechanical-motion-machine':['Shaft angle (°)','Mean follower height (mm)'],
    'gravity-marble-sorter':['Ramp angle (°)','Mean sorting accuracy (%)'],
    'working-canal-lock':['Inlet opening height (mm)','Mean finished equalization time (s)'],
    'hand-powered-conveyor-belt':['Belt tension setting','Largest reliable load (# blocks)']
  };
  const safeMean = vals => vals.length ? vals.reduce((a,b)=>a+b,0)/vals.length : null;
  const definition = p => WORKSHOP_GRAPH_PLANS[p.id] || [0,0,[1]];
  function initialGraph(project) {
    const [base,x,ys,mode,group] = definition(project);
    const type = mode==='table'?'spectrum': /^(?:two )?(?:line graph|line graphs)|^Because wing|^Bar graph or line graph: soap amount|^Line graph or scatterplot/i.test(project.graph) || /line graph:/.test(project.graph)&&!/^Bar graph/.test(project.graph) ? 'line' : /^Scatter ?plot/i.test(project.graph)?'scatter':'bar';
    return {table:base,x,ys:[...ys],mode:mode==='t'?'transpose':'columns',group:mode==='g'||group==='g',transform:mode==='loss'?'loss':'raw',type:mode==='t'?'line':type, combine:project.id==='mechanical-motion-machine'?'series':project.id==='ice-cream-salt'?'mean':'separate',title:project.title,xLabel:'',yLabel:'',colors:COLORS.slice(),legend:true};
  }
  const rowsFor = t => t.rows.map(r=>[text(r),...t.cols.slice(1).map(()=> '')]);
  const makeTables = p => p.tables.map((t,i)=>({base:i,label:'',rows:rowsFor(t)}));
  function buildState(p) {
    return {v:1,tables:makeTables(p),config:initialGraph(p),notes:'',answers:{},step:1};
  }
  function validState(s,p) {
    if (!s || typeof s!=='object') return false;
    if (!Object.keys(s).length) return true;
    if(Object.keys(s).some(k=>!['v','tables','config','notes','answers','step'].includes(k)))return false;
    if(s.v!==1 || !Array.isArray(s.tables) || s.tables.length<p.tables.length || s.tables.length>MAX_TABLES ||
      typeof s.notes!=='string' || s.notes.length>6000 || !s.config || !s.answers || typeof s.answers!=='object') return false;
    let required=new Set();
    for(const t of s.tables){
      if(Object.keys(t).some(k=>!['base','label','rows'].includes(k)))return false;
      if(!Number.isInteger(t.base)||!p.tables[t.base]||typeof t.label!=='string'||t.label.length>80||!Array.isArray(t.rows)||t.rows.length>MAX_ROWS||!t.rows.length) return false;
      required.add(t.base);
      if(t.rows.some(r=>!Array.isArray(r)||r.length!==p.tables[t.base].cols.length||r.some(c=>typeof c!=='string'||c.length>CELL_MAX))) return false;
    }
    if(required.size!==p.tables.length) return false;
    const c=s.config;
    if(Object.keys(c).some(k=>!['table','x','ys','mode','group','transform','type','combine','title','xLabel','yLabel','colors','legend'].includes(k)))return false;
    if(!Number.isInteger(c.table)||!s.tables[c.table]||!Number.isInteger(c.x)||!Array.isArray(c.ys)||c.ys.length>8||!KINDS.includes(c.type)||!['columns','transpose'].includes(c.mode))return false;
    const cc=p.tables[s.tables[c.table].base].cols;
    if(!['separate','series','mean'].includes(c.combine??'separate')||!['raw','loss'].includes(c.transform)||typeof c.legend!=='boolean'||typeof c.group!=='boolean'||!Number.isInteger(s.step)||s.step<1||s.step>3||c.colors?.length!==8)return false;
    if(c.x<0||c.x>=cc.length||c.ys.some(i=>!Number.isInteger(i)||i<0||i>=cc.length))return false;
    if(!['title','xLabel','yLabel'].every(k=>typeof c[k]==='string'&&c[k].length<=180)||!Array.isArray(c.colors)||c.colors.some(v=>!/^#[0-9a-f]{6}$/i.test(v)))return false;
    if (Object.keys(s.answers).some(k=>!/^\d+$/.test(k))||Object.values(s.answers).some(v=>typeof v!=='string'||v.length>3000)) return false;
    return true;
  }
  const trialLike = c => /(?:\b(?:trial|run|throw|round|pluck|drop|tap|launch|fruit|bridge|cup|dish|plant|crystal|straw|diameter|height|distance|depth)\s*\d+\b|\b(?:trial|run)\s*\d+:|\b(?:Day|Test)\s*\d+\s*(?:rise|drop)|(?:left|right) lung trial)/i.test(c) && !/notes|consistency|\b(✓|✗)\b|success|or stuck/i.test(c);
  function deriveRow(p, table, row) {
    const cols=p.tables[table.base].cols, out={};
    const value=(i)=>out[i]&&!out[i].complete?null:(out[i]?.number ?? number(row[i],actualUnit(cols[i])));
    const set=(idx,vals,fn,formula,needsAll=true)=>{
      if(idx<1 || idx>=cols.length) return;
      const ns=vals.map(x=>typeof x==='number'? x : x&&Number.isInteger(x.off)&&x.off<cols.length?value(x.off):null);
      const valid=ns.filter(x=>x!==null), complete=valid.length===ns.length;
      if(!valid.length&&!vals.some(x=>x&&Number.isInteger(x.off)&&(text(row[x.off]).trim()||out[x.off])))return;
      let result=complete||!needsAll?fn(valid):null;
      if(result!==null&&!Number.isFinite(result))result=null;
      out[idx]={number:result,formula,input:ns.map(x=>x===null?'missing/qualified':fmt(x)),count:valid.length,total:ns.length,complete};
    };
    const indexed=cols.map((_,i)=>({off:i}));
    // Automatic mean only for a verified set of repeated columns preceding
    // a named average/mean. Match units when present to prevent mixing.
    for(let i=1;i<cols.length;i++){
      if(!/^(?:average|mean)\b/i.test(cols[i]) || /percent|mass \(g\)|\bper beat\b|lowest|of successful|width \(cm\)/i.test(cols[i])&&p.id!=='lung-model'&&p.id!=='shadow-size-distance') continue;
      const u=actualUnit(cols[i]);
      let candidates=cols.map((c,j)=>j>0&&j<i&&trialLike(c)&&(actualUnit(c)===u||!actualUnit(c)||!u)?j:-1).filter(j=>j>0);
      if(p.id==='glacier-erosion'&&table.base===0) candidates=[2,3,4];
      if(p.id==='shadow-size-distance'&&i===5)candidates=[];
      if(p.id==='crystal-growth-cooling') candidates=[1,2,3,4,5];
      if(p.id==='crater-drop-height'&&table.base===0) candidates=[1,2];
      if(p.id==='working-canal-lock'&&table.base===0) candidates=[1,2,3];
      if(p.id==='mars-rover-wheels'||p.id==='weather-station'||p.id==='light-spectrometer')candidates=[];
      if(candidates.length>=2) set(i,candidates.map(j=>indexed[j]),safeMean,'Add the comparable readings, then divide by the number of completed readings. We wait for all listed trials before plotting the average.');
    }
    // Derived fields asked for in original procedures, independently of the
    // generic mean helper above. All use exact readings and explicit units.
    const sub=(target,a,b)=>set(target,[indexed[a],indexed[b]],v=>v[0]-v[1],cols[a]+' − '+cols[b]);
    const frac=(target,a,b,mult=100)=>set(target,[indexed[a],indexed[b]],v=>v[1]===0?null:v[0]/v[1]*mult,cols[a]+' ÷ '+cols[b]+(mult===100?' × 100':''));
    if(table.base===0){
      if(p.id==='paper-towel-absorbency')sub(3,2,1);
      if(p.id==='soil-erosion-ground-cover')sub(3,2,1);
      if(p.id==='plant-transpiration-bags')sub(4,3,2);
      if(['potato-osmosis','gummy-bear-salt','shell-free-egg-osmosis','chalk-weathering'].includes(p.id)){ if(p.id==='chalk-weathering')sub(3,1,2); else sub(3,2,1); frac(4,3,1); }
      if(p.id==='green-roof-model')set(3,[indexed[2]],v=>v[0]/500*100,'Runoff (mL) ÷ 500 mL × 100');
      if(p.id==='surface-color-warming')sub(6,5,1);
      if(p.id==='parachute-size')set(1,[indexed[0]],v=>v[0]*v[0],'Side length × side length');
      if(p.id==='pendulum-length')set(5,[indexed[4]],v=>v[0]/10,'Average time for 10 swings ÷ 10');
      if(p.id==='walking-water-bridges')set(5,[indexed[4]],v=>v[0]/2,'Average water collected (mL) ÷ 2 hours');
      if(p.id==='cup-telephone-strings')set(5,[indexed[4]],v=>v[0]/20*100,'Average words understood ÷ 20 words × 100');
      if(p.id==='soil-pore-space')set(5,[indexed[4]],v=>v[0]/200*100,'Average water (mL) ÷ 200 mL × 100');
      if(p.id==='salt-seed-germination')set(8,[indexed[7]],v=>v[0]/20*100,'Day 7 sprouted ÷ 20 seeds × 100');
      if(p.id==='gravity-marble-sorter')set(5,[indexed[1],indexed[2],indexed[3],indexed[4]],v=>v.reduce((a,b)=>a+b,0)>0&&v.every(n=>n>=0&&Number.isInteger(n))?(v[0]+v[1])/v.reduce((a,b)=>a+b,0)*100:null,'(Correct small + correct large) ÷ (correct small + correct large + wrong bin + stuck/escaped) × 100');
      if(p.id==='mars-rover-wheels'){
        const vals=row.slice(2,7), valid=vals.map(v=>number(v,'s')).filter(v=>v!==null), finished=vals.filter(v=>number(v,'s')!==null||/^stuck$/i.test(v.trim())).length;
        if(finished) out[7]={number:finished===5?valid.length:null,formula:'Count successfully completed runs out of five attempts.',input:vals,count:finished,total:5,complete:finished===5};
        if(valid.length)out[8]={number:finished===5?safeMean(valid):null,formula:'Add only successful crossing times, then divide by number of successful runs.',input:vals,count:valid.length,total:5,complete:finished===5};
      }
    }
    if(p.id==='domino-chain'&&table.base===1)frac(3,1,2,1);
    if(['marble-coaster-loop','magnetic-maze'].includes(p.id)&&table.base===(p.id==='marble-coaster-loop'?1:0)){
      const start=p.id==='marble-coaster-loop'?1:2,end=p.id==='marble-coaster-loop'?6:5,target=end;
      const codes=row.slice(start,end).map(v=>/^(?:✓|success|yes|pass)(?:\s|$|,)/i.test(v.trim())?1:/^(?:✗|x|miss|no|fail)(?:\s|$|,)/i.test(v.trim())?0:null);
      if(codes.some(v=>v!==null))out[target]={number:codes.every(v=>v!==null)?codes.reduce((s,v)=>s+v,0):null,formula:'Count successful trials (✓ / success / yes). Missing or unclear attempts are not failures.',input:row.slice(start,end),count:codes.filter(v=>v!==null).length,total:codes.length,complete:codes.every(v=>v!==null)};
    }
    // Validate the named mean for censored times even if unit text differs.
    if(p.id==='working-canal-lock'&&table.base===0){const nums=row.slice(1,4).map(v=>number(v,'s'));if(nums.some(v=>v!==null)||row.slice(1,4).some(Boolean))out[4]={number:nums.every(v=>v!==null)?safeMean(nums):null,formula:'(Trial 1 + Trial 2 + Trial 3) ÷ 3 only when all finished. Values >180 s stay qualified.',input:row.slice(1,4),count:nums.filter(v=>v!==null).length,total:3,complete:nums.every(v=>v!==null)};}
    return out;
  }
  function groupName(project,label){
    let s=text(label).trim();
    if(project.id==='shell-free-egg-osmosis'){ if(/water/i.test(s))return 'Plain water';if(/sugar/i.test(s))return 'Sugar solution'; }
    if(project.id==='plant-transpiration-bags'){if(/sun/i.test(s))return 'Sun';if(/shade/i.test(s))return 'Shade';if(/empty/i.test(s))return 'Empty control';}
    return s.replace(/\s*[–—-]\s*(?:(?:trial|model|plant|cup|rain|slice|bottle|piece)\s*)?\d+$/i,'').trim();
  }
  // Project-specific links between measurement and summary tables. Derived
  // entries only appear if all rows for the matching condition are exact.
  const CROSS={
    'paper-towel-absorbency':[[1,3]],
    'shell-free-egg-osmosis':[[1,4]], 'gummy-bear-salt':[[1,4]], 'potato-osmosis':[[1,4]],
    'crater-drop-height':[[1,3]], 'bath-bomb-fizz':[[1,2],[2,4]],
    'candy-color-race':[[1,1],[2,2]], 'chalk-weathering':[[1,4]],
    'glacier-erosion':[[1,1],[2,5]], 'green-roof-model':[[1,1],[2,2]],
    'plant-transpiration-bags':[[1,4]]
  };
  function calcAll(p,s){
    const all=s.tables.map(t=>t.rows.map(r=>deriveRow(p,t,r)));
    if(CROSS[p.id]){
      const first=s.tables.findIndex(t=>t.base===0), second=s.tables.findIndex(t=>t.base===1);
      if(first>=0&&second>=0){
        const raw=s.tables[first].rows, sum=s.tables[second].rows, header=p.tables[0].cols;
        for(let i=0;i<sum.length;i++){
          const label=groupName(p,sum[i][0]).toLowerCase();
          if(!label)continue;
          const indices=raw.map((r,j)=>groupName(p,r[0]).toLowerCase()===label?j:-1).filter(i=>i>=0);
          if(!indices.length)continue;
          for(const [dest,src] of CROSS[p.id]){
            const vals=indices.map(j=>resolved(raw[j],src,header,all[first][j]));
            if(!vals.some(v=>v!==null))continue;
            all[second][i][dest]={number:vals.every(v=>v!==null)?safeMean(vals):null,formula:'Average the matching measurements for '+sum[i][0]+' only.',input:vals.map(v=>v===null?'missing/qualified':fmt(v)),count:vals.filter(v=>v!==null).length,total:vals.length,complete:vals.every(v=>v!==null)};
          }
        }
      }
    }
    return all;
  }
  function resolved(row,i,cols,derived){
    // A populated, raw value is never changed. If this is a calculated
    // column with visible incomplete/censored inputs, the graph waits.
    const d=derived&&derived[i];
    if(d && !d.complete)return null;
    if(row[i].trim()) return number(row[i],actualUnit(cols[i]));
    return d?.number ?? null;
  }
  function graphModel(p,s,derived=calcAll(p,s)){
    const c=s.config,t=s.tables[c.table]||s.tables[0],ti=s.tables.indexOf(t),col=p.tables[t.base].cols;
    if(c.type==='spectrum'&&p.id==='light-spectrometer'){
      const spectrumRows=[],omitted=[],palette={red:'#d94136',orange:'#e68c30',yellow:'#d9bf28',green:'#29894c',blue:'#346fce',cyan:'#2ca6b5',violet:'#7650b6',purple:'#8044ac',indigo:'#4b4aa0',white:'#ffffff'};
      for(const r of t.rows){if(!r[0].trim())continue;const colors=r[2].split(/[;,]/).map(x=>x.trim().toLowerCase()).filter(Boolean),positions=r[6].split(/[;,]/).map(x=>number(x.trim(),'mm'));
        if(colors.length&&colors.length===positions.length&&colors.every(x=>palette[x])&&positions.every(x=>x!==null)){spectrumRows.push({label:r[0],bands:colors.map((name,i)=>({name,color:palette[name],position:positions[i]}))});}
        else if(r.slice(1).some(Boolean))omitted.push(r[0]+': use comma-separated measured band positions (mm) and matching color names, or keep observations as a table.');
      }
      const values=spectrumRows.flatMap(row=>row.bands.map(b=>b.position));
      return {type:'spectrum',title:c.title||p.title,xLabel:c.xLabel||'Measured band position (mm)',yLabel:c.yLabel||'Light source',spectrumRows,series:[],xs:[],nums:[],numeric:true,values,omitted,warnings:omitted.length?omitted:['Enter matching measured positions and color names for observed bands. A continuous spectrum without measured positions remains a qualitative observation.'],table:t,cols:col};
    }
    const filtered=c.ys.filter(j=>j!==c.x&&j>=0&&j<col.length).slice(0,8);
    let xs=[],series=[],omitted=[],warnings=[];
    const read=(r,j)=>resolved(t.rows[r],j,col,derived[ti][r]);
    if(c.mode==='transpose'){
      xs=filtered.map(j=>col[j]); 
      const groups=new Map();
      t.rows.forEach((r,i)=>{if(!r[c.x].trim()) return;const name=c.group?groupName(p,r[c.x]):r[c.x];if(!groups.has(name))groups.set(name,[]);groups.get(name).push(i);});
      const displayed=[...groups.entries()].slice(0,8);
      if(groups.size>8)warnings.push('Showing the first 8 labeled series. Use separate table copies or a smaller graph to keep it readable.');
      series=displayed.map(([name,inds],i)=>({name,color:c.colors[i]||COLORS[i],values:filtered.map(j=>{const vals=inds.map(r=>read(r,j));const valid=vals.filter(v=>v!==null);if(valid.length!==vals.length){omitted.push(name+' / '+col[j]);return null;}return safeMean(valid);})}));
      if(groups.size===0)warnings.push('Enter row labels before plotting measurements.');
    } else if(c.group){
      const groups=new Map();
      t.rows.forEach((r,i)=>{if(!r[c.x].trim())return;const name=groupName(p,r[c.x]);if(!groups.has(name))groups.set(name,[]);groups.get(name).push(i);});
      xs=[...groups.keys()];
      series=filtered.map((j,i)=>({name:col[j],color:c.colors[i]||COLORS[i],values:[...groups.entries()].map(([name,inds])=>{const vals=inds.map(r=>read(r,j));if(vals.some(v=>v===null)){omitted.push(name+' / '+col[j]);return null;}return safeMean(vals);})}));
    } else{
      const indices=t.rows.map((r,i)=>r[c.x].trim()?i:-1).filter(i=>i>=0);
      if(t.rows.some(r=>!r[c.x].trim()&&r.some((v,j)=>j!==c.x&&v.trim())))warnings.push('Rows without a horizontal-axis label are not plotted.');
      xs=indices.map(i=>t.rows[i][c.x]);
      series=filtered.map((j,i)=>({name:col[j],color:c.colors[i]||COLORS[i],values:indices.map(r=>{const value=read(r,j);if(value===null)omitted.push(t.rows[r][c.x]+' / '+col[j]+' ('+(t.rows[r][j]||'missing/incomplete')+')');return value;})}));
      if(c.transform==='loss'){
        series.forEach(a=>{const first=a.values[0];a.values=a.values.map(v=>first!==null&&v!==null?first-v:null);a.name+=' water lost (g)';});
        warnings.push('Water lost = the first recorded mass − each later mass. Enter the day 0 mass first.');
      }
    }
    if(c.mode==='columns'&&c.combine&&c.combine!=='separate'&&s.tables.filter(a=>a.base===t.base).length>1){
      const copies=s.tables.map((a,i)=>a.base===t.base?i:-1).filter(i=>i>=0), selectedRows=copies.map(i=>s.tables[i].rows);
      const allLabels=[...new Set(selectedRows.flatMap(rows=>rows.map(r=>r[c.x].trim()).filter(Boolean)))];
      function val(i,label,j){const ri=s.tables[i].rows.findIndex(r=>r[c.x].trim()===label);return ri<0?null:resolved(s.tables[i].rows[ri],j,col,derived[i][ri]);}
      xs=allLabels;omitted=[];
      if(c.combine==='series'&&filtered.length===1){
        if(copies.length>8)warnings.push('Only the first eight matching table copies are displayed.');
        series=copies.slice(0,8).map((i,j)=>({name:s.tables[i].label||p.tables[s.tables[i].base].title,color:c.colors[j]||COLORS[j],values:allLabels.map(x=>{const v=val(i,x,filtered[0]);if(v===null)omitted.push((s.tables[i].label||'Original')+' / '+x);return v;})}));
        warnings.push('Each named table copy appears as its own series. Match the same measured axis labels to compare them.');
      }else if(c.combine==='mean'){
        series=filtered.map((j,k)=>({name:col[j],color:c.colors[k]||COLORS[k],values:allLabels.map(x=>{const vals=copies.map(i=>val(i,x,j));if(vals.some(v=>v===null)){omitted.push(x+' / '+col[j]);return null;}return safeMean(vals);})}));
        warnings.push('Each plotted average includes all '+copies.length+' matching table copies. Confirm these are comparable repeated trials.');
      }else{series=[];warnings.push('Select exactly one measurement for a separate series per matching table copy.');}
    }
    if(c.mode!=='transpose'&&series.length>1){
      const units=filtered.map(j=>normalizeUnit(actualUnit(col[j])));
      if(units.some(u=>!u)) warnings.push('Confirm the selected series have the same measurement meaning and units. Distinct measurements should use separate graphs.');
      if(new Set(units).size>1){
        warnings.push('The selected measurements have different units. Plot one unit at a time or use a data table.');
        if(c.type!=='table')series=[];
      }
    }
    const plan=definition(p),onSuggestedAxes=t.base===plan[0]&&c.x===plan[1]&&c.ys.length===plan[2].length&&c.ys.every((v,i)=>v===plan[2][i]);
    const customAxes=onSuggestedAxes?SPECIFIC_AXES[p.id]:null;
    const xDefault=customAxes?customAxes[0]:c.mode==='transpose'?'Observation time':col[c.x]||'Condition';
    let xUnit=c.mode==='transpose'?'':actualUnit(customAxes?customAxes[0]:col[c.x]);
    if(!xUnit&&p.id==='rubber-band-stretch-lab')xUnit='coins';
    const nums=xs.map(x=>numericX(x,xUnit,true)), numeric=xs.length>0&&nums.every(v=>v!==null);
    if(c.type==='scatter'&&!numeric)warnings.push('Scatterplots require two measured numeric variables. Enter numeric horizontal-axis values or choose a bar graph.');
    if(c.type==='line'&&!numeric)warnings.push('These are category labels, shown in the table order with equal spacing. Choose numerical time/amount values when intervals differ.');
    if(c.type==='bar'&&series.length>1)warnings.push('Multiple series are shown as grouped bars; keep units comparable.');
    if(xs.length>40)warnings.push('This graph shows every labeled row; the preview scrolls to keep labels readable.');
    if(c.mode==='transpose'&&p.id==='soil-type-plant-growth')warnings.push('Week 1 #1 through Week 4 #2 are ordered observations, not exact dates. Enter dates in a separate table if intervals differ.');
    if(omitted.length)warnings.push(omitted.length+' selected observation'+(omitted.length===1?' is':'s are')+' blank, qualified, nonnumeric or incomplete. These are not plotted as exact numbers.');
    return {xs,nums,numeric,series,omitted,warnings,title:c.title||p.title,xLabel:c.xLabel||xDefault,yLabel:c.yLabel||(customAxes?customAxes[1]:c.transform==='loss'?'Water lost (g)':c.mode==='transpose'?p.tables[t.base].title:series.length===1?series[0].name:'Measurement'+(actualUnit(col[filtered[0]]||'')?' ('+actualUnit(col[filtered[0]])+')':'')),type:c.type,legend:c.legend,table:t,cols:col,values:series.flatMap(a=>a.values).filter(v=>v!==null),selected:filtered};
  }
  function calculateCompare(values) {
    const exact=values.map(v=>number(v)).filter(v=>v!==null);
    if(!exact.length)return null;
    const total=exact.reduce((a,b)=>a+b,0),min=Math.min(...exact),max=Math.max(...exact);
    return {count:exact.length,expected:values.length,mean:total/exact.length,total,min,max,range:max-min,difference:exact.length===2?exact[1]-exact[0]:null,percentChange:exact.length===2&&exact[0]>0?(exact[1]-exact[0])/exact[0]*100:null};
  }
  function csvCell(v){
    let s=text(v);
    // Exact numbers, including negative measurements, are safe; all
    // spreadsheet-formula prefixes in text cells get a literal apostrophe.
    if(parseReading(s).kind!=='number'&&/^\s*[=+\-@\t\r\n]/.test(s))s="'"+s;
    return '"'+s.replace(/"/g,'""')+'"';
  }
  function tableCSV(p,s,i,withDerived=false){
    const t=s.tables[i],cols=p.tables[t.base].cols,derived=calcAll(p,s)[i];
    const dc=cols.map((_,j)=>j).filter(j=>derived.some(d=>d[j]));
    const rows=[withDerived?[...cols,...dc.map(j=>cols[j]+' (calculated; see raw reading)')]:cols,...t.rows.map((r,j)=>withDerived?[...r,...dc.map(i=>derived[j][i]?.number!=null?fmt(derived[j][i].number):'')]:r)];
    return '\uFEFF'+rows.map(r=>r.map(csvCell).join(',')).join('\r\n');
  }
  W.dataMath={parseReading,numericX,calculateCompare,deriveRow,calcAll,graphModel,initialGraph,makeTables,buildState,validState,tableCSV,definition,fmt};

  /* Canvas is rendered in CSS pixels at 2× native resolution for export.
     Numeric axes are proportional, and missing readings break line paths. */
  function graphCanvas(model,practice=false) {
    const c=document.createElement('canvas'), byNum=model.type==='line'||model.type==='scatter';
    const sorted=model.xs.map((_,i)=>i);
    if(byNum&&model.numeric)sorted.sort((a,b)=>model.nums[a]-model.nums[b]||a-b);
    const w=byNum&&model.numeric?1020:Math.max(1020,Math.min(4200,model.xs.length*94+132));
    const h=680+(model.legend&&model.series.length>4?38:0);
    c.width=w*2;c.height=h*2;c.style.width=w+'px';c.style.maxWidth='100%';
    c.role='img'; c.setAttribute('aria-label',model.title+' — graph preview. Exact plotted readings are provided below.');
    const g=c.getContext('2d');g.scale(2,2);
    g.fillStyle='#fff';g.fillRect(0,0,w,h);
    const ink='#203b32',muted='#52645b';
    g.fillStyle='#f6faf8';g.fillRect(0,0,w,9);g.fillStyle='#d3a834';g.fillRect(0,0,155,9);
    function wrap(s,maxWidth,maxLines=3){
      const words=text(s).split(/\s+/),ls=[];let line='';
      for(let word of words){ if(g.measureText(word).width>maxWidth){if(line){ls.push(line);line='';}while(word.length&&g.measureText(word).width>maxWidth){let n=word.length;while(n>1&&g.measureText(word.slice(0,n)).width>maxWidth)n--;ls.push(word.slice(0,n));word=word.slice(n);}line=word;continue;}let next=line?line+' '+word:word;if(g.measureText(next).width>maxWidth&&line){ls.push(line);line=word;}else line=next; }
      if(line)ls.push(line);if(ls.length>maxLines){ls.splice(maxLines);let a=ls[maxLines-1];while(a.length>1&&g.measureText(a+'…').width>maxWidth)a=a.slice(0,-1);ls[maxLines-1]=a+'…';}return ls;
    }
    g.font='bold 29px Arial, sans-serif';g.fillStyle=ink;g.textAlign='center';g.textBaseline='top';
    const title=wrap(model.title,w-80,2);title.forEach((l,i)=>g.fillText(l,w/2,24+i*34));
    let yLegend=title.length*34+35;
    if(practice){g.font='bold 18px Arial, sans-serif';g.fillStyle='#a02c25';g.fillText('SAMPLE DATA — NOT YOUR EXPERIMENT', w/2,yLegend);yLegend+=29;}
    const showLegend=(model.legend||model.series.length>1)&&model.series.length>1;
    if(showLegend){
      g.font='bold 15px Arial, sans-serif';g.textAlign='left';let x=96,y=yLegend;
      for(const s of model.series){const name=wrap(s.name,220,1)[0]||'Measurement';let block=g.measureText(name).width+38;if(x+block>w-32){x=96;y+=24;}g.fillStyle=s.color;g.fillRect(x,y+3,13,13);g.fillStyle=ink;g.fillText(name,x+20,y);x+=block;}
      yLegend=y+30;
    }
    const plot={l:120,r:w-42,t:Math.max(yLegend+10,99),b:h-155};
    if(model.type==='spectrum'&&model.values.length){
      const min=Math.min(...model.values,0),max=Math.max(...model.values,1),px=v=>plot.l+(v-min)/(max-min)*(plot.r-plot.l);
      g.font='15px Arial';g.textBaseline='middle';g.textAlign='right';g.strokeStyle='#dce7df';
      const spacing=(plot.b-plot.t)/Math.max(1,model.spectrumRows.length);
      model.spectrumRows.forEach((row,i)=>{const y=plot.t+spacing*(i+.5);g.fillStyle='#203b32';g.fillText(wrap(row.label,104,1)[0],plot.l-10,y);g.fillStyle='#17251f';g.fillRect(plot.l,y-13,plot.r-plot.l,26);
        row.bands.forEach(b=>{g.fillStyle=b.color;g.fillRect(px(b.position)-3,y-13,6,26);});});
      g.strokeStyle=ink;g.lineWidth=2;g.beginPath();g.moveTo(plot.l,plot.b);g.lineTo(plot.r,plot.b);g.stroke();g.fillStyle=ink;g.textAlign='center';g.textBaseline='top';
      for(let i=0;i<=5;i++){const v=min+(max-min)*i/5,x=px(v);g.fillText(fmt(v),x,plot.b+13);}
      g.font='bold 19px Arial';g.fillText(model.xLabel,(plot.l+plot.r)/2,h-54);g.font='14px Arial';g.fillText('Only explicitly recorded bands are plotted; marker width is illustrative.',w/2,h-20);return c;
    }
    if(!model.values.length||(model.type==='scatter'&&!model.numeric)||model.type==='table'){
      g.fillStyle='#edf5f0';g.fillRect(plot.l,plot.t,plot.r-plot.l,plot.b-plot.t);
      g.strokeStyle='#c6dfd0';g.setLineDash([7,7]);g.strokeRect(plot.l,plot.t,plot.r-plot.l,plot.b-plot.t);g.setLineDash([]);
      g.fillStyle=muted;g.font='bold 23px Arial';g.textAlign='center';
      const explain=model.type==='spectrum'?'Record matching observed colors and exact measured band positions.':model.type==='table'?'Use the data table below for these observations.':model.type==='scatter'&&!model.numeric?'Choose measured numerical values for both axes.':'Enter your real measurements to see your graph.';
      wrap(explain,plot.r-plot.l-30,3).forEach((l,i)=>g.fillText(l,(plot.l+plot.r)/2,(plot.t+plot.b)/2-30+i*30));
      return c;
    }
    let ymin=Math.min(0,...model.values), ymax=Math.max(0,...model.values);
    if(ymin===ymax){if(ymin===0)ymax=1;else {ymin-=Math.abs(ymin)*.1;ymax+=Math.abs(ymax)*.1;}}
    const tickStep=range=>{let s=range/5,p=Math.pow(10,Math.floor(Math.log10(s)));return p*(s/p<=1?1:s/p<=2?2:s/p<=5?5:10);};
    let dy=tickStep(ymax-ymin);if(!Number.isFinite(dy)||dy<=0)dy=1;
    ymin=Math.floor(ymin/dy)*dy;ymax=Math.ceil(ymax/dy)*dy;if(ymin===ymax)ymax=ymin+dy;
    if(/accuracy/i.test(model.yLabel)&&model.values.every(v=>v>=0&&v<=100)){ymin=0;ymax=100;dy=20;}
    const py=v=>plot.b-(v-ymin)/(ymax-ymin)*(plot.b-plot.t), categorySpan=(plot.r-plot.l)/Math.max(1,model.xs.length);
    const xMin=Math.min(...model.nums.filter(n=>n!==null)),xMax=Math.max(...model.nums.filter(n=>n!==null));
    const px=i=>byNum&&model.numeric?(xMax===xMin?(plot.l+plot.r)/2:plot.l+((model.nums[i]-xMin)/(xMax-xMin))*(plot.r-plot.l)):plot.l+categorySpan*(i+.5);
    g.font='15px Arial';g.textAlign='right';g.textBaseline='middle';
    for(let k=0;k<=12;k++){const v=ymin+dy*k;if(v>ymax+dy/1000)break;const y=py(v);g.strokeStyle=Math.abs(v)<dy/1000?'#7c9287':'#dee8e2';g.lineWidth=Math.abs(v)<dy/1000?2:1;g.beginPath();g.moveTo(plot.l,y);g.lineTo(plot.r,y);g.stroke();g.fillStyle=ink;g.fillText(fmt(Math.abs(v)<dy/1000?0:v),plot.l-12,y);}
    g.strokeStyle=ink;g.lineWidth=2;g.beginPath();g.moveTo(plot.l,plot.t);g.lineTo(plot.l,plot.b);g.lineTo(plot.r,plot.b);g.stroke();
    if(model.type==='bar'||model.type==='grouped'){
      const barW=Math.min(70,categorySpan*.76/Math.max(1,model.series.length));
      model.series.forEach((s,j)=>s.values.forEach((v,i)=>{
        if(v===null) return;
        const a=px(i)+(j-(model.series.length-1)/2)*barW, y=py(v),y0=py(0);
        const grd=g.createLinearGradient(a-barW/2,0,a+barW/2,0);grd.addColorStop(0,s.color);grd.addColorStop(1,s.color);
        g.fillStyle=grd;g.fillRect(a-barW*.45,Math.min(y,y0),barW*.9,Math.max(2,Math.abs(y0-y)));
      }));
    }else{
      model.series.forEach(s=>{
        g.strokeStyle=s.color;g.fillStyle=s.color;g.lineWidth=3.2;
        if(model.type==='line'){g.beginPath();let active=false;for(const i of sorted){const v=s.values[i];if(v===null){active=false;continue;}if(active)g.lineTo(px(i),py(v));else g.moveTo(px(i),py(v));active=true;}g.stroke();}
        for(const i of sorted){const v=s.values[i];if(v===null)continue;g.beginPath();g.arc(px(i),py(v),5,0,Math.PI*2);g.fill();g.strokeStyle='#fff';g.lineWidth=1.3;g.stroke();g.strokeStyle=s.color;g.lineWidth=3.2;}
      });
    }
    g.fillStyle=ink;g.font='15px Arial';g.textAlign='center';g.textBaseline='top';
    if(byNum&&model.numeric){
      const xd=xMax-xMin;
      if(xd===0){g.fillText(fmt(xMin),px(0),plot.b+12);}
      else {const step=tickStep(xd),first=Math.ceil(xMin/step)*step;let printed=0;for(let z=0;z<15;z++){const n=first+step*z;if(n>xMax+step/1000)break;const x=plot.l+(n-xMin)/xd*(plot.r-plot.l);g.strokeStyle='#dce6e1';g.lineWidth=1;g.beginPath();g.moveTo(x,plot.b);g.lineTo(x,plot.b+5);g.stroke();g.fillText(fmt(n),x,plot.b+12);printed++;}if(!printed){g.fillText(fmt(xMin),plot.l,plot.b+12);g.fillText(fmt(xMax),plot.r,plot.b+12);}}
    }else model.xs.forEach((label,i)=>{g.textAlign='center';wrap(label,categorySpan-5,5).forEach((l,j)=>g.fillText(l,px(i),plot.b+8+17*j));});
    g.font='bold 19px Arial';g.textAlign='center';wrap(model.xLabel,plot.r-plot.l,2).forEach((l,i)=>g.fillText(l,(plot.l+plot.r)/2,h-58+i*21));
    g.save();g.translate(26,(plot.t+plot.b)/2);g.rotate(-Math.PI/2);wrap(model.yLabel,plot.b-plot.t,2).forEach((l,i)=>g.fillText(l,0,i*20));g.restore();
    if(model.omitted.length){g.font='bold 13px Arial';g.fillStyle='#946512';g.textAlign='center';g.fillText(model.omitted.length+' missing/qualified point'+(model.omitted.length===1?'':'s')+' omitted — see values table',w/2,h-16);}
    return c;
  }

  const practiceProject={
    id:'paper-towel-absorbency',title:'Practice · absorbency (fictional)',question:'Which imaginary towel holds the most water?',independent:'Towel type',dependent:'Water absorbed (g)',repeat:'Three fictional practice trials.',graph:'Bar graph: towel type versus average fictional water absorbed (g).',
    tables:[{title:'Fictional example measurements',cols:['Towel type & trial','Dry mass (g)','Wet mass (g)','Water absorbed (g)'],rows:['A – trial 1','A – trial 2','A – trial 3','B – trial 1','B – trial 2','B – trial 3','C – trial 1','C – trial 2','C – trial 3']},{title:'Averages',cols:['Towel type','Average water absorbed (g)'],rows:['A','B','C']}],
    questions:['Which imaginary group has the greatest average?','How can you tell that repeated measurements are useful?']
  };
  function practiceState(){
    const state=buildState(practiceProject);
    [[2,6],[2,7],[2,6],[3,10],[3,9],[3,10],[1,3],[1,4],[1,3]].forEach((v,i)=>{state.tables[0].rows[i][1]=String(v[0]);state.tables[0].rows[i][2]=String(v[1]);});
    return state;
  }
  const art=`<svg class="wsd-lab-art" aria-hidden="true" viewBox="0 0 240 155" fill="none">
    <defs><linearGradient id="wd-wood" x1="0" x2="1"><stop stop-color="#d3aa66"/><stop offset="1" stop-color="#8e6337"/></linearGradient><linearGradient id="wd-paper" x2="0" y2="1"><stop stop-color="#fffef6"/><stop offset="1" stop-color="#f0dfb4"/></linearGradient></defs>
    <ellipse cx="125" cy="140" rx="105" ry="11" fill="#183c2c" opacity=".16"/><path d="M15 126h213l-10 13H26Z" fill="url(#wd-wood)" stroke="#825e36"/>
    <rect x="43" y="16" width="144" height="104" rx="6" fill="#85633d" stroke="#523e2e" stroke-width="2"/><rect x="50" y="22" width="130" height="91" rx="3" fill="#fdf8e8"/>
    <path d="M66 39v55h98M66 56h98M66 75h98" stroke="#c6d8c8" stroke-width="2"/><path d="M66 39v55h98" stroke="#315c44" stroke-width="2.4"/>
    <rect class="wsd-rise one" x="77" y="75" width="15" height="19" rx="2" fill="#599775"/><rect class="wsd-rise two" x="101" y="58" width="15" height="36" rx="2" fill="#e4ac40"/><rect class="wsd-rise three" x="125" y="44" width="15" height="50" rx="2" fill="#4c82af"/>
    <path d="m77 67 29-19 29-13 23 6" stroke="#385c47" stroke-width="2" stroke-linecap="round" stroke-dasharray="5 3"/><circle cx="77" cy="67" r="3" fill="#315c44"/><circle cx="106" cy="48" r="3" fill="#315c44"/><circle cx="135" cy="35" r="3" fill="#315c44"/>
    <g transform="translate(14 101) rotate(-8)"><rect x="0" y="0" width="62" height="35" rx="4" fill="#9e7443"/><rect x="5" y="3" width="52" height="27" rx="2" fill="url(#wd-paper)"/><path d="M12 11h39M12 18h39M12 25h39M27 7v22M40 7v22" stroke="#a8beb0"/></g>
    <g transform="translate(174 84)"><path d="M17 0h24v8h-4v10l13 28c3 7-4 11-10 11H16C9 57 6 52 9 46l12-28V8h-4Z" fill="#d4e7e1" stroke="#376b61" stroke-width="2"/><path d="M13 40h34l4 8c1 6-4 6-10 6H16c-5 0-8-4-6-8Z" fill="#66b59f"/><circle class="wsd-bubble" cx="28" cy="43" r="3" fill="#f3fff9"/><circle class="wsd-bubble b2" cx="39" cy="48" r="2" fill="#f3fff9"/><path d="M38 28h-8M42 35h-12" stroke="#376b61" stroke-width="1.5"/></g>
    <path d="m117 127 46-20 5 4-48 21-9 1Z" fill="#e9b33c" stroke="#a37d2d"/><path d="m112 133 6-5 2 4Z" fill="#3a4945"/>
  </svg>`;
  const inputRows=(s)=>s.tables.reduce((a,t)=>a+t.rows.reduce((z,r)=>z+r.slice(1).filter(v=>v.trim()).length,0),0);
  function render(ctx) {
    const root=ctx.root, E=ctx.escape, actualProject=ctx.project;
    if(!actualProject){root.innerHTML='<section class="ws-data"><p>Choose a science project above to open your real data tables.</p></section>';return;}
    if(!validState(ctx.state,actualProject)){
      // Do not destroy invalid restored state silently.
      root.innerHTML='<section class="ws-data"><h2>This saved workspace needs attention.</h2><p>It could not be read safely. Download a backup before starting over.</p><button data-act="raw-backup">Download unreadable backup</button><button data-act="fresh">Start with blank tables</button></section>';
      root.querySelector('[data-act=raw-backup]').onclick=()=>ctx.download(actualProject.id+'-unreadable-data.json',JSON.stringify(ctx.state,null,2),'application/json');
      root.querySelector('[data-act=fresh]').onclick=()=>{if(confirm('Replace the unreadable Data Studio state with blank tables?')){Object.keys(ctx.state).forEach(k=>delete ctx.state[k]);Object.assign(ctx.state,buildState(actualProject));ctx.save();render(ctx);}};
      return;
    }
    if(!ctx.state.v){Object.assign(ctx.state,buildState(actualProject));ctx.save();}
    let p=actualProject,s=ctx.state,practice=false,ti=0,canvas=null,chart=null,undoStack=[],timer=0,graphAdvanced=false,tableAdvanced=false,showCalcs=false,fitPhone=true;
    const commit=()=>{if(!practice)ctx.save();};
    const saveMessage=(m)=>ctx.notify(m);
    const snapshot=()=>{
      undoStack.push(copy(s));if(undoStack.length>20)undoStack.shift();
      const b=root.querySelector('.wsd-undo');if(b)b.disabled=false;
    };
    function restore(o){Object.keys(s).forEach(k=>delete s[k]);Object.assign(s,copy(o));commit();ti=Math.min(ti,s.tables.length-1);draw();}
    const $=sel=>root.querySelector(sel);
    const titleFor=t=>p.tables[t.base].title+(t.label?' · '+t.label:'');
    const btn=(act,label,extra='')=>`<button type="button" class="wsd-button ${extra}" data-act="${act}">${label}</button>`;
    function hero(){return `<div class="wsd-hero"><div><div class="wsd-kicker">YOUR MEASUREMENT LAB</div><h2>Three simple steps.</h2><p>Type your real measurements. We’ll help you turn them into a graph.</p><div class="wsd-hero-actions">${btn('practice',practice?'Return to my real project':'Practice with example data','ghost')}${btn('undo','↶ Undo change','ghost wsd-undo')}</div></div>${art}</div>`;}
    const stepBtns=()=>`<div class="wsd-steps" aria-label="Studio steps">${['Enter results','See my graph','Explain & save'].map((v,i)=>`<button type="button" data-step="${i+1}" aria-current="${s.step===i+1?'step':'false'}"><b>${i+1}</b><span>${v}</span></button>`).join('')}</div>`;
    const guide=()=>`<div class="wsd-project-guide"><div class="wsd-miniart">${practice?art:ctx.art(actualProject)}</div><div><p class="wsd-eyebrow">${practice?'FICTIONAL SAMPLE ONLY':'YOUR EXPERIMENT QUESTION'}</p><strong>${E(p.question)}</strong><details class="wsd-repeat"><summary>What do I measure, and how often?</summary><div class="wsd-variable-pair"><span><b>Change:</b> ${E(p.independent)}</span><span><b>Measure:</b> ${E(p.dependent)}</span></div><p><b>Repeat:</b> ${E(p.repeat)}</p></details></div></div>`;
    function dataTable(){
      const t=s.tables[ti],cols=p.tables[t.base].cols,derived=calcAll(p,s)[ti];
      const choices=s.tables.map((a,j)=>`<option value="${j}" ${j===ti?'selected':''}>${E(titleFor(a))}</option>`).join('');
      return `<section class="wsd-card"><div class="wsd-card-head"><div><p class="wsd-eyebrow">STEP 1 · EXPERIMENT LOG</p><h3>${E(titleFor(t))}</h3><p>Type each measurement under the correct heading. Green answers are calculated for you; leave unmeasured boxes blank.</p></div><label ${s.tables.length===1?'hidden':''}>Choose a data table<select data-field="table-index">${choices}</select></label></div>
      ${t.label?'<label>Rename this copy<input data-field="copy-label" maxlength="80" value="'+E(t.label)+'"></label>':''}
      <p class="wsd-mobile-table-tip">Swipe sideways to see all your measurements.</p><div class="wsd-grid-scroll" tabindex="0" aria-label="Scrollable experiment data grid"><table class="wsd-grid"><thead><tr>${cols.map(c=>'<th scope="col">'+E(c)+'</th>').join('')}<th scope="col"><span class="wsd-sr">Remove row</span></th></tr></thead><tbody>${t.rows.map((r,j)=>`<tr>${r.map((v,k)=>`<td><input data-cell="${j}:${k}" aria-label="Row ${j+1}, ${E(cols[k])}" maxlength="${CELL_MAX}" value="${E(v)}" class="${derived[j][k]?.number!=null&&!v?'wsd-auto-value':''}" ${k>0?'placeholder="'+(derived[j][k]?.number!=null?'Auto: '+E(fmt(derived[j][k].number)):'Record…')+'"':''}><span class="wsd-cell-hint" data-hint="${j}:${k}">${hint(v,cols[k],derived[j][k])}</span></td>`).join('')}<td><button class="wsd-x" data-remove-row="${j}" type="button" aria-label="Remove row ${j+1}">×</button></td></tr>`).join('')}</tbody></table></div>
      <p class="wsd-key"><b>Tip:</b> Calculated answers appear automatically. If a test is unfinished, type “not completed” or the actual limit (for example, “&gt;180 s”).</p>
      <div class="wsd-row-actions">${btn('add-row','+ Add a row')}${btn('next','See my graph →','gold')}</div><details class="wsd-table-options" ${tableAdvanced?'open':''}><summary>More table options (copy, reset, remove rows)</summary><p>To remove a row, use the × button at the right of that row. You can undo.</p><div class="wsd-row-actions">${btn('duplicate-table','+ Copy blank table','ghost')}${t.label?btn('delete-table','Remove this copy','ghost'):''}${btn('reset-table','Restore blank template','ghost')}${practice?'':btn('csv','Download raw CSV','ghost')}${practice?'':btn('csv-derived','Download CSV + calculations','ghost')}</div></details></section>`;
    }
    function hint(v,col,d){
      if(d){ if(d.number!==null) return '<span class="wsd-derived">Calc: '+E(fmt(d.number))+'</span>';return '<span class="wsd-warn">'+d.count+'/'+d.total+' exact · incomplete</span>'; }
      const k=parseReading(v,actualUnit(col)).kind;
      if(k==='censored'||k==='incomplete')return '<span class="wsd-warn">Kept as recorded</span>';
      if(k==='check'&&actualUnit(col))return '<span class="wsd-warn">Check number / unit</span>';
      const n=number(v,actualUnit(col));
      const rating=col.match(/\((\d+)\s*[–-]\s*(\d+)\)/);
      if(n!==null&&rating&&(n<+rating[1]||n>+rating[2]))return '<span class="wsd-warn">Check rating scale</span>';
      if(n!==null&&!/average|mean/i.test(col)&&/^(?:#|coins|clips|pennies|words|turns|trips)$/.test(actualUnit(col))&&!Number.isInteger(n))return '<span class="wsd-warn">Check count (whole number)</span>';
      if(n!==null&&n<0&&/^(?:trial|mean|average|run|count|time|mass|distance|height)/i.test(col)&&!/(?:°C|°F|change|difference|error|drop|lost|reduction|offset|voltage|temperature|depth)/i.test(col))return '<span class="wsd-warn">Negative — check measurement</span>';
      return '';
    }
    function calculations(){
      const a=calcAll(p,s), entries=[];
      a.forEach((rows,i)=>rows.forEach((d,j)=>Object.entries(d).forEach(([k,v])=>entries.push({i,j,col:p.tables[s.tables[i].base].cols[k],label:s.tables[i].rows[j][0]||'Row '+(j+1),...v}))));
      const cards=entries.slice(0,100).map(d=>`<details class="wsd-formula"><summary>${E(d.label)} · ${E(d.col)} <b>${d.number===null?'Incomplete':E(fmt(d.number))}</b></summary><p>${E(d.formula)}</p><p>Values: ${E(d.input.join(' ; '))}. ${d.count} of ${d.total} exact observations used.${!d.complete?' No exact result until all required measurements are available.':''}</p></details>`).join('');
      return `<details class="wsd-card wsd-calcs" ${showCalcs?'open':''}><summary>How were my results calculated?</summary><p> Open a result to see its formula and the actual readings. The original data never changes.</p><div id="wsd-derived-list">${cards||'<div class="wsd-empty">Add comparable measurements to see the relevant formula and calculated result here. If a project only uses observations, keep those as text.</div>'}${entries.length>100?'<p>Showing the first 100 calculated results.</p>':''}</div><details class="wsd-compare"><summary>Calculate from my selected comparable readings</summary><p>Choose one measurement column and the rows to compare. Only select repeated measurements of the same thing, under comparable conditions.</p><label>Measurement<select id="wsd-compare-col">${p.tables[s.tables[ti].base].cols.map((c,i)=>i?'<option value="'+i+'">'+E(c)+'</option>':'').join('')}</select></label><div id="wsd-compare-rows" class="wsd-check-list">${s.tables[ti].rows.map((r,j)=>`<label><input type="checkbox" value="${j}" data-compare-row> ${E(r[0]||'Row '+(j+1))}</label>`).join('')}</div><label><input id="wsd-compare-ok" type="checkbox"> These measurements have the same meaning and units.</label><label>Purpose<select id="wsd-compare-method"><option value="summary">Repeated readings: mean, min, max, range</option><option value="total">Total amount: sum these readings</option><option value="change">Change: later minus earlier (select exactly two rows)</option></select></label>${btn('compare','Calculate selected values')}<div id="wsd-compare-output" aria-live="polite"></div></details></details>`;
    }
    function graphControls(){
      const c=s.config,t=s.tables[c.table]||s.tables[0],cols=p.tables[t.base].cols;
      const kindNames={bar:'Bar graph',line:'Line graph',scatter:'Scatterplot',grouped:'Grouped bars',table:'Data table / observations',spectrum:'Measured spectrum bands (mm)'};
      const settings=`<details class="wsd-card wsd-graph-controls" ${graphAdvanced?'open':''}><summary>Change graph settings (optional)</summary><p class="wsd-recommend"><b>Your project recommends:</b> ${E(p.graph)}</p>
        <label>Data table<select data-config="table">${s.tables.map((a,i)=>`<option value="${i}" ${i===c.table?'selected':''}>${E(titleFor(a))}</option>`).join('')}</select></label>
        <label>Graph type<select data-config="type">${KINDS.filter(k=>k!=='spectrum'||p.id==='light-spectrometer').map(k=>`<option value="${k}" ${k===c.type?'selected':''}>${kindNames[k]}</option>`).join('')}</select></label>
        <p class="wsd-small" id="wsd-kind-help">${c.type==='scatter'?'Scatterplots compare two measured numeric quantities.':c.type==='line'?'Lines show change along an ordered scale.':c.type==='table'?'Show actual observations without pretending they are numbers.':'Bars compare groups and begin at zero.'}</p>
        <label>Data arrangement<select data-config="mode"><option value="columns" ${c.mode==='columns'?'selected':''}>Rows are conditions; columns are measurements</option><option value="transpose" ${c.mode==='transpose'?'selected':''}>Columns are time points; rows are separate groups</option></select></label>
        <label>${c.mode==='transpose'?'Series names':'Horizontal axis (x)'}<select data-config="x">${cols.map((h,i)=>`<option value="${i}" ${i===c.x?'selected':''}>${E(h)}</option>`).join('')}</select></label>
        <fieldset><legend>${c.mode==='transpose'?'Observation times (x)':'Vertical axis / series (y)'}</legend><div class="wsd-check-list">${cols.map((h,i)=>i===c.x?'':`<label><input data-y="${i}" type="checkbox" ${c.ys.includes(i)?'checked':''}> ${E(h)}</label>`).join('')}</div></fieldset>
        ${s.tables.filter(a=>a.base===t.base).length>1?'<label>Matching table copies<select data-config="combine"><option value="separate" '+((c.combine||'separate')==='separate'?'selected':'')+'>Plot selected copy only</option><option value="series" '+(c.combine==='series'?'selected':'')+'>Compare each named copy as a series</option><option value="mean" '+(c.combine==='mean'?'selected':'')+'>Average matching trials across copies</option></select></label>':''}<label class="wsd-check-inline"><input type="checkbox" data-config="group" ${c.group?'checked':''}> Average rows with matching trial-group labels (e.g., A – trial 1 and A – trial 2).</label>
        ${p.id==='evaporation-surface-area'?'<label>Plot values<select data-config="transform"><option value="raw" '+(c.transform==='raw'?'selected':'')+'>Actual recorded mass</option><option value="loss" '+(c.transform==='loss'?'selected':'')+'>Water lost (first mass minus later mass)</option></select></label>':''}
        <details class="wsd-styling"><summary>Customize title, labels &amp; colors</summary><label>Title<input data-config="title" value="${E(c.title)}" maxlength="180"></label><label>Horizontal label (include units)<input data-config="xLabel" value="${E(c.xLabel)}" placeholder="Use table heading" maxlength="180"></label><label>Vertical label (include units)<input data-config="yLabel" value="${E(c.yLabel)}" placeholder="Use table heading" maxlength="180"></label><div class="wsd-colors">${COLORS.map((_,i)=>`<label>Series ${i+1}<input type="color" data-color="${i}" value="${E(c.colors[i]||COLORS[i])}"></label>`).join('')}</div><label class="wsd-check-inline"><input type="checkbox" data-config="legend" ${c.legend?'checked':''}> Show legend for comparable series</label></details>
        ${btn('reset-graph','Use project’s graph suggestion','ghost')}
      </details>`;return `<div class="wsd-graph-layout"><section class="wsd-card wsd-graph-preview"><p class="wsd-eyebrow">STEP 2 · YOUR GRAPH</p><div class="wsd-preview-top"><h3>Here’s your graph</h3><span class="wsd-badge">${practice?'Fictional data':'Your own data'}</span></div><p>Based on <strong>${E(titleFor(t))}</strong>. To change the table or the graph, open graph settings below.</p><div class="wsd-mobile-tip"><label><input type="checkbox" data-graph-fit ${fitPhone?'checked':''}> Fit graph on my screen</label><p>Uncheck to zoom in, then swipe sideways.</p></div><div id="wsd-chart-box" class="wsd-chart-box ${fitPhone?'wsd-fit':''}" tabindex="0" aria-label="Scrollable graph preview"></div><div id="wsd-graph-warnings" aria-live="polite"></div><details><summary>See exact numbers and missing readings</summary><div id="wsd-plot-table" class="wsd-grid-scroll"></div><p id="wsd-omit-note" class="wsd-small"></p></details><div class="wsd-row-actions">${btn('png','Download graph PNG')}${practice?'':btn('board','Add to my display board','gold')}${btn('print','Print / save as PDF','ghost')}</div></section>${settings}</div>`;
    }
    function explanation(){
      const actualQuestions=Array.isArray(p.questions)?p.questions:[];
      return `<section class="wsd-card"><p class="wsd-eyebrow">STEP 3 · SCIENTIFIC THINKING</p><h3>What did you discover?</h3><div id="wsd-observations"></div><p>Answer these questions in your own words. An unexpected result is still a real result.</p><div class="wsd-questions">${actualQuestions.map((q,i)=>`<label>${E(q)}<textarea data-answer="${i}" maxlength="3000" rows="3" placeholder="Your own explanation…">${E(s.answers[i]||'')}</textarea></label>`).join('')}</div><label>Notes, unexpected measurements &amp; limitations<textarea data-notes maxlength="6000" rows="5" placeholder="What really happened? What might affect the measurements?">${E(s.notes)}</textarea></label><div class="wsd-row-actions">${btn('print','Print / save as PDF')}${practice?'':btn('backup','Download data backup','ghost')}${practice?'':btn('restore','Restore data backup','ghost')}</div><input type="file" class="wsd-file" id="wsd-import" accept=".json,application/json" hidden></section>`;
    }
    function draw(){
      const previous=root.querySelector(".wsd-graph-controls");if(previous)graphAdvanced=previous.open;const prevTable=root.querySelector(".wsd-table-options");if(prevTable)tableAdvanced=prevTable.open;const prevCalc=root.querySelector(".wsd-calcs");if(prevCalc)showCalcs=prevCalc.open;
      clearTimeout(timer);
      root.innerHTML=`<div class="ws-data">${hero()}${practice?'<div class="wsd-practice" role="status">SAMPLE DATA — NOT YOUR EXPERIMENT. This fictional practice area does not save over your work or send to Board Studio.</div>':''}${stepBtns()}${s.step===1?guide():''}
      ${s.step===1?dataTable()+calculations()+'<details class="wsd-note-options"><summary>Add experiment notes (optional)</summary><label class="wsd-notes">Notes or changes to the procedure<textarea data-notes rows="3" maxlength="6000" placeholder="Write down what happened…">'+E(s.notes)+'</textarea></label></details>':s.step===2?graphControls():explanation()}
      <div class="wsd-footer"><p>${practice?'Practice only • nothing is saved.':'Your work stays in this browser. Back up before moving to another device.'}</p><div>${s.step>1?btn('back','← Back','ghost'):''}${s.step<3?btn('next',s.step===1?'Next: Build my graph →':'Next: Explain my results →'):''}</div></div>
      ${practice?'':'<details class="wsd-file-options"><summary>Backup and original instructions</summary><div class="wsd-bottom">'+btn('backup','Download backup','ghost')+btn('restore','Restore backup','ghost')+'<a href="project-center.html#project-'+encodeURIComponent(actualProject.id)+'">Original project instructions ↗</a></div></details>'}
      ${s.step!==3?'<input type="file" id="wsd-import" accept=".json,application/json" hidden>':''}<div id="wsd-report" class="wsd-report"></div></div>`;
      $('.wsd-undo').disabled=!undoStack.length;
      if(s.step===2) updateGraph();
      if(s.step===3) updateObservations();
      bind();
    }
    function updateHints(){
      const rows=s.tables[ti].rows,cols=p.tables[s.tables[ti].base].cols,derived=calcAll(p,s)[ti];
      root.querySelectorAll('[data-hint]').forEach(el=>{const [j,k]=el.dataset.hint.split(':').map(Number);el.innerHTML=hint(rows[j][k],cols[k],derived[j][k]);const input=el.previousElementSibling;if(k>0&&input){const n=derived[j][k]?.number;input.placeholder=n!=null?"Auto: "+fmt(n):"Record…";input.classList.toggle("wsd-auto-value",n!=null&&!rows[j][k]);}});
      const old=$('#wsd-derived-list');
      if(old){const opened=[...old.querySelectorAll('details')].map((x,i)=>x.open?i:-1).filter(i=>i>=0);const holder=document.createElement('div');holder.innerHTML=calculations();old.innerHTML=holder.querySelector('#wsd-derived-list').innerHTML;old.querySelectorAll('details').forEach((el,i)=>{el.open=opened.includes(i);});}
    }
    const actualDataTable=(m)=>{
      if(m.type==='table'||m.type==='spectrum'){
        return '<table class="wsd-readonly"><thead><tr>'+m.cols.map(k=>'<th>'+E(k)+'</th>').join('')+'</tr></thead><tbody>'+m.table.rows.map(r=>'<tr>'+r.map(v=>'<td>'+E(v||'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
      }
      return '<table class="wsd-readonly"><thead><tr><th>'+E(m.xLabel)+'</th>'+m.series.map(a=>'<th>'+E(a.name)+'</th>').join('')+'</tr></thead><tbody>'+m.xs.map((x,i)=>'<tr><th scope="row">'+E(x)+'</th>'+m.series.map(a=>'<td>'+E(a.values[i]===null?'—':fmt(a.values[i]))+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
    };
    function updateGraph(){
      chart=graphModel(p,s);canvas=graphCanvas(chart,practice);
      const box=$('#wsd-chart-box');if(!box)return;box.replaceChildren(canvas);
      // Preserve label legibility on narrow screens through horizontal scroll.
      canvas.style.maxWidth='none';canvas.style.width=Math.max(720,Math.min(canvas.width/2,Math.max(Math.min(box.clientWidth,860),720)))+'px';
      if(canvas.width/2>1400)canvas.style.width=(canvas.width/2*.72)+'px';
      $('#wsd-graph-warnings').innerHTML=chart.warnings.map(x=>'<p class="wsd-warn-box">'+E(x)+'</p>').join('');
      $('#wsd-plot-table').innerHTML=actualDataTable(chart);
      $('#wsd-omit-note').textContent=chart.omitted.length?'Not exact: '+chart.omitted.slice(0,15).join('; ')+(chart.omitted.length>15?' …':''):'A dash represents a blank or unavailable point, never zero.';
      root.querySelectorAll('[data-act=png],[data-act=board]').forEach(b=>{b.disabled=!chart.values.length||chart.type==='table'||chart.type==='scatter'&&!chart.numeric;});
    }
    function updateObservations(){
      const m=graphModel(p,s),el=$('#wsd-observations');if(!el)return;
      const stats=m.series.filter(a=>a.values.some(v=>v!==null)).map(a=>{
        const available=a.values.map((v,i)=>({v,label:m.xs[i]})).filter(d=>d.v!==null);
        const hi=Math.max(...available.map(d=>d.v)),lo=Math.min(...available.map(d=>d.v));
        return `<div class="wsd-observation"><b>${E(a.name)}</b><span>${available.length} exact plotted point${available.length===1?'':'s'}.</span><span>Highest observed: ${E(fmt(hi))} (${E(available.filter(d=>d.v===hi).map(d=>d.label).join(', '))})</span><span>Lowest observed: ${E(fmt(lo))} (${E(available.filter(d=>d.v===lo).map(d=>d.label).join(', '))})</span><small>A pattern in these readings does not by itself prove a cause.</small></div>`;
      });
      el.innerHTML=stats.length?stats.join(''):'<p class="wsd-empty">Not enough exact graph data yet. Record your measurements before asking what they mean. Qualitative observations in your experiment log can still provide useful evidence.</p>';
    }
    function changeStep(n){s.step=Math.max(1,Math.min(3,n));commit();draw();root.querySelector('.wsd-steps').scrollIntoView({block:'nearest'});}
    function compare(){
      const col=+$('#wsd-compare-col').value,rows=[...root.querySelectorAll('[data-compare-row]:checked')].map(e=>+e.value);
      const table=s.tables[ti],header=p.tables[table.base].cols,report=$('#wsd-compare-output');
      if(!$('#wsd-compare-ok').checked||rows.length===0){report.textContent='Select comparable readings and confirm their meaning and units.';return;}
      const numeric=rows.map(i=>number(table.rows[i][col],actualUnit(header[col]))),valid=numeric.filter(v=>v!==null),stats=calculateCompare(valid);
      if(!stats){report.textContent='No exact numeric readings were selected.';return;}
      const method=$('#wsd-compare-method').value;
      let body='';
      if(method==='total')body=valid.length===rows.length?'Total = '+fmt(stats.total):'Total not calculated: all selected readings must be exact.';
      else if(method==='change'){
        if(rows.length!==2||valid.length!==2)body='Choose exactly two exact readings in chronological order.';
        else body='Later − earlier = '+fmt(stats.difference)+'; percentage change = '+(stats.percentChange===null?'not meaningful here (starting value must be positive)':fmt(stats.percentChange)+'%');
      }else body='Mean = '+fmt(stats.mean)+'; minimum = '+fmt(stats.min)+'; maximum = '+fmt(stats.max)+'; range = '+fmt(stats.range);
      report.innerHTML='<p><b>'+E(body)+'</b></p><p>'+valid.length+' of '+rows.length+' selected readings are exact. Values: '+E(numeric.map(v=>v===null?'incomplete':fmt(v)).join(', '))+'. '+(valid.length!==rows.length?'This is only a partial summary.':'')+'</p>';
    }
    function report(){
      const m=graphModel(p,s),printCanvas=graphCanvas(m,practice);
      const all=calcAll(p,s);
      const html='<h1>'+E(p.title)+'</h1><p>'+E(practice?'SAMPLE DATA — NOT YOUR EXPERIMENT':p.question)+'</p>'+s.tables.map((t,i)=>'<h2>'+E(titleFor(t))+'</h2><table><thead><tr>'+p.tables[t.base].cols.map(h=>'<th>'+E(h)+'</th>').join('')+'</tr></thead><tbody>'+t.rows.map((r,j)=>'<tr>'+r.map((v,k)=>'<td>'+E(v|| (all[i][j][k]?.number!=null?fmt(all[i][j][k].number)+' (calc)':'—'))+'</td>').join('')+'</tr>').join('')+'</tbody></table>').join('')+'<h2>Graph of recorded values</h2>'+(m.type!=='table'&&m.values.length?'<img alt="Graph of real recorded values" src="'+printCanvas.toDataURL('image/png')+'">':'<p>No exact numeric graph to print.</p>')+m.warnings.map(x=>'<p>'+E(x)+'</p>').join('')+'<h2>Observations &amp; limitations</h2><p style="white-space:pre-wrap">'+E(s.notes)+'</p>'+p.questions.map((q,i)=>'<h3>'+E(q)+'</h3><p style="white-space:pre-wrap">'+E(s.answers[i]||'')+'</p>').join('');
      document.getElementById('wsd-print-root')?.remove();
      const printRoot=document.createElement('main');printRoot.id='wsd-print-root';printRoot.innerHTML=html;document.body.appendChild(printRoot);
      const cleanup=()=>{document.body.classList.remove('wsd-printing');printRoot.remove();};
      document.body.classList.add('wsd-printing');window.addEventListener('afterprint',cleanup,{once:true});window.print();
      // Some browsers do not dispatch afterprint on cancel.
      setTimeout(cleanup,60000);
    }
    function backup(){ if(practice)return;ctx.download(p.id+'-data-studio.json',JSON.stringify({app:'science-fair-workshop-data',version:1,projectId:p.id,state:s},null,2),'application/json'); }
    async function importFile(file){
      if(practice||!file)return;
      if(file.size>2000000){saveMessage('That backup is too large to import safely.');return;}
      try{
        const obj=JSON.parse(await file.text());
        if(obj.app!=='science-fair-workshop-data'||obj.version!==1||obj.projectId!==p.id||!validState(obj.state,p)||!obj.state.v)throw Error('Use a valid Data Studio backup for this exact project.');
        if(!confirm('Restore '+inputRows(obj.state)+' entered cells in '+obj.state.tables.length+' tables for '+p.title+'? This replaces the current data workspace. Download your current backup first if needed.'))return;
        snapshot();restore(obj.state);saveMessage('Restored backup for '+p.title+'.');
      }catch(e){saveMessage(e.message||'Could not read that backup. No data changed.');}
    }
    function png(){
      const m=graphModel(p,s);if(!m.values.length||m.type==='table'||m.type==='scatter'&&!m.numeric)return;
      const c=graphCanvas(m,practice);
      c.toBlob(b=>{if(b)ctx.download((practice?'sample-not-real-':'')+p.id+'-graph.png',b,'image/png');else saveMessage('PNG export could not finish. Try printing the report.');},'image/png');
    }
    async function sendToBoard(){
      if(practice)return;
      const m=graphModel(p,s);
      if(!m.values.length||m.type==='table'||m.type==='scatter'&&!m.numeric)return;
      let boards=[];try{boards=JSON.parse(localStorage.getItem('board-studio-index')||'[]').filter(b=>b&&b.projectId===p.id&&typeof b.id==='string');}catch(e){}
      const dialog=document.createElement('dialog');dialog.className='wsd-board-dialog';
      dialog.innerHTML='<form method="dialog"><h3>Send your real graph</h3><p>Choose a board for '+E(p.title)+'. This adds a graph without replacing or deleting your board content. Your original data stays here.</p><label>Destination<select name="dest">'+boards.map(b=>'<option value="'+E(b.id)+'">'+E(b.name||'Saved board')+'</option>').join('')+'<option value="new">Start a new board for this project</option></select></label><p>Editable graph when Board Studio can represent it accurately; otherwise add a high-resolution picture. Review and position it on your virtual board.</p><button class="wsd-button" value="send">Send graph</button> <button class="wsd-button ghost" value="cancel">Cancel</button></form>';
      document.body.appendChild(dialog);dialog.showModal();
      dialog.addEventListener('close',()=>{
        const dest=dialog.querySelector('select').value,ok=dialog.returnValue==='send';dialog.remove();if(!ok)return;
        const nonce=String(Date.now())+'-'+Math.random().toString(36).slice(2,10);
        const native=m.series.length===1&&m.xs.length<=14&&m.xs.every(x=>x.length<=14)&&m.omitted.length===0&&m.values.length>0&&m.values.every(v=>Math.abs(v)<1e7&&(v===0||Math.abs(v)>=.001))&&m.title.length<=90&&m.xLabel.length<=60&&m.yLabel.length<=60&&['bar','line','scatter'].includes(m.type)&&((m.type==='bar'&&m.values.some(v=>v>=0))||(m.type!=='bar'&&m.numeric&&m.xs.every(x=>number(x)!==null)&&m.nums.every((n,i)=>i===0||n>=m.nums[i-1])));
        const packet={v:1,nonce,projectId:p.id,dest,created:Date.now(),title:m.title};
        if(native)packet.chart={kind:m.type,title:m.title,xLabel:m.xLabel,yLabel:m.yLabel,unit:actualUnit(m.yLabel),series:m.series.map(a=>({name:a.name,color:a.color})),rows:m.xs.map((x,i)=>({label:x,values:m.series.map(a=>fmt(a.values[i]))})),sample:false,legend:m.legend,showValues:false,font:'Nunito Sans',bg:'#ffffff'};
        else{
          // High-quality compact image fallback; unlike legacy Board Studio
          // graph parsing it preserves censored notes, gaps and axis spacing.
          const source=graphCanvas(m,false),small=document.createElement('canvas'),ratio=Math.min(1,2000/source.width);
          small.width=Math.round(source.width*ratio);small.height=Math.round(source.height*ratio);
          small.getContext('2d').drawImage(source,0,0,small.width,small.height);
          packet.image=small.toDataURL('image/png');packet.ratio=small.width/small.height;
        }
        try{
          const key='science-fair-workshop-graph-handoff-v1';localStorage.setItem(key,JSON.stringify(packet));
          if(JSON.parse(localStorage.getItem(key)).nonce!==nonce)throw Error('Storage blocked.');
        }catch(e){saveMessage('This browser could not transfer the graph. Download PNG instead, then use Upload Photos in Board Studio.');return;}
        const url=new URL('board-studio.html',location.href);url.searchParams.set('project',p.id);url.searchParams.set('workshopGraph',nonce);if(dest==='new')url.searchParams.set('new','1');else url.searchParams.set('board',dest);location.href=url.href;
      },{once:true});
    }
    function bind(){
      root.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>changeStep(+b.dataset.step));
      root.querySelectorAll('[data-cell]').forEach(input=>{
        input.onfocus=()=>{input.dataset.before=input.value;};
        input.oninput=()=>{const [i,j]=input.dataset.cell.split(':').map(Number);if(input.dataset.before!==undefined&&input.dataset.before!==input.value){snapshot();delete input.dataset.before;}s.tables[ti].rows[i][j]=clean(input.value);commit();clearTimeout(timer);timer=setTimeout(updateHints,160);};
      });
      if($('[data-field=table-index]'))$('[data-field=table-index]').onchange=e=>{ti=+e.target.value;draw();};
      if($('[data-field=copy-label]'))$('[data-field=copy-label]').onchange=e=>{snapshot();s.tables[ti].label=clean(e.target.value,80)||'Copy';commit();draw();};
      root.querySelectorAll('[data-config]').forEach(input=>{
        const key=input.dataset.config;
        const fn=()=>{
          snapshot();
          let val=input.type==='checkbox'?input.checked:input.value;
          if(key==='table'||key==='x')val=+val;
          s.config[key]=val;
          if(key==='table'){const cols=p.tables[s.tables[val].base].cols;s.config.x=0;s.config.ys=[Math.max(1,cols.findIndex(c=>/^(?:mean|average)/i.test(c)))];s.config.group=false;s.config.combine='separate';s.config.mode='columns';s.config.transform='raw';s.config.xLabel='';s.config.yLabel='';}
          if(key==='x')s.config.ys=s.config.ys.filter(i=>i!==val);
          commit();
          if(['table','x','type','mode'].includes(key))draw();else updateGraph();
        };
        input.onchange=fn;
      });
      root.querySelectorAll('[data-y]').forEach(b=>b.onchange=()=>{snapshot();const ys=s.config.ys.filter(x=>x!==+b.dataset.y);if(b.checked&&ys.length<8)ys.push(+b.dataset.y);else if(b.checked){b.checked=false;saveMessage('Use up to 8 comparable measurements per chart.');}s.config.ys=ys.sort((a,b)=>a-b);commit();updateGraph();});
      root.querySelectorAll('[data-color]').forEach(b=>b.onchange=()=>{snapshot();s.config.colors[+b.dataset.color]=b.value;commit();updateGraph();});
      root.querySelectorAll('[data-answer],[data-notes]').forEach(el=>{el.onfocus=()=>{el.dataset.before=el.value;};el.oninput=()=>{if(el.dataset.before!==undefined&&el.dataset.before!==el.value){snapshot();delete el.dataset.before;}if(el.hasAttribute('data-notes'))s.notes=clean(el.value,6000);else s.answers[el.dataset.answer]=clean(el.value,3000);commit();};});
      root.querySelectorAll('[data-remove-row]').forEach(b=>b.onclick=()=>{if(s.tables[ti].rows.length===1)return;if(!confirm('Remove this row? You can undo.'))return;snapshot();s.tables[ti].rows.splice(+b.dataset.removeRow,1);commit();draw();});
      const fit=$('[data-graph-fit]');if(fit)fit.onchange=()=>{fitPhone=fit.checked;$('#wsd-chart-box')?.classList.toggle('wsd-fit',fitPhone);};
      const f=$('#wsd-import');if(f)f.onchange=()=>importFile(f.files[0]);
      root.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>{
        const action=b.dataset.act,t=s.tables[ti];
        switch(action){
          case 'practice':practice=!practice;p=practice?practiceProject:actualProject;s=practice?practiceState():ctx.state;ti=0;undoStack=[];draw();break;
          case 'undo':if(undoStack.length)restore(undoStack.pop());break;
          case 'jump-preview':$('.wsd-graph-preview').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});$('#wsd-chart-box').focus({preventScroll:true});break;
          case 'next':case 'back':changeStep(s.step+(action==='next'?1:-1));break;
          case 'add-row':if(t.rows.length>=MAX_ROWS){saveMessage('This table has reached '+MAX_ROWS+' rows. Use a copy for additional trials.');break;}snapshot();t.rows.push(p.tables[t.base].cols.map(()=>''));commit();draw();root.querySelector('[data-cell="'+(t.rows.length-1)+':0"]')?.focus();break;
          case 'duplicate-table':if(s.tables.length>=MAX_TABLES){saveMessage('This workspace has reached its table limit.');break;}snapshot();s.tables.push({base:t.base,label:'Copy '+(s.tables.filter(a=>a.base===t.base).length+1),rows:rowsFor(p.tables[t.base])});ti=s.tables.length-1;commit();draw();break;
          case 'delete-table':if(t.label&&confirm('Remove this copied table and its entries? You can undo.')){snapshot();s.tables.splice(ti,1);s.config=initialGraph(p);ti=0;commit();draw();}break;
          case 'reset-table':if(confirm('Restore this table to the original blank template? You can undo immediately.')){snapshot();t.rows=rowsFor(p.tables[t.base]);commit();draw();}break;
          case 'reset-graph':snapshot();s.config=initialGraph(p);commit();draw();break;
          case 'compare':compare();break;
          case 'csv':case 'csv-derived':if(!practice)ctx.download(p.id+'-table-'+(ti+1)+(action==='csv-derived'?'-derived':'-raw')+'.csv',tableCSV(p,s,ti,action==='csv-derived'),'text/csv;charset=utf-8');break;
          case 'backup':backup();break;case 'restore':f?.click();break;case 'png':png();break;case 'print':report();break;case 'board':sendToBoard();break;
        }
      });
    }
    draw();
  }
  W.tools.data={render,validateState:validState};
})();

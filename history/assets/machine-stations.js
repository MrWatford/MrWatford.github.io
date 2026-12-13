(() => {
  'use strict';
  for (const panel of document.querySelectorAll('[data-tmb-station]')) {
    const q = s => panel.querySelector(s), kind = panel.dataset.tmbStation;
    const status = q('[data-tmb-status]');
    let a=0,b=0,phase=0,session=null,selected='';
    const match=['places','copies','mail'].includes(kind), filed=new Set();
    const inventory={linen:0,jug:0,ledger:0};
    const dateValues={day:['3','9','13'],month:['August','November','October'],year:['1961','1989','1990']};
    const wheels={day:0,month:0,year:0};
    const dates=[
      {label:'Division · 13 August 1961',d:2,m:0,y:0},
      {label:'Crossing opens · 9 November 1989',d:1,m:1,y:1},
      {label:'Reunification · 3 October 1990',d:0,m:2,y:2},
    ];
    const frames=[
      'Opening of the practice strip · An illustrated approach to Bayeux.',
      'Civilian reception · The IWM catalogue documents people from Caen arriving at a former seminary in Bayeux.',
      'End of the practice strip · An illustrated empty road, not an archival shot.',
    ];
    const choiceButtons=[...panel.querySelectorAll('[data-tmb-op^="select-"]')];
    const slots=[...panel.querySelectorAll('[data-tmb-slot]')];
    function announce(text) {status.textContent=text;}
    function paint() {
      panel.dataset.benchPhase=String(phase);
      if(kind==='film'){
        panel.dataset.frame=String(a);
        q('[data-tmb-caption]').textContent=frames[a];
      }
      if(kind==='calendar'){
        q('[data-tmb-calendar-label]').textContent='Exhibit reference · '+dates[Math.min(phase,2)].label;
        for(const key of Object.keys(wheels))q('[data-tmb-wheel='+key+']').textContent=dateValues[key][wheels[key]];
        dates.forEach((entry,i)=>{
          const row=q('[data-tmb-date="'+i+'"]');
          row.textContent=i<phase?'✓ '+entry.label:['Division label not filed','Opening label not filed','Unity label not filed'][i];
          row.dataset.filed=String(i<phase);
        });
      }
      if(kind==='relief'){
        for(const key of Object.keys(inventory))q('[data-tmb-count='+key+']').textContent=inventory[key]+' packed';
        for(const [key,shown] of [['linen-one',inventory.linen>=1],['linen-two',inventory.linen>=2],['jug',inventory.jug>=1],['ledger',inventory.ledger>=1]]){
          q('[data-tmb-relief='+key+']').dataset.packed=String(shown);
        }
      }
      if(kind==='proofread'){
        for(const key of ['here','proper']){
          const button=q('[data-tmb-op='+key+']');
          button.setAttribute('aria-pressed',String(filed.has(key)));
        }
      }
      if(match){
        choiceButtons.forEach(button=>{
          const key=button.dataset.tmbOp.slice(7);
          button.setAttribute('aria-pressed',String(key===selected));
          button.setAttribute('aria-disabled',String(filed.has(key)));
        });
        slots.forEach(slot=>{
          const key=slot.dataset.tmbSlot, filled=filed.has(key);
          slot.dataset.filled=filled?'yes':'no';
          slot.setAttribute('aria-disabled',String(filled));
          slot.querySelector('[data-tmb-filled]').textContent=filled?'✓ '+q('[data-tmb-op=select-'+key+'] strong').textContent:'Empty mount';
        });
      }
      if (kind==='survey') {
        q('[data-tmb-left]').setAttribute('transform','translate('+a+' 0)');
        q('[data-tmb-right]').setAttribute('transform','translate('+b+' 0)');
      } else if (kind==='camera') {
        q('[data-tmb-reticle]').setAttribute('transform','translate('+a+' '+b+')');
      } else if (kind==='plot') {
        q('[data-tmb-ship]').setAttribute('transform','translate('+(385+a*44)+' '+(180+b*36)+')');
      }
    }
    function line(n,target,hi,lo) {return n===target?'aligned':n<target?lo:hi;}
    function guidance(){
      if(kind==='letter')return ['Fold the sample sheet.','The sheet is folded. Put it inside the envelope.','The letter is inside. Seal the envelope.','The envelope is sealed. Send it to the home-mail tray.'][phase];
      if(kind==='film')return phase?'Reception frame marked. File the film note.':'Move through the three storyboard frames and mark the civilian reception.';
      if(kind==='calendar')return (phase===3?'All three labels checked. File them with the exhibit.':'Set and file the date for '+['division','the crossing opening','reunification'][phase]+'.');
      if(kind==='relief')return 'Packed: '+inventory.linen+' linen, '+inventory.jug+' jug, '+inventory.ledger+' ledger. Target: 2 linen, 1 jug, 1 ledger.';
      if(kind==='proofread')return filed.size+' of 2 differences marked. '+(filed.size===2?'File both changes.':'Compare the two written lines.');
      if(match)return filed.size+' of '+slots.length+' cards mounted. '+(filed.size===slots.length?'File the mounted cards.':selected?'Choose the mount that fits the selected card.':'Select a card to place.');
      if(kind==='ridge')return ['Start on the high ground at the east, on the right.','Follow the connected ridge to its center.','Finish at the west ledge, on the left.','All three ridge points are marked. File the trace.'][phase];
      if(kind==='survey')return 'Blue marker '+line(a,158,'too far right','too far left')+'; green marker '+line(b,362,'too far right','too far left')+'.';
      if(kind==='camera')return 'Crosshair '+line(a,362,'too far right','too far left')+' horizontally and '+line(b,163,'too low','too high')+' vertically.';
      if(kind==='dig')return ['Brush two light passes to uncover the shard.', 'Some material is still covering the find. Brush again.', 'The shard is visible below the layer boundary. Log its layer before lifting it.', 'Lower layer recorded. Lift the shard.'][phase];
      if(kind==='dome')return ['Start at the foundation. The piers carry the weight.', 'The piers are in place. Add the curved triangular supports.', 'The pendentives are in place. Set the dome above them.', 'The section is assembled. Record it.'][phase];
      if(kind==='plot'){
        const x=a===0?'no east–west offset':Math.abs(a)+(a<0?' squares west':' squares east');
        const y=b===0?'no north–south offset':Math.abs(b)+(b<0?' squares north':' squares south');
        if(phase===2)return 'Both legs are recorded. File the practice course.';
        return 'Position from start: '+x+', '+y+'. '+(phase?'Now record the point two squares north of the first leg.':'Record the point three squares west of the start.');
      }
      return ['The type is uninked.','The type is inked. Add the sheet.','Sheet in place. Pull the proof.','The proof is ready to file.'][phase];
    }
    function reset(){
      a=kind==='survey'?98:218;
      b=kind==='survey'?422:103;
      if(kind==='plot'||kind==='film')a=b=0;
      for(const key of Object.keys(wheels))wheels[key]=0;
      phase=0;selected='';filed.clear();for(const key of Object.keys(inventory))inventory[key]=0;
      paint();announce(guidance());
    }
    function finish(){
      if(!session)return;
      const done=session.complete;
      session=null;
      panel.close();
      done();
    }
    function act(op){
      if(!session)return;
      if(kind==='film'){
        if(op==='record'){if(phase===1){finish();return;}announce('Mark the reception frame first. '+guidance());return;}
        if(op==='mark'){
          if(a!==1){announce('This drawing is not the civilian reception. Read its caption, then advance or rewind.');return;}
          phase=1;
        }
        if(op==='prev')a=Math.max(0,a-1);
        if(op==='next')a=Math.min(2,a+1);
      } else if(kind==='calendar'){
        if(op==='record'){
          if(phase===3){finish();return;}
          const current=dates[phase];
          if(wheels.day!==current.d||wheels.month!==current.m||wheels.year!==current.y){
            announce('This date does not match the exhibit reference. Adjust the wheels.');return;
          }
          phase++;
        } else if(Object.hasOwn(wheels,op)&&phase<3)wheels[op]=(wheels[op]+1)%dateValues[op].length;
      } else if(kind==='relief'){
        if(op==='record'){
          if(inventory.linen===2&&inventory.jug===1&&inventory.ledger===1){finish();return;}
          announce('Adjust the packed shelf before filing. '+guidance());return;
        }
        const [key,verb]=op.split('-');
        if(Object.hasOwn(inventory,key))inventory[key]=Math.max(0,Math.min(3,inventory[key]+(verb==='add'?1:-1)));
      } else if(kind==='proofread'){
        if(op==='record'){if(filed.size===2){finish();return;}announce('Mark both changes before filing. '+guidance());return;}
        if(op==='on'){announce('Both drafts use “on” in this line. Look for the extra word.');return;}
        if(op==='here'||op==='proper')filed.add(op);
      } else if(match){
        if(op==='record'){if(filed.size===slots.length){finish();return;}announce('Mount every card before filing. '+guidance());return;}
        const key=op.slice(op.indexOf('-')+1);
        if(filed.has(key))return;
        if(op.startsWith('select-'))selected=key;
        else if(op.startsWith('place-')){
          if(!selected){announce('Select a card first. '+guidance());return;}
          if(selected!==key){announce('That card does not fit this mount. Check the description.');return;}
          filed.add(key);selected='';
        }
      } else if(kind==='ridge'){
        if(op==='record'){if(phase===3){finish();return;}announce('Finish the ridge trace before filing. '+guidance());return;}
        if(op!==['east','middle','west'][phase]){
          announce((op==='valley'?'This point is down in the valley. ':'That is not the next ridge point. ')+guidance());return;
        }
        phase++;
      } else if(kind==='survey'){
        if(op==='record'){if(a===158&&b===362){finish();return;}announce('Adjust both markers before recording. '+guidance());return;}
        if(op==='left-back')a=Math.max(38,a-20);
        if(op==='left-ahead')a=Math.min(478,a+20);
        if(op==='right-back')b=Math.max(42,b-20);
        if(op==='right-ahead')b=Math.min(482,b+20);
      } else if(kind==='camera'){
        if(op==='record'){if(a===362&&b===163){finish();return;}announce('Center the sample before taking a photograph. '+guidance());return;}
        if(op==='aim-left')a=Math.max(50,a-24);
        if(op==='aim-right')a=Math.min(482,a+24);
        if(op==='aim-up')b=Math.max(43,b-20);
        if(op==='aim-down')b=Math.min(223,b+20);
      } else if(kind==='plot'){
        if(op==='file'){if(phase===2){finish();return;}announce('Record both legs before filing. '+guidance());return;}
        if(phase===2){announce(guidance());return;}
        if(op==='record'){
          if(phase===1&&a===-3&&b===-2){phase++;paint();announce(guidance());return;}
          if(phase===0&&a===-3&&b===0){phase++;paint();announce('First leg recorded. '+guidance());return;}
          announce('Not at the end of this leg yet. '+guidance());return;
        }
        if(op==='west')a=Math.max(-7,a-1);
        if(op==='east')a=Math.min(1,a+1);
        if(op==='north')b=Math.max(-4,b-1);
        if(op==='south')b=Math.min(1,b+1);
      } else {
        const order=kind==='dig'?['brush','brush','log']:kind==='dome'?['piers','pendentives','dome']:kind==='letter'?['fold','insert','seal']:['ink','sheet','pull'];
        if(op==='record'){if(phase===3){finish();return;}announce('Finish the steps before recording. '+guidance());return;}
        if(op!==order[phase]){announce('Check the order. '+guidance());return;}
        phase++;
      }
      paint();announce(guidance());
    }
    panel.querySelectorAll('[data-tmb-op]').forEach(b=>b.addEventListener('click',()=>act(b.dataset.tmbOp)));
    q('[data-tmb-restart]').addEventListener('click',reset);
    q('[data-tmb-close]').addEventListener('click',()=>panel.close());
    panel.addEventListener('close',()=>{
      if(session){const close=session.close;session=null;close();}
    });
    panel.addEventListener('time-machine-station-open',event=>{
      if(panel.open)return;
      session=event.detail;
      reset();
      panel.showModal();
      q('h3').focus();
    });
    panel.dataset.ready='true';
  }
})();

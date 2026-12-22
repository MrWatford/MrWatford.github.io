const controls=[
  ['accept',0],['back',1],['up',12],['down',13],['left',14],['right',15],
];
const selectors='a[href], button, input, select, summary';
const isPressed=button=>button?.pressed || button?.value>.5;

function adjust(control,direction) {
  if(control?.matches('[role="radio"]')){
    control.dispatchEvent(new KeyboardEvent('keydown',{key:direction>0?'ArrowRight':'ArrowLeft',bubbles:true,cancelable:true}));
    return true;
  }
  if(control?.matches('input[type="range"]')){
    if(direction>0)control.stepUp();
    else control.stepDown();
  }else if(control?.matches('select')){
    control.selectedIndex=Math.max(0,Math.min(control.options.length-1,control.selectedIndex+direction));
  }else return false;
  for(const type of ['input','change'])control.dispatchEvent(new Event(type,{bubbles:true}));
  return true;
}

export function createMenuControls(){
  let held=new Set();
  return (pad,menu,back)=>{
    const pressed=new Set(controls.filter(([,i])=>isPressed(pad?.buttons[i])).map(([name])=>name));
    const edge=name=>pressed.has(name)&&!held.has(name);
    const cancel=edge('back'), accept=edge('accept');
    const horizontal=Number(edge('right'))-Number(edge('left'));
    const vertical=Number(edge('down'))-Number(edge('up'));
    held=pressed;
    if(!menu)return;
    if(cancel){back();return;}
    if(!accept&&!horizontal&&!vertical)return;
    const items=[...menu.querySelectorAll(selectors)].filter(control=>
      !control.matches(':disabled') && control.tabIndex>=0 && control.getClientRects().length);
    if(!items.length)return;
    const current=items.indexOf(document.activeElement);
    if(horizontal && adjust(items[current],horizontal))return;
    if(accept && current>=0){items[current].click();return;}
    const step=vertical||horizontal||1;
    items[current<0?(step>0?0:items.length-1):(current+step+items.length)%items.length].focus();
  };
}

// The Settings screen. It edits a copy of the preferences and reports each change to the game.
import { ASSIST_LEVELS, HANDLING } from './driving.mjs';
import { ACTIONS, actionLabel, assignKey, AUDIO_VOLUMES, defaultBindings, keyLabel, QUALITIES, unboundActions } from './settings.mjs';
import { PAD_LAYOUT } from './input.mjs';
import { DAMAGE_MODES } from './damage.mjs';
import { REWIND_MODES } from './rewind.mjs';
import { CAMERA_LABELS, CAMERA_RANGES, CAMERA_VIEWS } from './cameras.mjs';

const options = (values, labels=values) => values.map((value,i)=>`<option value="${value}">${labels[i]}</option>`).join('');
const range = (setting, min, max, step, label) =>
  `<label class="range"><span>${label}</span><input type="range" data-setting="${setting}" min="${min}" max="${max}" step="${step}"><output data-show="${setting}"></output></label>`;

const TABS = [
  ['driving','Driving'], ['keys','Keyboard'], ['pad','Controller'], ['touch','Touch'], ['camera','Camera'], ['display','Display'], ['audio','Audio'],
];

function markup() {
  return `
  <div class="eyebrow"><span></span> OVERDRIVE SETTINGS</div>
  <h2 id="settings-title">Settings</h2>
  <div class="tabs" role="tablist" aria-label="Settings sections">
    ${TABS.map(([id,label],i)=>`<button type="button" role="tab" id="tab-${id}" aria-controls="panel-${id}" aria-selected="${i===0}" tabindex="${i===0?0:-1}">${label}</button>`).join('')}
  </div>
  <section class="settings-panel" role="tabpanel" id="panel-driving" aria-labelledby="tab-driving">
    <label>Handling <select data-setting="handling">${options(Object.keys(HANDLING))}</select></label>
    <label>Steering assist <select data-setting="steeringAssist">${options(ASSIST_LEVELS)}</select></label>
    <label>Traction and stability assist <select data-setting="tractionAssist">${options(ASSIST_LEVELS)}</select></label>
    <label>Transmission <select data-setting="transmission">${options(['auto','manual'],['Automatic','Manual'])}</select></label>
    <label>Damage <select data-setting="damage">${options(DAMAGE_MODES,['Mostly cosmetic','Moderate effects','Mechanical effects'])}</select></label>
    <label>Rewind <select data-setting="rewind">${options(REWIND_MODES,['Unlimited','3 per race','Off'])}</select></label>
    <p class="note">Choosing a handling style resets both assists, damage and rewind to that style's levels. Hold V (R3 on a controller) to play the last 8 seconds backwards; let go to carry on from there. The race clock winds back too, and the result shows how many rewinds you used. R recovers the car to the last moment it was driving cleanly, on a lane clear of other cars, rolling at a sensible speed. Steering assist holds your lane when you are not steering and eases you away from barriers. Traction assist adds grip and calms slides. With the manual gearbox you shift up and down yourself (E and Q by default, RB and LB on a controller, or the + and − touch buttons); a downshift that would over-rev the engine is refused. In the air, accelerate lifts the nose, brake dips it, and steering rolls the car; the traction assist also steadies the car in the air. Land level for a perfect landing and extra nitro. A badly angled landing damages the car, and a very bad one crashes it: the controls lock for a moment and the car is set upright. Every damage level dents the body, cracks glass and can tear off the rear wing. Moderate and mechanical damage also pull the steering and cost grip, power and braking, but a damaged car can always finish. Light taps and knocked cones do no damage. Recovery does not repair the car; restarting does. Changes apply to your car at once. Rivals keep the same tuning.</p>
  </section>
  <section class="settings-panel" role="tabpanel" id="panel-keys" aria-labelledby="tab-keys" hidden>
    <label>Keyboard steering <select data-setting="keyboardSteering">${options(['instant','smooth'],['Instant','Smooth'])}</select></label>
    <table class="bindings">
      <thead><tr><th scope="col">Control</th><th scope="col">Key</th><th scope="col">Second key</th></tr></thead>
      <tbody>${ACTIONS.map(action=>`<tr><th scope="row">${action.label}</th>${[0,1].map(slot=>
        `<td><button type="button" class="bind" data-action="${action.id}" data-slot="${slot}"></button></td>`).join('')}</tr>`).join('')}</tbody>
    </table>
    <p class="note">Select a key box, then press the new key. Backspace clears the box. Esc cancels, and Esc always pauses the race. If a key is already in use, the two controls swap keys.</p>
    <p class="status" id="bind-status" role="status" aria-live="polite"></p>
    <button type="button" id="bind-reset">Restore default keys</button>
  </section>
  <section class="settings-panel" role="tabpanel" id="panel-pad" aria-labelledby="tab-pad" hidden>
    <p class="status" id="pad-status" role="status" aria-live="polite">No controller detected. Connect one and press any button.</p>
    ${range('steerSensitivity',.5,1.5,.05,'Steering sensitivity')}
    ${range('deadzone',.04,.35,.01,'Stick dead zone')}
    <label class="check"><input type="checkbox" data-setting="vibration"> Vibration on contact and landing, if the controller supports it</label>
    <table class="pad-layout"><tbody>${PAD_LAYOUT.map(([button,job])=>`<tr><th scope="row">${button}</th><td>${job}</td></tr>`).join('')}</tbody></table>
  </section>
  <section class="settings-panel" role="tabpanel" id="panel-touch" aria-labelledby="tab-touch" hidden>
    <label>Touch steering <select data-setting="touchSteering">${options(['buttons','tilt'],['Buttons','Tilt the device'])}</select></label>
    ${range('tiltSensitivity',.5,1.5,.05,'Tilt sensitivity')}
    ${range('touchSize',.85,1.4,.05,'Touch control size')}
    <p class="note">Tilt steering works in landscape. Some devices ask for permission to use motion sensors.</p>
    <p class="status" id="tilt-status" role="status" aria-live="polite"></p>
  </section>
  <section class="settings-panel" role="tabpanel" id="panel-camera" aria-labelledby="tab-camera" hidden>
    <label>Starting camera <select data-setting="camera">${options(CAMERA_VIEWS,CAMERA_VIEWS.map(v=>CAMERA_LABELS[v]))}</select></label>
    <label>Adjust view <select id="camera-adjust">${options(CAMERA_VIEWS,CAMERA_VIEWS.map(v=>CAMERA_LABELS[v]))}</select></label>
    ${[['fov',1,'Field of view'],['shake',.05,'Camera shake'],['speedFov',.05,'Speed widening'],['motion',.05,'Body motion']].map(([key,step,label])=>
      `<label class="range"><span>${label}</span><input type="range" data-camera="${key}" min="${CAMERA_RANGES[key][0]}" max="${CAMERA_RANGES[key][1]}" step="${step}"><output data-camera-show="${key}"></output></label>`).join('')}
    <button type="button" id="camera-reset">Restore this view's defaults</button>
    <p class="note">C (Y on a controller, or Switch camera in the touch pause menu) cycles Chase, Far chase, Hood, Cockpit and Cinematic. Each view keeps its own settings. Body motion sets how much the view leans and pitches with the car. Cinematic cuts between tracking, overhead and wheel-level shots, and turns side-on during jumps. Reduced motion turns off shake and speed widening in every view.</p>
  </section>
  <section class="settings-panel" role="tabpanel" id="panel-display" aria-labelledby="tab-display" hidden>
    <label>Quality <select data-setting="quality">${options(QUALITIES)}</select></label>
    <label>Speed units <select data-setting="units">${options(['kmh','mph'],['km/h','mph'])}</select></label>
    ${range('hudScale',.8,1.3,.05,'HUD size')}
    <label class="check"><input type="checkbox" data-setting="minimap"> Course minimap</label>
    <label class="check"><input type="checkbox" data-setting="speedEffects"> Speed effects</label>
    <label class="check"><input type="checkbox" data-setting="hudContrast"> High-contrast HUD</label>
    <label class="check"><input type="checkbox" data-setting="reduced"> Reduced motion</label>
    <label class="check"><input type="checkbox" data-setting="firstLaunchIntro"> First-launch cinematic</label>
  </section>
  <section class="settings-panel" role="tabpanel" id="panel-audio" aria-labelledby="tab-audio" hidden>
    <label class="check"><input type="checkbox" data-setting="sound"> Game audio</label>
    ${range('masterVolume',0,1,.01,'Master volume')}
    ${range('musicVolume',0,1,.01,'Music')}
    ${range('sfxVolume',0,1,.01,'Sound effects')}
    ${range('engineVolume',0,1,.01,'Engine')}
  </section>
  <div class="stop-actions"><button type="button" class="primary" id="settings-done">Done</button></div>`;
}

export function createSettingsUI({dialog, read, write, previewAudio, reducedDefault, requestTilt, padName}) {
  dialog.innerHTML=markup();
  const $=selector=>dialog.querySelector(selector);
  let capture=null;

  function show(setting, value) {
    const out=dialog.querySelector(`[data-show="${setting}"]`);
    if(out)out.textContent=Math.round(value*100)+'%';
  }
  function sync() {
    const prefs=read();
    for(const control of dialog.querySelectorAll('[data-setting]')) {
      const name=control.dataset.setting;
      const value=name==='reduced'?(prefs.reduced??reducedDefault()):prefs[name];
      if(control.type==='checkbox')control.checked=!!value;
      else control.value=String(value);
      if(control.type==='range')show(name,value);
    }
    for(const button of dialog.querySelectorAll('.bind')) {
      const code=prefs.bindings[button.dataset.action][Number(button.dataset.slot)];
      const waiting=capture && capture.action===button.dataset.action && capture.slot===Number(button.dataset.slot);
      button.textContent=waiting?'Press a key…':keyLabel(code);
      button.setAttribute('aria-label',`${actionLabel(button.dataset.action)}, ${button.dataset.slot==='0'?'key':'second key'}: ${waiting?'waiting for a key':keyLabel(code)}`);
      button.classList.toggle('waiting',!!waiting);
    }
    const missing=unboundActions(prefs.bindings);
    if(missing.length && !capture)$('#bind-status').textContent='No key for: '+missing.map(actionLabel).join(', ')+'.';
    $('#tilt-status').textContent=prefs.touchSteering==='tilt'?'Tilt steering is on.':'';
    updatePad();
    syncCamera();
  }
  // The camera sliders edit the view chosen in "Adjust view".
  const adjust=()=>$('#camera-adjust').value;
  const cameraShow=(key,value)=>{
    const out=dialog.querySelector(`[data-camera-show="${key}"]`);
    out.textContent=key==='fov'?(value>0?'+':'')+value+'°':Math.round(value*100)+'%';
  };
  function syncCamera() {
    const values=read().cameras[adjust()];
    for(const control of dialog.querySelectorAll('[data-camera]')){
      control.value=String(values[control.dataset.camera]);
      cameraShow(control.dataset.camera,values[control.dataset.camera]);
    }
  }
  function updatePad() {
    const name=padName();
    $('#pad-status').textContent=name?`Controller connected: ${name}`:'No controller detected. Connect one and press any button.';
  }

  dialog.addEventListener('change',event=>{
    const control=event.target;
    if(control.id==='camera-adjust')return syncCamera();
    const key=control.dataset?.camera;
    if(!key)return;
    const cameras=read().cameras, view=adjust();
    write({cameras:{...cameras,[view]:{...cameras[view],[key]:Number(control.value)}}});
    sync();
  });
  dialog.addEventListener('change',async event=>{
    const control=event.target, name=control.dataset?.setting;
    if(!name)return;
    let value=control.type==='checkbox'?control.checked:control.type==='range'?Number(control.value):control.value;
    if(name==='touchSteering' && value==='tilt') {
      const allowed=await requestTilt();
      if(!allowed){
        $('#tilt-status').textContent='Motion sensors are unavailable or permission was declined, so touch steering stays on buttons.';
        control.value='buttons';
        return;
      }
    }
    write({[name]:value});
    sync();
  });
  dialog.addEventListener('input',event=>{
    const control=event.target;
    if(control.dataset.camera)cameraShow(control.dataset.camera,Number(control.value));
    else if(control.type==='range'){
      const name=control.dataset.setting, value=Number(control.value);
      show(name,value);
      if(Object.hasOwn(AUDIO_VOLUMES,name))previewAudio({[name]:value});
    }
  });

  const tabs=[...dialog.querySelectorAll('[role=tab]')];
  function selectTab(tab) {
    for(const other of tabs){
      const selected=other===tab;
      other.setAttribute('aria-selected',String(selected));
      other.tabIndex=selected?0:-1;
      dialog.querySelector('#'+other.getAttribute('aria-controls')).hidden=!selected;
    }
    tab.focus();
  }
  for(const tab of tabs) {
    tab.addEventListener('click',()=>selectTab(tab));
    tab.addEventListener('keydown',event=>{
      const step=event.key==='ArrowRight'?1:event.key==='ArrowLeft'?-1:0;
      if(!step)return;
      event.preventDefault();
      selectTab(tabs[(tabs.indexOf(tab)+step+tabs.length)%tabs.length]);
    });
  }

  for(const button of dialog.querySelectorAll('.bind'))button.addEventListener('click',()=>{
    capture={action:button.dataset.action,slot:Number(button.dataset.slot),button};
    $('#bind-status').textContent=`Press a key for ${actionLabel(capture.action)}.`;
    sync();
  });
  // Capture runs before any other key handler so the key never reaches the game or the dialog.
  addEventListener('keydown',event=>{
    if(!capture || !dialog.open)return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const {action,slot,button}=capture;
    capture=null;
    if(event.code==='Escape'){
      $('#bind-status').textContent='Key change cancelled.';
    } else {
      const code=event.code==='Backspace'||event.code==='Delete'?null:event.code;
      const result=assignKey(read().bindings,action,slot,code);
      if(result.error)$('#bind-status').textContent=result.error;
      else {
        write({bindings:result.bindings});
        const conflict=result.conflict;
        $('#bind-status').textContent=code===null?`${actionLabel(action)} key cleared.`:conflict?
          `${keyLabel(code)} moved from ${actionLabel(conflict.action)}, which now uses ${keyLabel(conflict.replacement)}.`:
          `${actionLabel(action)} now uses ${keyLabel(code)}.`;
      }
    }
    sync();
    button.focus();
  },true);
  dialog.addEventListener('cancel',event=>{ if(capture)event.preventDefault(); });
  $('#bind-reset').addEventListener('click',()=>{
    write({bindings:defaultBindings()});
    $('#bind-status').textContent='Default keys restored.';
    sync();
  });
  $('#camera-reset').addEventListener('click',()=>{
    const cameras=read().cameras;
    write({cameras:{...cameras,[adjust()]:null}});
    sync();
  });
  $('#settings-done').addEventListener('click',()=>dialog.close());
  addEventListener('gamepadconnected',updatePad);
  addEventListener('gamepaddisconnected',updatePad);

  return {
    open() { capture=null; $('#bind-status').textContent=''; sync(); dialog.showModal(); tabs.find(t=>t.getAttribute('aria-selected')==='true').focus(); },
    sync,
    get capturing() { return !!capture; },
  };
}

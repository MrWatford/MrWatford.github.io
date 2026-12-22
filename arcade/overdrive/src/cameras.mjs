// Camera views and their per-view motion settings. C (Y on a controller) cycles the views in this order.
export const CAMERA_VIEWS = Object.freeze(['chase','far','hood','cockpit','cinematic']);
export const CAMERA_LABELS = Object.freeze({
  chase:'Chase', far:'Far chase', hood:'Hood', cockpit:'Cockpit', cinematic:'Cinematic',
});
// fov: degrees added to the view's own field of view. shake: road and impact shake.
// speedFov: how much the view widens with speed and Overdrive. motion: how much the view moves with
// the car's body (pitch, roll and slide) instead of staying steady.
export const CAMERA_DEFAULTS = Object.freeze({
  chase:Object.freeze({fov:0,shake:1,speedFov:1,motion:1}),
  far:Object.freeze({fov:0,shake:.8,speedFov:1,motion:1}),
  hood:Object.freeze({fov:0,shake:.6,speedFov:.8,motion:.5}),
  cockpit:Object.freeze({fov:0,shake:.5,speedFov:.6,motion:.7}),
  cinematic:Object.freeze({fov:0,shake:.4,speedFov:.5,motion:1}),
});
export const CAMERA_RANGES = Object.freeze({fov:[-10,10],shake:[0,1],speedFov:[0,1],motion:[0,1]});

export const cameraName = view => CAMERA_VIEWS.includes(view) ? view : 'chase';
export const nextView = view => CAMERA_VIEWS[(CAMERA_VIEWS.indexOf(cameraName(view))+1)%CAMERA_VIEWS.length];

export function cleanCameras(raw) {
  const source=raw && typeof raw==='object' ? raw : {};
  return Object.fromEntries(CAMERA_VIEWS.map(view=>{
    const saved=source[view] && typeof source[view]==='object' ? source[view] : {};
    return [view,Object.fromEntries(Object.entries(CAMERA_DEFAULTS[view]).map(([key,fallback])=>{
      const [min,max]=CAMERA_RANGES[key], value=saved[key];
      return [key,Number.isFinite(value)?Math.min(max,Math.max(min,value)):fallback];
    }))];
  }));
}

// Cinematic mode cuts between readable shots that keep the road ahead in view, and switches to a
// side-on stunt angle while the car is in the air. Each shot lasts SHOT_TIME seconds.
export const CINEMATIC_SHOTS = Object.freeze(['tracking','helicopter','wheel']);
export const SHOT_TIME = 5;
export const cinematicShot = (elapsed, air) =>
  air ? 'jump' : CINEMATIC_SHOTS[Math.floor(Math.max(0,elapsed)/SHOT_TIME)%CINEMATIC_SHOTS.length];

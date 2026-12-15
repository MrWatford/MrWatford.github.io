export const SUNWHEEL_LAP=24;
export const SUNWHEEL_CENTER=2.22;
export const SUNWHEEL_RADIUS=.99;
export const SUNWHEEL_BOTTOM=-Math.PI/2;
export const sunwheelAngle=elapsed=>SUNWHEEL_BOTTOM+2*Math.PI*Math.max(0,Math.min(1,elapsed/SUNWHEEL_LAP));

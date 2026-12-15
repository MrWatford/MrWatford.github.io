// Visual presentation only; these presets never change a park's simulation.
export const daylight=Object.freeze({
 sky:0x94cdd5, overhead:0xd9f2ff, ground:0xb87769, ambient:2, sun:0xffdfba,
 intensity:3.1, direction:[-10,18,7], sea:0x5cb0b5, glints:0, lamps:.65
});
export const goldenHour=Object.freeze({
 sky:0xc3a5b7, overhead:0xc6dcff, ground:0xc28376, ambient:2.1, sun:0xffb774,
 intensity:2.55, direction:[-14,13,11], sea:0x567e9c, glints:.83, lamps:1.65
});
export const atmosphereFor=value=>value==='golden'?goldenHour:daylight;

export const DEFAULT_RIVAL_DIFFICULTY='Standard';
export const RIVAL_DIFFICULTIES=Object.freeze({
  Casual:Object.freeze({pace:-8.2,reaction:.132,precision:.88,headway:.052,passMargin:4.15,boostReserve:.70}),
  Standard:Object.freeze({pace:2.3,reaction:.083,precision:1,headway:0,passMargin:2.75,boostReserve:.54}),
  Expert:Object.freeze({pace:10.8,reaction:.055,precision:1.12,headway:-.032,passMargin:1.85,boostReserve:.54}),
});

export function rivalDifficultyName(value) {
  return typeof value==='string'&&Object.hasOwn(RIVAL_DIFFICULTIES,value)?value:DEFAULT_RIVAL_DIFFICULTY;
}

const styles=Object.freeze([
  Object.freeze({id:'attacker',name:'Attacker',pace:1.2,bends:.96,laneCost:.26,headway:-.018,passBias:-.68,settle:.49,boostPeriod:13.8}),
  Object.freeze({id:'defender',name:'Defender',pace:-.6,bends:1.07,laneCost:.75,headway:.026,passBias:.65,settle:1.05,boostPeriod:15.8}),
  Object.freeze({id:'drifter',name:'Drift specialist',pace:.6,bends:1.01,laneCost:.42,headway:.004,passBias:0,settle:.62,boostPeriod:14.9}),
  Object.freeze({id:'jumper',name:'Jump specialist',pace:.2,bends:1.01,laneCost:.46,headway:.014,passBias:.10,settle:.66,boostPeriod:15.2}),
  Object.freeze({id:'strategist',name:'Boost strategist',pace:-.7,bends:1.03,laneCost:.39,headway:.012,passBias:.14,settle:.67,boostPeriod:16.6}),
  Object.freeze({id:'precision',name:'Precision driver',pace:.1,bends:.91,laneCost:.55,headway:.008,passBias:.27,settle:.86,boostPeriod:15.4}),
  Object.freeze({id:'sprinter',name:'Sprinter',pace:2.2,bends:1.16,laneCost:.30,headway:-.008,passBias:-.32,settle:.54,boostPeriod:13.5}),
]);

export const rivalProfile = id => styles[id-1];

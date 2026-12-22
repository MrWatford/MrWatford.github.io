import { clamp, smooth, station } from './track.mjs';
import { shelterAt } from './weather.mjs';

const profiles={
  'metropolitan-rush':{name:'industrial waterfront',low:119,air:872,hum:48,body:.30,breeze:.09,tone:.052,period:9},
  'canyon-run':{name:'canyon wind',low:189,air:1450,hum:61,body:.09,breeze:.28,tone:.005,period:5.8},
  'tokyo-after-dark':{name:'city rail and ventilation',low:155,air:683,hum:68,body:.25,breeze:.10,tone:.068,period:7.3},
  'paradise-coast':{name:'surf and waterfalls',low:233,air:1265,hum:43,body:.26,breeze:.23,tone:.005,period:6.6},
  'alpine-summit':{name:'mountain wind',low:130,air:1660,hum:57,body:.13,breeze:.30,tone:.009,period:8.1},
  skyfall:{name:'high-altitude wind',low:149,air:1845,hum:64,body:.075,breeze:.33,tone:.012,period:6.3},
  'mechanical-mayhem':{name:'test works',low:143,air:960,hum:52,body:.27,breeze:.095,tone:.089,period:5.4},
  'jurassic-escape':{name:'ravine and jungle',low:226,air:1426,hum:37,body:.16,breeze:.21,tone:.007,period:6.8},
};

export function routeAmbience(track,s,time,weather,cabin){
  const p=profiles[track.id];
  if(!p)return null;
  const cover=shelterAt(track,s), at=station(track,s);
  const physical=track.direction==='reverse'?(track.loop??track.finish)-at:at;
  const lobe=(center,radius)=>1-smooth(Math.abs(physical-center)/radius);
  const gust=.58+.25*Math.sin(time*2*Math.PI/p.period)+.17*Math.sin(time*1.38+physical*.006);
  const surf=track.id==='paradise-coast'?Math.max(lobe(1509,245),lobe(1746,164))*.23:0;
  const harbor=track.id==='metropolitan-rush'&&track.layout!=='circuit'?lobe(840,435)*.075:0;
  const alpine=track.id==='alpine-summit'?smooth((physical-1160)/1150)*.12:0;
  const machinery=track.belts?lobe(906,185)*.15+Math.max(...track.barriers.map(({s})=>lobe(s,91)))*.07:0;
  const gorge=track.breakaway?lobe(466,190)*.18:0;
  const creature=track.breakaway?lobe(908,101)*.104+lobe(1358,88)*.066:0;
  const rain=weather?.rain??0, snow=weather?.snow??0;
  const occlusion=(cabin?.57:1)*(1-cover*.74);
  return {
    name:p.name,low:p.low+gust*35,air:p.air+gust*205,hum:p.hum,
    body:((p.body+harbor)*(gust*.42+.56)+surf*.55+gorge)*occlusion+cover*.055+machinery*(cabin?.55:1),
    breeze:((p.breeze+alpine)*(gust*.58+.42)+surf)*occlusion*(1+snow*.26),
    tone:(p.tone+creature)*(1-cover*.23)*(cabin?.61:1),
    rain:rain*(.24+.10*gust)*occlusion,thunder:weather?.thunder??-1,
    thunderLevel:clamp(.51*(1-cover*.85)*(cabin?.68:1),.02,.51),
  };
}

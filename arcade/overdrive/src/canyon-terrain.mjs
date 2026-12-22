import { CANYON } from './canyon-route.mjs';
import { smooth } from './track.mjs';

export const DRY_WASH=[958,1050];
const swell=(s,a,b,c,d)=>smooth((s-a)/(b-a))*(1-smooth((s-c)/(d-c)));
const wave=(s,t)=>.53*Math.sin(s*.021+t)+.28*Math.sin(s*.062-t*2)+.19*Math.sin(s*.153+t);

// Every rockfall and plant is planted on the same surface as the landscape mesh.
export function canyonFloor(s,u,base=CANYON.height(s,u)) {
  const side=Math.sign(u), d=Math.abs(u), seed=side>0?1.7:3.4;
  const cut=swell(s,180,420,805,1020);
  const rim=swell(s,1190,1475,1740,2160);
  const wash=swell(s,896,965,1046,1165);
  const ripple=wave(s,seed), grain=wave(s*1.25+d*1.12,seed+1);
  const ravine=wash*22*smooth((d-3)/18)*(1-smooth((d-124)/140));
  const start=25+16*ripple+13*(1-cut)+(side>0?11-18*rim:0);
  const ramp=smooth((d-9)/35);
  const talus=smooth((d-12)/(start+25))*(5.5+7*ripple+cut*13+rim*9);
  const contour=d-start-grain*5;
  const steps=(.54*smooth(contour/12)+.15*smooth((contour-12)/12)
    +.22*smooth((contour-31)/9)+.09*smooth((contour-51)/24));
  const wall=steps*smooth((d-9.8)/9)*(.58+.42*Math.sin(s*.017+seed)**2)*((side<0?42:37)*cut+(side<0?45:18)*rim+15);
  const backdrop=smooth((d-100)/220)*(22+53*Math.sin(s*.006+seed+d*.009)**2);
  const runnels=wave(s*1.87+d*.28,seed-1)*1.9+wave(s*.84-d*.36,seed+8)*2.4;
  const eroded=ramp*(ripple*2.5+grain*3.3+1.4*Math.sin(d*.47+s*.021)+runnels);
  return base-.07-1.7*ramp+talus+wall+backdrop+eroded-ravine;
}

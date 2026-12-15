import {adjacent,catalog,connection,forecastVenue,indexFor} from './park.js';
const defaultPlot=indexFor(3,3); // D4: directly ahead of the two starter boardwalk tiles.
export function firstDay(park){
 if(park.day>0)return null;
 const {paths,venues}=connection(park.cells);
 if([...venues].some(i=>forecastVenue(park,i,venues).open))return {id:'open',heading:'Welcome your first guests',body:'Your attraction is connected. Open for the day to watch guests arrive and earn park coins.',action:'Open your first day'};
 if(venues.size)return {id:'service',heading:'Get your attraction ready',body:'Select a connected attraction and service it at the Ride Office before opening.'};
 const openPlots=[...new Set([...paths].flatMap(adjacent))].filter(i=>park.cells[i]===null);
 const type=['wheel','carousel','snack'].find(k=>catalog[k].cost<=park.coins);
 if(type&&openPlots.length){
  const target=openPlots.includes(defaultPlot)?defaultPlot:openPlots[0];
  return {id:'build',target,type,heading:'Build your first attraction',body:'Put a ride or stand next to the connected boardwalk. Guests can only visit attractions they can walk to.',action:'Find a spot for '+catalog[type].name};
 }
 return {id:'connect',heading:'Make room along the boardwalk',body:type?'Extend the boardwalk or clear a neighboring plot so guests can reach a new attraction.':'Connect an attraction you already own. You can also use Remove to reclaim some coins from an unused plot.'};
}

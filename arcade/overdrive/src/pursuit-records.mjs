import { MOST_WANTED_EVENT } from './pursuit.mjs';

export const PURSUIT_RECORDS_KEY='overdrive.pursuit-records.v1';
export const pursuitRecordId=(event,role)=>event===MOST_WANTED_EVENT?'most-wanted':role==='police'?'police-intercept':'racer-escape';

const empty={runs:0,wins:0,interceptions:0,totalTime:0,peakHeat:0,bestScore:0,bestWinTime:0};

export function pursuitResult(pursuit,time){
  return {id:pursuitRecordId(pursuit.event,pursuit.role),time:Math.round(time*1000),
    heat:pursuit.heat,score:pursuit.score,win:pursuit.role==='police'?pursuit.outcome==='captured':pursuit.outcome==='escaped',
    intercepted:pursuit.outcome==='intercepted'};
}

export function recordFor(records,id){
  const saved=records?.[id];
  return Object.fromEntries(Object.entries(empty).map(([key,value])=>{
    const field=saved?.[key];
    return [key,Number.isSafeInteger(field)&&field>=0?field:value];
  }));
}

export function readPursuitRecords(storage){
  const data=storage.getItem(PURSUIT_RECORDS_KEY);
  try {
    const parsed=JSON.parse(data);
    return parsed&&typeof parsed==='object'&&!Array.isArray(parsed)?parsed:{};
  }catch{return {};}
}

export function addPursuitResult(records,result){
  const row=recordFor(records,result.id);
  row.runs++;
  row.wins+=Number(result.win);
  row.interceptions+=Number(result.intercepted);
  row.totalTime+=result.time;
  row.peakHeat=Math.max(row.peakHeat,result.heat);
  row.bestScore=Math.max(row.bestScore,result.score);
  if(result.win)row.bestWinTime=row.bestWinTime?Math.min(row.bestWinTime,result.time):result.time;
  return {...records,[result.id]:row};
}

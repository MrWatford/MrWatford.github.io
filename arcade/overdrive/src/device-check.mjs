// The automated review uses the regular player input and simulation on live geometry.
export function deviceCheckInput(car) {
  return {
    throttle:1, brake:0, steer:0, drift:false,
    nitro:car.s>=738 && car.s<787,
  };
}

export function frameSummary(intervals) {
  if(!intervals.length)return null;
  const ordered=intervals.slice().sort((a,b)=>a-b);
  const mean=ordered.reduce((sum,interval)=>sum+interval,0)/ordered.length;
  const percentile=fraction=>ordered[Math.ceil(fraction*ordered.length)-1];
  const round=value=>Math.round(value*100)/100;
  return {
    frames:ordered.length, meanFps:round(1000/mean), meanMs:round(mean),
    medianMs:round(percentile(.50)), p95Ms:round(percentile(.95)), p99Ms:round(percentile(.99)),
    over33Ms:ordered.filter(interval=>interval>1000/30).length,
  };
}

export function createDeviceCheck() {
  const measurements={normal:[],overdrive:[]};
  let metadata, invalidReason;

  function begin(config) {
    metadata=config;
    invalidReason=null;
    for(const group of Object.values(measurements))group.length=0;
  }

  function sample(car, frameMilliseconds) {
    if(!metadata || invalidReason || !Number.isFinite(frameMilliseconds) || frameMilliseconds<=0)return;
    // Normal driving is sampled through the freight district; boost is sampled near North Span.
    if(car.stage===4)measurements.overdrive.push(frameMilliseconds);
    else if(car.s>=40 && car.s<291)measurements.normal.push(frameMilliseconds);
  }

  function invalidate(reason) {
    if(metadata)invalidReason ||= reason;
  }

  function result(car) {
    return {
      schema:1, course:'Metropolitan Rush', ...metadata, interruption:invalidReason??null,
      sprintSeconds:car.finished===null?null:Math.round(car.finished*1000)/1000,
      samples:Object.fromEntries(Object.entries(measurements).map(([name,intervals])=>[name,frameSummary(intervals)])),
    };
  }

  return {begin,sample,invalidate,result};
}

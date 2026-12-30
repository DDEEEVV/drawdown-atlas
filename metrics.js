function drawdown(levels) {
  let high = levels[0], peak = 0, deepest = 0, trough = 0, origin = 0
  const path = levels.map((v,i)=>{
    if (v >= high) { high = v; peak = i }
    const depth = v/high - 1
    if (depth < deepest) { deepest = depth; trough = i; origin = peak }
    return depth
  })
  const recovery = deepest === 0 ? 0 : levels.findIndex((v,i)=>i>trough && v>=levels[origin])
  return {path, deepest, trough, origin, recovery, change: levels.at(-1)/levels[0]-1,
          underwater:path.slice(1).filter(x=>x<0).length}
}
if (typeof module !== 'undefined') module.exports = drawdown

// Join by relative change, using the shared date once.
function chainLevels(archive, recent){
  return archive.concat(recent.slice(1).map(x=>archive.at(-1)*x/recent[0]))
}
function shift(date,n){
  return new Date(Date.parse(date)+n*86400000).toISOString().slice(0,10)
}
function changeBetween(series, date, days){
  const start=series[date],end=series[shift(date,days)]
  return start>0&&end>0 ? end/start-1 : null
}
if(typeof module!=='undefined') Object.assign(module.exports,{chainLevels,shift,changeBetween})

// Each episode ends on the first close that regains the prior peak.
function episodes(levels){
  const results=[]
  let peak=0, trough=0
  function record(end,recovered){
    if(peak===trough)return
    results.push({peak,trough,end,recovered,depth:levels[trough]/levels[peak]-1,
      elapsed:end-peak,needed:recovered?0:levels[peak]/levels[end]-1})
  }
  for(let i=1;i<levels.length;i++){
    if(levels[i]>=levels[peak]){
      record(i,true)
      peak=trough=i
    }else if(levels[i]<levels[trough])trough=i
  }
  record(levels.length-1,false)
  return results
}
if(typeof module!=='undefined')module.exports.episodes=episodes

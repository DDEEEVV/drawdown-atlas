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

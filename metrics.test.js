const test = require('node:test'), assert = require('node:assert/strict')
const drawdown = require('./metrics')
test('most recent high, trough and full recovery',()=>{
  const d=drawdown([100,120,120,60,90,120])
  assert.deepEqual([d.origin,d.trough,d.deepest,d.recovery,d.underwater],[2,3,-.5,5,2])
})
test('open episode and rising series',()=>{
  assert.equal(drawdown([10,8,9]).recovery,-1)
  assert.equal(drawdown([1,2,3]).underwater,0)
})
const {chainLevels,shift,changeBetween}=drawdown
test('joins the shared close once without a change in scale',()=>{
  assert.deepEqual(chainLevels([100,450],[100,110,90]),[100,450,495,405])
})
test('calendar windows require both endpoints',()=>{
  assert.equal(shift('2024-02-28',2),'2024-03-01')
  const series={'2024-02-28':10,'2024-03-01':15}
  assert.equal(changeBetween(series,'2024-02-28',2),.5)
  assert.equal(changeBetween(series,'2024-02-28',1),null)
})
const {episodes}=drawdown
test('separate rebounds from outstanding losses and use the last equal peak',()=>{
  const [a,b]=episodes([100,100,50,100,120,60,80])
  assert.deepEqual([a.peak,a.trough,a.end,a.recovered,a.elapsed],[1,2,3,true,2])
  assert.equal(b.recovered,false)
  assert.equal(b.needed,.5)
  assert.equal(b.depth,-.5)
  assert.deepEqual(episodes([1,1,2]),[])
})

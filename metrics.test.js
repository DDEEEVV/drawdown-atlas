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

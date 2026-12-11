'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {snapshot,amounts,evaluateCSV}=require('./radar');
const box={price:105,ma:100,valid:28,eligible:30};
test('BTC below or equal stays at 50%, independent of breadth',()=>{
 for(const price of [95,100])assert.equal(snapshot({...box,price,above:28}).exposure,50);
});
test('weak breadth selects 75% only while BTC is above',()=>{
 const t=snapshot({...box,above:12}); assert.equal(t.breadth,'weak'); assert.equal(t.exposure,75);
});
test('at least half of basket is not weak',()=>{
 const t=snapshot({...box,above:15}); assert.equal(t.breadth,'broad'); assert.equal(t.exposure,100);
});
test('missing peers near the threshold and sparse breadth fall back',()=>{
 assert.equal(snapshot({...box,above:14}).breadth,'ambiguous');
 assert.equal(snapshot({...box,above:14}).exposure,100);
 assert.equal(snapshot({...box,valid:15,above:0}).breadth,'unavailable');
 assert.equal(snapshot({price:105,ma:100}).exposure,100);
});
test('reject impossible counts and missing prices',()=>{
 assert.throws(()=>snapshot({...box,above:29})); assert.throws(()=>snapshot({...box,above:1.5}));
 assert.throws(()=>snapshot({price:'',ma:100})); assert.throws(()=>snapshot({...box,valid:0,eligible:0,above:0}));
});
test('budget math keeps original coin mix out of scope',()=>{
 assert.deepEqual(amounts(75,10000,9000),{target:7500,delta:-1500}); assert.throws(()=>amounts(75,-100,9000));
});
const csv=fs.readFileSync(__dirname+'/examples/synthetic-prices.csv','utf8');
const now=new Date('2025-07-20T01:00:00Z');
test('200 dated closes yield expected result with no look-ahead',()=>{
 const s=evaluateCSV(csv,now);assert.equal(s.exposure,75);assert.equal(s.above,2);assert.equal(s.valid,5);assert.equal(s.asOf,'2025-07-19');assert.equal(s.stale,false);
 assert.equal(evaluateCSV(csv,new Date('2025-08-01T00:00:00Z')).stale,true);
});
test('reject duplicate rows, future/incomplete day and gapped BTC',()=>{
 assert.throws(()=>evaluateCSV(csv+'2025-07-19,BTC,105\n',now),/Duplicate/);
 assert.throws(()=>evaluateCSV(csv+'2025-07-20,BTC,105\n',now),/completed/);
 assert.throws(()=>evaluateCSV(csv.replace(/^2025-01-02,BTC,100\n/m,''),now),/200 consecutive/);
});

const test=require('node:test');
const assert=require('node:assert/strict');
require('./combo-history.js');
const {days,simulate,metrics,compare}=require('./combo-engine.js');
const {policy,sample}=globalThis.QSXComboFixture;
test('daily free policy is aligned, and paid reference contains dated month-end evidence only',()=>{
 assert.equal(policy.codes.length,days(policy.anchor,policy.end).length-1);
 assert.equal(policy.codes.length,1035);
 assert.equal(Object.keys(sample).sort().join(','),'btc,dual,free');
 for(const s of Object.values(sample)){
  assert.equal(s.points[0][0],policy.anchor);assert.equal(s.points.at(-1)[0],policy.end);
  assert.equal(s.points.length,35);assert.equal(s.points[0][1],100);
  assert(Math.abs(s.points.at(-1)[1]-100-s.return)<.0051);
 }
});
test('fully invested combined index drifts by price and charges opening fee once',()=>{
 const calendar=['2025-01-01','2025-01-02','2025-01-03'];
 const x=new Map(calendar.map((d,i)=>[d,[10,20,20][i]]));
 const y=new Map(calendar.map((d,i)=>[d,[10,10,20][i]]));
 const v=simulate([x,y],[.5,.5],calendar,()=>1);
 assert(Math.abs(v[1][1]-150/1.001)<1e-8);
 assert(Math.abs(v[2][1]-200/1.001)<1e-8);
 assert.equal(metrics(v).dd,0);
 assert.throws(()=>simulate([x,y],[.6,.5],calendar,()=>1));
});
test('newly listed series clips only the beginning; internal gaps are rejected',()=>{
 const all=days(policy.anchor,policy.end), prices=new Map(all.map((d,i)=>[d,100+i]));
 const newer=new Map(all.slice(300).map((d,i)=>[d,200+i]));
 const actual=compare([prices,newer],[.5,.5],policy);
 assert.equal(actual.start,all[300]);
 newer.delete(all[400]);
 assert.throws(()=>compare([prices,newer],[.5,.5],policy),/coverage/);
});

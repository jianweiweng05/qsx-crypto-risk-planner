'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const fs=require('node:fs');
const {cases,synthetic}=require('./scripts/check_examples.js');
const {calculateLocal}=require('./daily.js'), radar=require('./radar.js');

test('three calendar slices use the frozen spot month-end paths without selecting periods',()=>{
 assert.deepEqual(cases().map(({hold,free})=>[hold,free]),[
  [[83.61,23.98],[71.45,21.99]],[[-8.18,28.90],[-10.65,25.94]],[[-16.35,38.51],[-6.47,20.21]]
 ]);
 const s=synthetic();
 assert.equal(s.exposure,100);
 const pct=v=>Number((v*100).toFixed(2));
 assert.deepEqual(['breadth','hold','fixed'].map(k=>[pct(s.metrics[k].total),pct(s.metrics[k].mdd)]),
  [[5.61,25.61],[2.31,39.29],[1.66,29.47]]);
});

test('daily noon bar input and same CSV cutoff/roster agree after the UTC date advances',async()=>{
 const noon=Date.parse('2026-12-21T12:00:00Z'), DAY=86400000;
 for(const leaders of [9,10]){
  const captures=[];
  const local=await calculateLocal(radar,async url=>{
   const q=new URL(url).searchParams;
   const symbol=q.get('symbol').slice(0,-4);
   const above=symbol==='BTC'||captures.length<=leaders;
   const rows=Array.from({length:201},(_,i)=>{
    const t=noon-(201-i)*DAY;
    return [t,0,0,0,i===200?(above?110:90):100,0,t+DAY-1];
   });
   captures.push({symbol,rows});return {ok:true,json:async()=>rows};
  },noon);
  assert.equal(captures.length,20);
  const csv=['date,symbol,close',...captures.flatMap(({symbol,rows})=>rows.map(row=>[new Date(row[6]+1).toISOString().slice(0,10),symbol,row[4]].join(',')))].join('\n');
  const imported=radar.evaluateCSV(csv,new Date(noon+DAY));
  assert.equal(imported.asOf,local.asOf);assert.equal(imported.exposure,local.exposure);
  assert.equal(local.exposure,leaders===9?75:100);
 }
});

test('both language entrypoints expose a direct route for own data and score link',()=>{
 const ui=fs.readFileSync(require.resolve('./ui.js'),'utf8');
 assert.match(ui,/if\(\['#calculator','#advancedTools','#importData'\]\.includes\(hash\)/);
 for(const file of ['index.html','zh.html']){
  const html=fs.readFileSync(require.resolve('./'+file),'utf8');
  assert.match(html,/href="#importData"/);assert.match(html,/id="importData"/);
  assert.match(html,/id="scoreNext" href="https:\/\/www.quantscopex.com\/(?:zh\/)?score"/);
 }
});

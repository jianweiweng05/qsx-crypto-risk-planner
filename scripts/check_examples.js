'use strict';
// Replay the three contiguous calendar slices of the frozen SPOT example.
// Month-end drawdown is not a replacement for the complete daily-path metric.
const fs=require('node:fs');
const assert=require('node:assert/strict');
require('../combo-history.js');
const {sample}=globalThis.QSXComboFixture;
const QSX=require('../radar.js');
const windows=[
 ['2023-12-31','2024-12-31'],
 ['2024-12-31','2025-12-31'],
 ['2025-12-31','2026-10-31']
];
function measure(points,start,end){
 const window=points.filter(([date])=>date>=start&&date<=end);
 assert.equal(window[0][0],start);
 assert.equal(window.at(-1)[0],end);
 let peak=window[0][1],dd=0;
 for(const [,v] of window){peak=Math.max(peak,v);dd=Math.max(dd,1-v/peak);}
 return [Number(((window.at(-1)[1]/window[0][1]-1)*100).toFixed(2)),
         Number((dd*100).toFixed(2))];
}
function cases(){return windows.map(([start,end])=>({start,end,hold:measure(sample.btc.points,start,end),free:measure(sample.free.points,start,end)}));}
function synthetic(){
 const csv=fs.readFileSync(require.resolve('../examples/synthetic-prices.csv'),'utf8');
 const now=new Date('2026-12-24T12:00:00Z');
 assert.equal(csv.trim(),require('../demo.js')().trim());
 const {exposure,asOf}=QSX.evaluateCSV(csv,now);
 return {asOf,exposure,metrics:QSX.backtestCSV(csv,now,.001,'BTC',70).metrics};
}
if(require.main===module){console.log('Frozen spot monthly paths: return %, month-end drawdown % (not daily)');console.table(cases().map(p=>({...p,hold:p.hold.join(' / '),free:p.free.join(' / ')})));console.log('Synthetic CSV demonstration, NOT market history:',JSON.stringify(synthetic(),null,2));}
module.exports={cases,synthetic};

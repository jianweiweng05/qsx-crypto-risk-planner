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
const now=new Date('2025-02-14T01:00:00Z');
test('README sample reproduces the complete in-browser panel',()=>{
 const builtIn=require('./demo.js')();
 assert.equal(csv,builtIn+'\n');
 const {symbolsCSV,backtestCSV}=require('./radar');
 const names=symbolsCSV(csv,now);assert.equal(names.length,41);
 for(const coin of ['BTC','ETH','SOL','TRX']){
  const a=backtestCSV(csv,now,.001,coin,70), b=backtestCSV(builtIn,now,.001,coin,70);
  assert.deepEqual(a,b);assert.equal(a.series[0].date,'2024-07-19');
 }
});
test('downloadable sample imports and backtests without any user data',()=>{
 const s=evaluateCSV(csv,now), out=require('./radar').backtestCSV(csv,now,.001,'SOL');
 assert.equal(s.asOf,'2025-02-13');assert.equal(s.valid,30);assert.equal(s.stale,false);
 assert.equal(out.series.length,210);assert.equal(out.series.at(-1).date,'2025-02-13');
 assert.equal(evaluateCSV(csv,new Date('2025-02-16T00:00:00Z')).stale,true);
});
test('reject duplicate, incomplete and gapped BTC data',()=>{
 assert.throws(()=>evaluateCSV(csv+'2025-02-13,BTC,105\n',now),/Duplicate/);
 assert.throws(()=>evaluateCSV(csv+'2025-02-14,BTC,105\n',now),/completed/);
 assert.throws(()=>evaluateCSV(csv.replace(/^2025-01-02,BTC,[^\n]+\n/m,''),now),/200 consecutive/);
});
test('fixed exposure endpoints equal cash and buy-and-hold',()=>{
 const {backtestCSV}=require('./radar');
 const zero=backtestCSV(csv,now,.001,'ETH',0), full=backtestCSV(csv,now,.001,'ETH',100);
 assert.ok(zero.series.every(r=>r.fixed===1));
 assert.ok(full.series.every(r=>r.fixed===r.hold));
 assert.throws(()=>backtestCSV(csv,now,.001,'ETH',101),/0–100/);
});
test('fixed exposure is restored at each close and pays trading fees',()=>{
 const dates=Array.from({length:202},(_,i)=>new Date(Date.UTC(2024,0,i+1)).toISOString().slice(0,10));
 const src=['date,symbol,close',...dates.map((d,i)=>d+',BTC,'+(i===201?200:100))].join('\n');
 const {backtestCSV}=require('./radar');
 assert.equal(backtestCSV(src,now,0,'BTC',70).series.at(-1).fixed,1.7);
 const fee=backtestCSV(src,now,.001,'BTC',70);
 assert.ok(fee.series.at(-1).fixed<1.7);
 assert.ok(Math.abs(fee.series[0].fixed-1/1.0007)<1e-12);
});
test('delay: changing the execution-day close cannot change first target allocation',()=>{
 const start=new Date('2025-01-01T00:00:00Z'),day=i=>new Date(+start+i*86400000).toISOString().slice(0,10);
 const make=last=>['date,symbol,close',...Array.from({length:201},(_,i)=>day(i)+',BTC,'+(i<199?100:i===199?110:last))].join('\n');
 const x=require('./radar').backtestCSV(make(50),new Date('2025-09-01Z'));
 const y=require('./radar').backtestCSV(make(170),new Date('2025-09-01Z'));
 assert.equal(x.series.length,1);
 assert.equal(x.series[0].ma,y.series[0].ma);
 assert.ok(Math.abs(x.series[0].ma-1/1.001)<1e-12);
});
test('sample contains 41 selectable coins; breadth uses only first 30 non-BTC',()=>{
 const {symbolsCSV,backtestCSV}=require('./radar');const p=require('./demo')();
 assert.equal(symbolsCSV(p).length,41);
 assert.equal(evaluateCSV(p).eligible,30);
 const btc=backtestCSV(p,new Date(),.001,'BTC'),eth=backtestCSV(p,new Date(),.001,'ETH');
 assert.equal(eth.symbol,'ETH'); assert.equal(eth.series.length,btc.series.length);
 assert.notEqual(eth.metrics.hold.total,btc.metrics.hold.total);
 assert.ok(Object.values(eth.metrics).every(x=>Number.isFinite(x.total)&&x.mdd>=0&&x.mdd<1));
 assert.throws(()=>backtestCSV(p,new Date(),.001,'UNKNOWN'),/Selected asset/);
});
test('comparison data contains only delayed public metrics and quarterly points',()=>{
 const read=fs.readFileSync(__dirname+'/overlay-public.js','utf8');
 const d=JSON.parse(read.trim().slice('const overlayPublic = '.length,-1));
 assert.equal(d.asOf,'2026-10-31');assert.equal(d.assets.length,149);
 for(const a of d.assets){
  assert.deepEqual(Object.keys(a),['asset','from','to','metrics','points']);
  assert.equal(a.metrics.length,4);assert.ok(a.metrics.every(Number.isFinite));
  assert.ok(a.points.every(([day,h,o],i)=>day<=d.asOf && (!i || day>a.points[i-1][0])&&Number.isFinite(h)&&h>0&&Number.isFinite(o)&&o>0));
 }
});

test('public charts share the table window, baseline and terminal returns',()=>{
 const js=fs.readFileSync(__dirname+'/overlay-public.js','utf8').trim();
 const d=JSON.parse(js.slice('const overlayPublic = '.length,-1));
 for(const a of d.assets){
  assert.deepEqual(a.points[0],[a.from,1,1],a.asset);
  const [day,hold,overlay]=a.points.at(-1);
  assert.equal(day,a.to,a.asset);
  // Published NAV rounded to 5 decimals and total return to 2 percent decimals.
  assert.ok(Math.abs(100*(hold-1)-a.metrics[0])<.006,a.asset);
  assert.ok(Math.abs(100*(overlay-1)-a.metrics[2])<.006,a.asset);
  const quarters=a.points.slice(1).map(([date])=>date.slice(0,4)+'-Q'+Math.ceil(Number(date.slice(5,7))/3));
  assert.equal(new Set(quarters).size,quarters.length,a.asset);
 }
});

test('the disclosed demo comparison names the only dual improvement at a fixed 70 percent',()=>{
 const {backtestCSV,symbolsCSV}=require('./radar');
 const csv=require('./demo')();
 const wins=symbolsCSV(csv).filter(symbol=>{
  const {breadth,fixed}=backtestCSV(csv,new Date(),.001,symbol,70).metrics;
  return breadth.total>fixed.total && breadth.mdd<fixed.mdd;
 });
 assert.deepEqual(wins,['BTC']);
});

test('BTC/ETH comparison publishes only three aligned month-end NAV histories and metrics',()=>{
 const js=fs.readFileSync(__dirname+'/position-public.js','utf8').trim();
 const d=JSON.parse(js.slice('const positionPublic = '.length,-1));
 assert.deepEqual(Object.keys(d),['start','end','series','metrics']);
 assert.deepEqual(Object.keys(d.series),['hold','free','overlay']);
 assert.deepEqual(Object.keys(d.metrics),Object.keys(d.series));
 assert.equal(d.start,'2023-12-31');assert.equal(d.end,'2026-10-31');
 for(const key of Object.keys(d.series)){
  const a=d.series[key],m=d.metrics[key];
  assert.deepEqual(Object.keys(m),['total','calmar','drawdown']);
  assert.equal(a.length,35);assert.deepEqual(a[0],[d.start,100]);assert.equal(a.at(-1)[0],d.end);
  assert.deepEqual(a.map(([day])=>day),d.series.hold.map(([day])=>day));
  assert.ok(a.every(([day,nav],i)=>nav>0&&Number.isFinite(nav)&&(!i||day>a[i-1][0])));
  assert.ok(Math.abs(a.at(-1)[1]-100-m.total)<.001);
  assert.ok(Number.isFinite(m.calmar)&&m.drawdown<0);
 }
 assert.equal(d.metrics.overlay.drawdown.toFixed(2),'-25.08');
});

test('daily snapshots follow the 12:00 UTC cut and reject invalid or future records',()=>{
 const {latestClosedNoon,validSnapshot}=require('./daily.js');
 const before=Date.parse('2026-12-21T11:59:59Z'), after=before+1000;
 assert.equal(latestClosedNoon(before),'2026-12-20');
 assert.equal(latestClosedNoon(after),'2026-12-21');
 const d={schema:1,asOf:'2026-12-21',exposure:75,reason:'breadth-weak'};
 assert.equal(validSnapshot(d,before),false);
 assert.equal(validSnapshot(d,after),true);
 assert.equal(validSnapshot({...d,asOf:'2026-02-30'},after),false);
 assert.equal(validSnapshot({...d,exposure:50},after),false);
 const data=require('./daily-allocation.json');
 const js=fs.readFileSync(__dirname+'/daily-snapshot.js','utf8').trim();
 assert.deepEqual(JSON.parse(js.slice('globalThis.QSXDailySnapshot = '.length,-1)),data);
});

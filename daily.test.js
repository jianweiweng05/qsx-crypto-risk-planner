const test=require('node:test');
const assert=require('node:assert/strict');
const {previousClose}=require('./daily.js');
test('compare only the immediately previous verified close, including across reloads',()=>{
 const curr={schema:1,asOf:'2024-03-01',exposure:75,reason:'breadth-weak'};
 const prev={schema:1,asOf:'2024-02-29',exposure:50,reason:'btc-below'};
 assert.equal(previousClose({...curr,previous:prev}),prev);
 assert.equal(previousClose(curr,prev),prev);
 assert.equal(previousClose(curr,{...prev,asOf:'2024-02-28'}),undefined);
 assert.equal(previousClose(curr,{...prev,exposure:100}),undefined);
 assert.equal(previousClose({...curr,previous:prev},{...prev,exposure:75,reason:'breadth-weak'}),undefined);
});

test('schedule the next UTC noon even across a month boundary',()=>{
 const {nextCheck}=require('./daily.js');
 const noon=Date.parse('2026-12-31T12:00:00Z');
 assert.equal(nextCheck(noon-1),1);
 assert.equal(nextCheck(noon),86400000);
 assert.equal(nextCheck(noon+123),86400000-123);
});

test('an open tab downgrades at the cutoff, rechecks on return and handles network failure',async()=>{
 const vm=require('node:vm'), fs=require('node:fs');
 let now=Date.parse('2026-12-21T11:59:00Z');
 const old={schema:1,asOf:'2026-12-20',exposure:50,reason:'btc-below'};
 let snapshot=old;
 const nodes={},events={},timers=new Map();
 const on=(key,fn)=>{events[key]=fn};
 const document={documentElement:{lang:'en'},addEventListener:on,hidden:false,
   getElementById:id=>nodes[id]??={addEventListener:on}};
 const env={Date:class extends Date{static now(){return now;}},document,addEventListener:on,
   AbortController,QSXDailySnapshot:old,fetch:async()=>({ok:!!snapshot,json:async()=>snapshot}),
   setTimeout:(fn,ms)=>{timers.set(fn,ms);return fn;},clearTimeout:fn=>timers.delete(fn)};
 vm.runInNewContext(fs.readFileSync(__dirname+'/daily.js','utf8'),env);
 const tick=()=>new Promise(resolve=>setImmediate(resolve));
 await tick();
 assert.equal(nodes.dailyRefresh.hidden,true);
 assert.equal(timers.size,1);
 const [[wake,delay]]=timers;
 assert.equal(delay,60000);
 now+=delay;
 await wake();
 assert.equal(nodes.dailyStatus.textContent,'Last verified allocation');
 assert.equal(nodes.dailyRefresh.hidden,false);
 assert.match(nodes.dailyDate.textContent,/2026-12-20/);
 snapshot={schema:1,asOf:'2026-12-21',exposure:75,reason:'breadth-weak'};
 events.visibilitychange();
 await tick();
 assert.equal(nodes.dailyStatus.textContent,'Latest completed close');
 assert.match(nodes.dailyExample.textContent,/7,500/);
 assert.match(nodes.dailyReason.textContent,/50% → 75%/);
 snapshot=null;
 events.pageshow({persisted:true});
 await tick();
 assert.equal(nodes.dailyRefresh.hidden,false);
 assert.match(nodes.dailyDate.textContent,/2026-12-21/);
});

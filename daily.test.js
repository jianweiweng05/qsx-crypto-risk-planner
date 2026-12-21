const test=require('node:test');
const assert=require('node:assert/strict');
const {previousClose,calculateLocal}=require('./daily.js');
const radar=require('./radar.js');
const DAY=86400000;
function rows(cutoff,tail,prior=100){
 return Array.from({length:201},(_,i)=>{
  const t=cutoff-(201-i)*DAY;
  return [t,0,0,0,i===200?tail:i===199?prior:100,0,t+DAY-1];
 });
}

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
 let available=true, latest=old.asOf;
 const nodes={},events={},timers=new Map();
 const on=(key,fn)=>{events[key]=fn};
 const document={documentElement:{lang:'en'},addEventListener:on,hidden:false,
   getElementById:id=>nodes[id]??={addEventListener:on}};
 const env={Date:class extends Date{static now(){return now;}},document,addEventListener:on,
   AbortController,URLSearchParams,QSX:radar,QSXDailySnapshot:old,
   fetch:async url=>{
    const q=new URL(url).searchParams;
    const noon=Number(q.get('endTime'))+1;
    return {ok:available&&new Date(noon).toISOString().slice(0,10)===latest,
            json:async()=>rows(noon,q.get('symbol')==='BTCUSDT'&&latest==='2026-12-21'?110:100)};
   },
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
 latest='2026-12-21';
 events.visibilitychange();
 await tick();
 assert.equal(nodes.dailyStatus.textContent,'Latest completed close');
 assert.match(nodes.dailyExample.textContent,/7,500/);
 assert.match(nodes.dailyReason.textContent,/50% → 75%/);
 available=false;
 events.click();
 await tick();
 assert.equal(nodes.dailyRefresh.hidden,false);
 assert.match(nodes.dailyDate.textContent,/2026-12-21/);
});


test('retrieves spot at noon and applies the fixed breadth panel locally',async()=>{
 const noon=Date.parse('2026-12-21T12:00:00Z');
 for(const [leaders,expected] of [[0,75],[9,75],[10,100],[19,100]]){
  let requests=0;
  const out=await calculateLocal(radar,async url=>{
   const u=new URL(url), q=u.searchParams;
   assert.equal(u.hostname,'data-api.binance.vision');
   assert.equal(q.get('endTime'),String(noon-1));
   assert.equal(q.get('timeZone'),'12');
   const btc=q.get('symbol')==='BTCUSDT';
   const top=btc||++requests<=leaders;
   return {ok:true,json:async()=>rows(noon,top?110:90)};
  },noon);
  assert.equal(requests,19);
  assert.equal(out.exposure,expected);
  assert.equal(out.previous.exposure,50);
 }
});
test('BTC below trend skips all peer requests and rejects incorrect close timestamps',async()=>{
 const noon=Date.parse('2026-12-21T12:00:00Z');
 let urls=[];
 const a=await calculateLocal(radar,async url=>{urls.push(url);return {ok:true,json:async()=>rows(noon,90,90)}},noon);
 assert.equal(a.exposure,50);
 assert.equal(urls.length,1);
 const bad=rows(noon,90);bad[200][6]++;
 await assert.rejects(calculateLocal(radar,async()=>({ok:true,json:async()=>bad}),noon),/unverified/);
 await assert.rejects(calculateLocal(radar,async url=>new URL(url).searchParams.get('symbol')==='BTCUSDT'
   ? {ok:true,json:async()=>rows(noon,110)} : {ok:false},noon),/Peer data/);
});

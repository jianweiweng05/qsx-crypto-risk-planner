'use strict';
(function(g){
const DAY=86400000, COST=.001, CHOICES=['BTC','ETH','SOL','BNB','XRP','DOGE','ADA','AVAX','LINK','LTC'];
const time=d=>Date.parse(d+'T00:00:00Z'), date=t=>new Date(t).toISOString().slice(0,10);
function days(a,b){const n=(time(b)-time(a))/DAY;if(!Number.isInteger(n)||n<0||n>1800)throw Error('period');return Array.from({length:n+1},(_,i)=>date(time(a)+i*DAY));}
function simulate(sets,weights,calendar,exposure){
 if(sets.length===0||sets.length>5||sets.length!==weights.length||weights.some(w=>!Number.isFinite(w)||w<=0)||Math.abs(weights.reduce((a,b)=>a+b,0)-1)>1e-8)throw Error('weights');
 let cash=1,hold=0;
 const first=calendar[0],base=sets.map(s=>s.get(first));
 const index=d=>sets.reduce((total,s,i)=>total+weights[i]*s.get(d)/base[i],0);
 let prev=index(first);const out=[[first,100]];
 for(const d of calendar.slice(1)){
  const target=exposure(d);
  const eq=cash+hold, price=index(d);
  if(!Number.isFinite(price)||price<=0||!Number.isFinite(target)||target<0||target>1)throw Error('data');
  let after=eq;
  for(let i=0;i<12;i++)after=eq-COST*Math.abs(after*target-hold);
  hold=after*target;cash=after-hold;
  hold*=price/prev;prev=price;
  out.push([d,100*(cash+hold)]);
 }
 return out;
}
function metrics(path){
 let peak=path[0][1],dd=0;
 for(const [,p] of path){peak=Math.max(peak,p);dd=Math.max(dd,1-p/peak);}
 const ratio=path.at(-1)[1]/path[0][1], cagr=ratio**(365.25/(path.length-1))-1;
 const points=path.filter(([d],i)=>i===0||i===path.length-1||d.slice(0,7)!==path[i+1][0].slice(0,7));
 return {points,return:(ratio-1)*100,dd:dd*100,calmar:dd>0?cagr/dd:null};
}
async function prices(symbol,from,to,fetcher=fetch){
 if(!CHOICES.includes(symbol))throw Error('symbol');
 const last=time(to)+DAY-1,result=new Map();let cursor=time(from);
 for(let page=0;cursor<=last&&page<3;page++){
  const query=new URLSearchParams({symbol:symbol+'USDT',interval:'1d',startTime:cursor,endTime:last,limit:1000});
  const response=await fetcher('https://data-api.binance.vision/api/v3/klines?'+query,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(11000)});
  if(!response.ok)throw Error('network');
  const rows=await response.json();
  if(!Array.isArray(rows)||!rows.length)break;
  for(const row of rows){
   const t=row[0],v=Number(row[4]);
   if(!Number.isInteger(t)||t%DAY||t<cursor||row[6]!==t+DAY-1||row[6]>last||!Number.isFinite(v)||v<=0||result.has(date(t)))throw Error('data');
   result.set(date(t),v);
  }
  cursor=rows.at(-1)[0]+DAY;
  if(rows.length<1000)break;
 }
 if(!result.size)throw Error('data');
 return result;
}
function compare(sets,weights,policy){
 const all=days(policy.anchor,policy.end);
 const start=Math.max(...sets.map(m=>all.findIndex(d=>m.has(d))));
 if(start<0||sets.some(m=>!all.some(d=>m.has(d)))||all.length-start<31)throw Error('coverage');
 const calendar=all.slice(start);
 if(sets.some(m=>!calendar.every(d=>m.has(d))))throw Error('coverage');
 if(policy.codes.length!==all.length-1||/[^012]/.test(policy.codes))throw Error('policy');
 const targets=new Map(all.slice(1).map((d,i)=>[d,[.5,.75,1][Number(policy.codes[i])]]));
 return {start:calendar[0],end:calendar.at(-1),hold:metrics(simulate(sets,weights,calendar,()=>1)),free:metrics(simulate(sets,weights,calendar,d=>targets.get(d)))};
}
const api={CHOICES,days,simulate,metrics,prices,compare};
if(typeof module==='object')module.exports=api;g.QSXCombo=api;
})(globalThis);

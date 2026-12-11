'use strict';
const el = id => document.getElementById(id);
const nfmt = new Intl.NumberFormat(undefined,{maximumFractionDigits:2});
let view;
function show(result, source) {
  view=result;
  el('status').textContent=source;
  el('exposure').textContent=result.exposure+'%';
  const {breadth,above,valid,eligible,trend,gapPct}=result;
  const b={broad:'Breadth does not signal weakness.',weak:'Fewer than half of eligible coins are above their own averages.',ambiguous:'The missing coins could change the breadth verdict. Bitcoin-only rule used.',unavailable:'Not enough breadth data. Bitcoin-only rule used.'}[breadth];
  el('why').textContent='BTC '+(trend==='above'?'above':'at or below')+' its 200-day average ('+nfmt.format(gapPct)+'%). '+(eligible?above+'/'+valid+' valid coins above, '+eligible+' eligible. ':'')+b;
  el('error').textContent='';
  money();
}
function money() {
  try {
    if(!view){el('money').textContent='No calculation';return;}
    const {target,delta}=QSX.amounts(view.exposure,el('budget').value,el('holding').value);
    el('money').textContent='Target '+nfmt.format(target)+' · '+(Math.abs(delta)<.005?'on target':nfmt.format(Math.abs(delta))+(delta>0?' below target':' above target'));
  } catch {el('money').textContent='Enter a valid non-negative budget and holding value.';}
}
function failed(error) {
  view=null;
  el('status').textContent='Not calculated';
  el('exposure').textContent='—';
  el('why').textContent='';
  el('error').textContent=error.message;
  money();
}
function demo() {
  const d={price:105,ma:100,above:9,valid:28,eligible:30};
  for(const x of Object.keys(d)) el(x).value=d[x];
  show(QSX.snapshot(d),'Illustrative demo, not live market data');
}
el('demo').addEventListener('click',demo);
el('budget').addEventListener('input',money);
el('holding').addEventListener('input',money);
el('apply').addEventListener('click',()=>{
  try {show(QSX.snapshot(Object.fromEntries(['price','ma','above','valid','eligible'].map(x=>[x,el(x).value]))),'Manual snapshot, freshness not verified');}
  catch (e) {failed(e);}
});
el('csv').addEventListener('change',async()=>{
  try {
    const f=el('csv').files[0]; if(!f)return;
    if(f.size>2000000)throw Error('CSV must be under 2 MB');
    const d=QSX.evaluateCSV(await f.text());
    show(d,(d.stale?'Historical or delayed data':'Completed UTC day')+' · '+d.asOf+' (not a live feed)');
  } catch(e) {failed(e);}
  finally {el('csv').value='';}
});
demo();

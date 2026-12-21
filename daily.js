'use strict';
(function () {
  const FEED='https://raw.githubusercontent.com/jianweiweng05/qsx-crypto-risk-planner/main/daily-allocation.json';
  const KEY='qsx-free-allocation-v1';
  const REASONS={
    'btc-below':[50,'BTC 不高于 200 日线，保留一半现金。','BTC is at or below its 200-day average; the model keeps half in cash.'],
    'breadth-weak':[75,'BTC 在 200 日线上方，但市场宽度偏弱。','BTC is above its 200-day average, but market breadth is weak.'],
    'breadth-broad':[100,'BTC 在 200 日线上方，至少一半样本币站上各自均线。','BTC is above trend and at least half the peer basket is above its own trend.'],
    'btc-only':[100,'BTC 在 200 日线上方，宽度数据不足，只按 BTC 趋势计算。','BTC is above trend. Breadth is inconclusive, so the model uses BTC only.']
  };
  function latestClosedNoon(now=Date.now()) {
    return new Date(Math.floor((now-43200000)/86400000)*86400000+43200000).toISOString().slice(0,10);
  }
  function validSnapshot(value,now=Date.now()) {
    if(!value||value.schema!==1||typeof value.asOf!=='string'||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(value.asOf)||!Object.hasOwn(REASONS,value.reason))return false;
    const date=new Date(value.asOf+'T12:00:00Z');
    return Number.isFinite(+date)&&date.toISOString().slice(0,10)===value.asOf&&value.asOf<=latestClosedNoon(now)&&value.exposure===REASONS[value.reason][0];
  }
  if(typeof module==='object') module.exports={latestClosedNoon,validSnapshot};
  if(typeof document==='undefined')return;
  const el=id=>document.getElementById(id);
  if(!el('dailyAllocation'))return;
  const cn=document.documentElement.lang==='zh-CN';
  const L=(zh,en)=>cn?zh:en;
  let cache;
  try { cache=JSON.parse(localStorage.getItem(KEY)); } catch {}
  function newest(...copies){
    return copies.filter(v=>validSnapshot(v)).sort((a,b)=>b.asOf.localeCompare(a.asOf))[0];
  }
  let current=newest(cache,globalThis.QSXDailySnapshot);
  function render(value,fromFeed){
    if(!value){
      el('dailyStatus').textContent=L('暂无已核实仓位','No verified allocation available');
      el('dailyValue').textContent='—';el('dailyReason').textContent='';
      el('dailyMeaning').textContent=L('百分比只针对你划给加密资产的预算。','The percentage applies only to your crypto budget.');
      el('dailyRefresh').hidden=false;
      el('dailyDate').textContent=L('联网后可刷新，或用下方计算器自行计算。','Refresh when connected or calculate below.');
      return;
    }
    const fresh=fromFeed&&value.asOf===latestClosedNoon();
    el('dailyStatus').textContent=fresh?L('最新已收盘','Latest completed close'):L('上次已核实仓位','Last verified allocation');
    el('dailyValue').textContent=value.exposure+'%';
    el('dailyMeaning').textContent=L('加密预算里：'+value.exposure+'% 持币，'+(100-value.exposure)+'% 留现金。', 'Of your crypto budget: '+value.exposure+'% invested, '+(100-value.exposure)+'% kept in cash.');
    el('dailyRefresh').hidden=fresh;
    el('dailyReason').textContent=REASONS[value.reason][cn?1:2];
    el('dailyDate').textContent=value.asOf+' · '+L('北京时间 20:00 数据截点','12:00 UTC data cutoff')+(fresh?'':L(' · 并非新一期',' · not a newly verified update'));
  }
  async function refresh(){
    const button=el('dailyRefresh');
    button.disabled=true;
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),4500);
    try {
      const reply=await fetch(FEED,{signal:controller.signal,cache:'no-cache',credentials:'omit',referrerPolicy:'no-referrer'});
      if(!reply.ok)throw Error('Feed unavailable');
      const snapshot=await reply.json();
      if(!validSnapshot(snapshot))throw Error('Invalid snapshot');
      current=newest(snapshot,current);
      if(current===snapshot){
        try {localStorage.setItem(KEY,JSON.stringify(snapshot));}catch {}
      }
      render(current,current===snapshot);
    } catch {
      render(current,false);
    } finally {
      clearTimeout(timer);
      button.disabled=false;
    }
  }
  render(current,false);
  el('dailyRefresh').addEventListener('click',refresh);
  refresh();
})();

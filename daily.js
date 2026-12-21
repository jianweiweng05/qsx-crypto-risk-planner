'use strict';
(function () {
  const SPOT='https://data-api.binance.vision/api/v3/klines';
  const DAY=86400000;
  // Same fixed Binance USDT spot panel and UTC noon cutoff as the QSX free rule.
  const PEERS='ETH BNB SOL XRP DOGE ADA AVAX LINK LTC NEAR UNI AAVE ARB OP SUI RENDER FET TAO PEPE'.split(' ');
  const KEY='qsx-local-allocation-v1';
  const REASONS={
    'btc-below':[50,'BTC 不高于 200 日线，保留一半现金。','BTC is at or below its 200-day average; the model keeps half in cash.'],
    'breadth-weak':[75,'BTC 在 200 日线上方，但市场宽度偏弱。','BTC is above its 200-day average, but market breadth is weak.'],
    'breadth-broad':[100,'BTC 在 200 日线上方，至少一半样本币站上各自均线。','BTC is above trend and at least half the peer basket is above its own trend.'],
    'btc-only':[100,'BTC 在 200 日线上方，宽度数据不足，只按 BTC 趋势计算。','BTC is above trend. Breadth is inconclusive, so the model uses BTC only.']
  };
  function latestClosedNoon(now=Date.now()) {
    return new Date(Math.floor((now-43200000)/86400000)*86400000+43200000).toISOString().slice(0,10);
  }
  function nextCheck(now=Date.now()){
    const boundary=Date.parse(latestClosedNoon(now)+'T12:00:00Z')+86400000;
    return Math.max(1,boundary-now);
  }
  function validSnapshot(value,now=Date.now()) {
    if(!value||value.schema!==1||typeof value.asOf!=='string'||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(value.asOf)||!Object.hasOwn(REASONS,value.reason))return false;
    const date=new Date(value.asOf+'T12:00:00Z');
    return Number.isFinite(+date)&&date.toISOString().slice(0,10)===value.asOf&&value.asOf<=latestClosedNoon(now)&&value.exposure===REASONS[value.reason][0];
  }
  function previousClose(value, ...candidates) {
    if(!value)return undefined;
    const day=new Date(Date.parse(value.asOf+'T12:00:00Z')-86400000).toISOString().slice(0,10);
    const options=[value.previous,...candidates].filter(v=>validSnapshot(v)&&v.asOf===day);
    return options.every(v=>v.exposure===options[0]?.exposure&&v.reason===options[0]?.reason)?options[0]:undefined;
  }
  function spotWindow(rows,boundary){
    if(!Array.isArray(rows))return null;
    const data=rows.filter(r=>Array.isArray(r)&&r[0]>=boundary-200*DAY&&r[0]<boundary);
    if(data.length!==200)return null;
    const closes=[];
    for(let i=0;i<200;i++){
      const r=data[i], open=boundary-(200-i)*DAY;
      if(r[0]!==open||r[6]!==open+DAY-1||
         !['string','number'].includes(typeof r[4])||!Number.isFinite(+r[4])||+r[4]<=0)return null;
      closes.push(+r[4]);
    }
    closes.reverse();
    return {price:closes[0],ma:closes.reduce((a,b)=>a+b,0)/200};
  }
  async function calculateLocal(radar, fetcher, now, signal){
    const asOf=latestClosedNoon(now), cutoff=Date.parse(asOf+'T12:00:00Z');
    async function read(symbol){
      const q=new URLSearchParams({symbol:symbol+'USDT',interval:'1d',timeZone:'12',endTime:String(cutoff-1),limit:'201'});
      const res=await fetcher(SPOT+'?'+q,{signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});
      if(!res.ok)throw Error('Public market data unavailable');
      const rows=await res.json();
      if(!Array.isArray(rows)||rows.length>201)throw Error('Invalid market data');
      return rows;
    }
    const rows=await read('BTC');
    const dates=[cutoff,cutoff-DAY];
    const btc=dates.map(d=>spotWindow(rows,d));
    if(!btc[0])throw Error('Latest BTC close unverified');
    const peerRows=[];
    if(btc.some(b=>b&&b.price>b.ma)){
      for(let i=0;i<PEERS.length;i+=5){
        const batch=await Promise.all(PEERS.slice(i,i+5).map(s=>read(s).catch(()=>null)));
        peerRows.push(...batch);
      }
    }
    const snapshots=dates.map((d,i)=>{
      if(!btc[i])return undefined;
      // Don't mistake transport failures for genuinely missing history.
      if(btc[i].price>btc[i].ma&&peerRows.some(r=>r===null))return undefined;
      const peers=peerRows.map(rows=>spotWindow(rows,d)).filter(Boolean);
      const out=radar.snapshot({...btc[i],above:peers.filter(p=>p.price>p.ma).length,valid:peers.length,eligible:PEERS.length});
      const reason=out.exposure===50?'btc-below':out.exposure===75?'breadth-weak':out.breadth==='broad'?'breadth-broad':'btc-only';
      return {schema:1,asOf:new Date(d).toISOString().slice(0,10),exposure:out.exposure,reason};
    });
    if(!snapshots[0])throw Error('Peer data request failed');
    return {...snapshots[0],previous:snapshots[1]};
  }
  if(typeof module==='object') module.exports={latestClosedNoon,validSnapshot,previousClose,nextCheck,calculateLocal,spotWindow};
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
  let previous=previousClose(current,cache,globalThis.QSXDailySnapshot);
  function render(value,fromFeed){
    const example=el('dailyExample');
    example.hidden=!value;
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
    const money=amount=>amount.toLocaleString('en-US')+' USDT';
    const invested=money(100*value.exposure), cash=money(100*(100-value.exposure));
    example.textContent=L('按这期比例，10,000 USDT 预算中持币 '+invested+'，留现金 '+cash+'。',
      'For a 10,000 USDT budget at this reading, '+invested+' is in crypto and '+cash+' is in cash.');
    el('dailyRefresh').hidden=fresh;
    const change=previous ? (previous.exposure===value.exposure
      ? L('较前一日不变','Unchanged from the previous close')
      : L(previous.exposure+'% → '+value.exposure+'%',previous.exposure+'% → '+value.exposure+'%'))
      : L('暂无前一日记录','No previous-day snapshot');
    el('dailyReason').textContent=change+' · '+REASONS[value.reason][cn?1:2];
    el('dailyDate').textContent=value.asOf+' · '+L('北京时间 20:00 数据截点','12:00 UTC data cutoff')+(fresh?'':L(' · 待联网核实最新一期',' · awaiting the latest verified update'));
  }
  let pending=false, wake, verifiedDate;
  function schedule(verified){
    clearTimeout(wake);
    // Public candles may lag the close. Retry while the open tab is visible.
    const delay=verified||document.hidden ? nextCheck() : Math.min(300000,nextCheck());
    wake=setTimeout(refresh,delay);
  }
  async function refresh(force=false){
    if(!current||current.asOf!==latestClosedNoon())render(current,false);
    if(pending)return;
    if(document.hidden){schedule(false);return;}
    if(force!==true&&verifiedDate===latestClosedNoon()){schedule(true);return;}
    pending=true;
    let verified=false;
    const button=el('dailyRefresh');
    button.disabled=true;
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),10000);
    try {
      const snapshot=await calculateLocal(globalThis.QSX,fetch,Date.now(),controller.signal);
      if(!validSnapshot(snapshot))throw Error('Invalid snapshot');
      const next=newest(snapshot,current);
      previous=previousClose(next,current,previous,cache,globalThis.QSXDailySnapshot);
      current=next;
      if(current===snapshot){
        try {localStorage.setItem(KEY,JSON.stringify({...snapshot,previous:previous && {schema:1,asOf:previous.asOf,exposure:previous.exposure,reason:previous.reason}}));}catch {}
      }
      verified=current===snapshot&&current.asOf===latestClosedNoon();
      verifiedDate=verified?snapshot.asOf:undefined;
      render(current,verified);
    } catch {
      verifiedDate=undefined;
      render(current,false);
    } finally {
      clearTimeout(timer);
      button.disabled=false;
      pending=false;
      schedule(verified);
    }
  }
  render(current,false);
  el('dailyRefresh').addEventListener('click',()=>refresh(true));
  document.addEventListener('visibilitychange',()=>{ if(!document.hidden)refresh(); });
  addEventListener('pageshow',event=>{ if(event.persisted)refresh(); });
  addEventListener('online',refresh);
  refresh();
})();

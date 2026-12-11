(function (root) {
  'use strict';
  function number(value, name, min = 0) {
    if (value == null || String(value).trim() === '') throw Error(name + ' is required');
    const n = Number(value);
    if (!Number.isFinite(n) || n < min) throw Error('Invalid ' + name);
    return n;
  }
  function snapshot(input) {
    const price = number(input.price, 'BTC close', Number.MIN_VALUE);
    const ma = number(input.ma, 'BTC MA200', Number.MIN_VALUE);
    const n = [input.above, input.valid, input.eligible];
    const missing = n.every(x => x === '' || x == null);
    const [above,valid,eligible] = missing ? [0,0,0] : n.map((v,i) => number(v,['above','valid','eligible'][i]));
    if (![above,valid,eligible].every(Number.isInteger) || above > valid || valid > eligible || eligible > 30 || (!missing && !eligible)) throw Error('Require 0 ≤ above ≤ valid ≤ eligible ≤ 30');
    const enough = eligible >= 5 && valid >= Math.max(5,Math.ceil(eligible * .8));
    const broad = enough && above * 2 >= eligible;
    const weak = enough && (above + eligible - valid) * 2 < eligible;
    const breadth = broad ? 'broad' : weak ? 'weak' : enough ? 'ambiguous' : 'unavailable';
    const exposure = price <= ma ? 50 : weak ? 75 : 100;
    return {exposure, trend: price > ma ? 'above' : 'at-or-below', breadth, above, valid, eligible, gapPct: (price/ma-1)*100};
  }
  function amounts(exposure,budget,holding) {
    const target = number(budget,'budget')*exposure/100;
    return {target, delta:target-number(holding,'holdings')};
  }
  const DAY = 86400000;
  function readPanel(csv, now) {
    let [header,...lines] = csv.replace(/^\uFEFF/,'').trim().split(/\r?\n/);
    if (header.trim() !== 'date,symbol,close') throw Error('CSV header must be date,symbol,close');
    const prices = new Map();
    for (const line of lines) {
      if (!line.trim()) continue;
      const parts = line.split(',').map(x=>x.trim());
      const [date,symbol,value] = parts;
      if (parts.length!==3 || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^[A-Z0-9_-]{1,20}$/.test(symbol)) throw Error('Invalid CSV row format');
      const time = Date.parse(date+'T00:00:00Z');
      if (!Number.isFinite(time) || new Date(time).toISOString().slice(0,10)!==date) throw Error('Invalid date');
      if (date >= now.toISOString().slice(0,10)) throw Error('Use completed UTC days only');
      if (!prices.has(symbol)) prices.set(symbol,new Map());
      if (prices.get(symbol).has(time)) throw Error('Duplicate symbol/date');
      prices.get(symbol).set(time,number(value,'close',Number.MIN_VALUE));
    }
    if (!prices.has('BTC') || prices.size>61) throw Error('Provide BTC and at most 60 other symbols');
    return prices;
  }
  function symbolsCSV(csv, now = new Date()) {return [...readPanel(csv,now).keys()];}
  function atDay(prices, end) {
    if (!Number.isFinite(end)) throw Error('Missing BTC close');
    const btcData = prices.get('BTC');
    const dates = Array.from({length:200},(_,i)=>end-i*DAY);
    function latest(m){const v=dates.map(d=>m.get(d));return v.every(Number.isFinite) ? [v[0],v.reduce((a,b)=>a+b,0)/200] : null;}
    const btc = latest(btcData);
    if (!btc) throw Error('BTC needs 200 consecutive daily closes');
    // CSV row order states the fixed breadth roster: first 30 distinct non-BTC tickers.
    const roster = [...prices.entries()].filter(([id])=>id!=='BTC').slice(0,30);
    const peers = roster.map(([,m])=>latest(m)).filter(Boolean);
    const eligible = roster.length;
    const out = snapshot({price:btc[0],ma:btc[1], ...(eligible ? {above:peers.filter(([p,m])=>p>m).length,valid:peers.length,eligible}: {})});
    return out;
  }
  function evaluateCSV(csv, now = new Date()) {
    const prices=readPanel(csv,now);
    const end = Math.max(...prices.get('BTC').keys());
    const newest = Math.max(...Array.from(prices.values(), m => Math.max(...m.keys())));
    const asOf = new Date(end).toISOString().slice(0,10);
    const stale = newest>end || now.getTime() - (end+DAY) >= DAY;
    return {...atDay(prices,end), asOf, stale};
  }
  function backtestCSV(csv, now = new Date(), fee = .001, symbol = 'BTC', fixedPct = 70) {
    if (!Number.isFinite(fee) || fee < 0 || fee >= 1) throw Error('Invalid fee');
    if (!Number.isFinite(fixedPct) || fixedPct < 0 || fixedPct > 100) throw Error('Fixed exposure must be 0–100%');
    const prices=readPanel(csv,now), btc=prices.get('BTC');
    const asset=prices.get(symbol);
    if(!asset)throw Error('Selected asset is not in this CSV');
    const days=[...btc.keys()].sort((a,b)=>a-b);
    if (days.length<201 || days.some((d,i)=>i && d-days[i-1]!==DAY)) throw Error('Backtest needs at least 201 consecutive BTC closes');
    const fresh=()=>({units:0,cash:1,peak:1,mdd:0,nav:1,changes:0});
    const states={breadth:fresh(),ma:fresh(),hold:fresh(),fixed:fresh()};
    const first=days.findIndex((d,i)=>i>=200&&asset.has(d));
    if(first<0)throw Error('No selected-asset prices after the BTC signal warm-up');
    const lastAsset=Math.max(...asset.keys());
    const daysBack=days.slice(first).filter(d=>d<=lastAsset);
    if(daysBack.some(d=>!asset.has(d)))throw Error('Selected-asset closes have gaps in the test window');
    const series=[]; let prior=atDay(prices,days[first-1]);
    for (const day of daysBack) {
      const price=asset.get(day);
      const w={breadth:prior.exposure/100,ma:prior.trend==='above'?1:.5,hold:1,fixed:fixedPct/100};
      for (const key of Object.keys(states)) {
        const a=states[key], old=a.units*price, nav=old+a.cash, t=w[key];
        // Target risky value x equals target weight times post-fee NAV.
        const x=t*(nav + (t*nav>=old ? fee*old : -fee*old))/(1+(t*nav>=old ? t*fee : -t*fee));
        a.nav=nav-fee*Math.abs(x-old);
        a.units=x/price;a.cash=a.nav-x;
        a.peak=Math.max(a.peak,a.nav);a.mdd=Math.max(a.mdd,1-a.nav/a.peak);
        // Count changes to target weights, not maintenance rebalances.
        if(a.lastWeight!==t)a.changes++;
        a.lastWeight=t;
      }
      series.push({date:new Date(day).toISOString().slice(0,10),breadth:states.breadth.nav,ma:states.ma.nav,hold:states.hold.nav,fixed:states.fixed.nav});
      prior=atDay(prices,day);
    }
    const metrics=Object.fromEntries(Object.entries(states).map(([k,a])=>[k,{total:a.nav-1,mdd:a.mdd,changes:a.changes}]));
    return {series,metrics,symbol};
  }
  const api={snapshot,amounts,evaluateCSV,backtestCSV,symbolsCSV};
  if (typeof module==='object') module.exports=api; else root.QSX=api;
})(globalThis);

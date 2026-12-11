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
  function evaluateCSV(csv, now = new Date()) {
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
    if (!prices.has('BTC') || prices.size>31) throw Error('Provide BTC and at most 30 other symbols');
    const end = Math.max(...prices.get('BTC').keys());
    if (!Number.isFinite(end)) throw Error('Missing BTC close');
    const btcData = prices.get('BTC');
    const newest = Math.max(...Array.from(prices.values(), m => Math.max(...m.keys())));
    const dates = Array.from({length:200},(_,i)=>end-i*86400000);
    function latest(m){const v=dates.map(d=>m.get(d));return v.every(Number.isFinite) ? [v[0],v.reduce((a,b)=>a+b,0)/200] : null;}
    const btc = latest(btcData);
    if (!btc) throw Error('BTC needs 200 consecutive daily closes');
    const peers = [...prices.entries()].filter(([id])=>id!=='BTC').map(([,m])=>latest(m)).filter(Boolean);
    const eligible = prices.size-1;
    const out = snapshot({price:btc[0],ma:btc[1], ...(eligible ? {above:peers.filter(([p,m])=>p>m).length,valid:peers.length,eligible}: {})});
    const asOf = new Date(end).toISOString().slice(0,10);
    const stale = newest>end || now.getTime() - (end+86400000) >= 24*3600000;
    return {...out, asOf, stale};
  }
  const api={snapshot,amounts,evaluateCSV};
  if (typeof module==='object') module.exports=api; else root.QSX=api;
})(globalThis);

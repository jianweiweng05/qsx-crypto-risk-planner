'use strict';
const el = id => document.getElementById(id);
const nfmt = new Intl.NumberFormat(undefined,{maximumFractionDigits:2});
const zh = document.documentElement.lang==='zh-CN';
const L = (en,cn) => zh ? cn : en;
let view, comparison, activeCSV, activeSynthetic, activeFeed;
const root='https://www.quantscopex.com';
const hosted=location.origin==='https://jianweiweng05.github.io'&&location.pathname.startsWith('/qsx-crypto-risk-planner/');
const via=new URLSearchParams(location.search).get('via');
const fromScore=hosted&&via==='score';
// Remember only whether this entry needs fresh user input after a reload.
// Do not store file contents, filenames, prices, budget or holdings.
function needsInput(value){
  try { history.replaceState({...history.state,plannerInput:value},''); } catch {}
}
let inputRevision=0, renderedFixed;
function setLanguageLink(){
  const link=el('cn');
  const u=new URL(zh?'index.html':'zh.html',document.baseURI);
  if(['score','readme','arranged'].includes(via))u.searchParams.set('via',via);
  // Only pass public synthetic controls between the language pages.
  if(activeSynthetic && comparison){
    if(comparison.symbol!=='BTC')u.searchParams.set('demoAsset',comparison.symbol);
    if(renderedFixed!==70)u.searchParams.set('demoFixed',String(renderedFixed));
  }
  if(['#dailyAllocation','#replay','#calculator','#advancedTools','#importData'].includes(location.hash))u.hash=location.hash;
  link.href=u.href;
}
setLanguageLink();
if(['score','readme','arranged'].includes(via))for(const id of ['plannerHome','comboEntry','comboNext']){
  const link=el(id);if(!link)continue;
  const u=new URL(link.href);u.searchParams.set('via',via);link.href=u.href;
}

addEventListener('hashchange',setLanguageLink);
function trackedLink(path, slot, asset){
  const url=new URL(root+(zh?'/zh':'')+path);
  if(asset)url.searchParams.set('asset',asset);
  if(hosted)for(const [k,v] of Object.entries({utm_source:'github',utm_medium:'referral',utm_campaign:'crypto_risk_planner',utm_content:fromScore?'score_'+slot:via==='readme'?'readme_'+slot:via==='arranged'?'arranged_'+slot:slot}))url.searchParams.set(k,v);
  return url;
}
for(const [id,slot] of [['dailyOverlay','daily_overlay'],['historyOverlay','history_overlay']]){
  if(!el(id))continue;
  const url=trackedLink('/tools',slot);
  url.hash='historical-delivery';
  el(id).href=url.href;
}
if(el('scoreNext'))el('scoreNext').href=trackedLink('/score','strategy_score').href;
const footerOverlay=trackedLink('/tools','product_footer');
footerOverlay.hash='overlay-subscription';
if(el('footerOverlay'))el('footerOverlay').href=footerOverlay.href;
const footerDual=trackedLink('/model-portfolios','product_footer');
footerDual.hash='delivery-sample';
if(el('footerDual'))el('footerDual').href=footerDual.href;
const paths={breadth:['#92bcff','Free Allocation','免费仓位'],hold:['#f6c987','Buy & hold','持有'],fixed:['#c8a9ff','Fixed exposure','固定仓位']};
const replaySection=el('calculator')||el('replay');
function chartLabels(svg,min,max,left,right){
  const ns='http://www.w3.org/2000/svg';
  for(const [value,x,y,anchor] of [[max.toFixed(2),14,12,'start'],[min>0&&min<.01?min.toPrecision(3):min.toFixed(2),14,177,'start'],[left,12,198,'start'],[right,588,198,'end']]){
    const label=document.createElementNS(ns,'text');
    label.setAttribute('x',x);label.setAttribute('y',y);label.setAttribute('text-anchor',anchor);label.setAttribute('fill','#adbed0');label.setAttribute('font-size','11');label.textContent=value;svg.append(label);
  }
}
function showReplay(data, demo) {
  comparison=data;
  if(el('spotCase'))el('spotCase').hidden=!demo;
  renderedFixed=Number(el('fixedPct').value);
  el('download').disabled=false;
  const start=data.series[0].date, end=data.series.at(-1).date;
  el('replayNote').textContent=(demo?L('Synthetic example, not actual market history. ','合成示例，不是真实行情。'):activeFeed?activeFeed+' · ':L('CSV input. ','自选 CSV。'))+data.symbol+' · '+start+' → '+end;
  replaySection.hidden=false;
  const ns='http://www.w3.org/2000/svg', svg=el('curve'), tbody=el('rows');
  svg.replaceChildren();tbody.replaceChildren();
  const sample=[{hold:1,ma:1,breadth:1,fixed:1},...data.series];
  let min=1,max=1;
  for(const row of sample)for(const id in paths){min=Math.min(min,row[id]);max=Math.max(max,row[id]);}
  const range=Math.max(max-min,.0001);
  for(const [id,[color,en,cn]] of Object.entries(paths)){
    const line=document.createElementNS(ns,'polyline');
    line.setAttribute('points',sample.map((x,i)=>(10+i*580/(sample.length-1)).toFixed(2)+','+(185-170*(x[id]-min)/range).toFixed(2)).join(' '));
    line.setAttribute('stroke',color);line.setAttribute('fill','none');line.setAttribute('stroke-width','2');svg.append(line);
    const tr=document.createElement('tr'), name=document.createElement('th');
    name.scope='row';name.dataset.series=id;name.textContent=L(en,cn)+(id==='fixed'?' '+Number(el('fixedPct').value)+'%':'');tr.append(name);
    for(const v of [data.metrics[id].total,Math.abs(data.metrics[id].mdd)]){const td=document.createElement('td');td.textContent=(100*v).toFixed(2)+'%';tr.append(td);}
    tbody.append(tr);
  }
  chartLabels(svg,min,max,start,end);
}
function hideReplay(){
  replaySection.hidden=true;
  comparison=null;activeCSV=null;activeSynthetic=false;
  setLanguageLink();
  if(el('spotCase'))el('spotCase').hidden=true;
  el('download').disabled=true;
  if(el('overlayAvailability'))el('overlayAvailability').hidden=true;
  setResultLinks('');
}
function options(id, names, initial){
  const select=el(id);select.replaceChildren();
  for(const name of names){const option=document.createElement('option');option.value=name;option.textContent=name;select.append(option);}
  select.value=initial;
}
function setResultLinks(symbol){
  const latest=el('resultOverlay'), dual=el('resultDual');
  if(!latest||!dual)return;
  const supported=overlayMap.has(symbol);
  latest.hidden=!supported;
  if(supported){
    const u=trackedLink('/tools','same_coin_result',symbol);u.hash='frozen-evidence';
    latest.href=u.href;
    latest.textContent=L('See '+symbol+' history with QSX Overlay →','看 '+symbol+' 的 Overlay 历史对照 →');
  }else latest.removeAttribute('href');
  dual.hidden=!['BTC','ETH'].includes(symbol);
  if(!dual.hidden){
    const u=trackedLink('/model-portfolios','btc_eth_result');u.hash='delivery-sample';
    dual.href=u.href;
  }else dual.removeAttribute('href');
}
function updateBacktest(){
  const symbol=el('asset').value;
  if(el('spotCase'))el('spotCase').hidden=true;
  if(el('overlayAvailability'))el('overlayAvailability').hidden=true;
  try {
    const fixed=el('fixedPct');
    if(fixed.value===''||!fixed.checkValidity())throw Error(L('Enter a fixed exposure from 0 to 100%.','请输入 0 到 100 之间的固定仓位。'));
    showReplay(QSX.backtestCSV(activeCSV,new Date(),.001,symbol,Number(fixed.value)),activeSynthetic);
    setResultLinks(symbol);
    el('error').textContent='';
    if(el('overlayAsset') && overlayMap.has(symbol)){
      el('overlayAsset').value=symbol;updateOverlay();
      if(el('overlayAvailability'))el('overlayAvailability').hidden=true;
    }else if(el('overlayAvailability')){
      el('overlayAvailability').textContent=L('The public Overlay snapshot does not cover ','本期 Overlay 公开存档未覆盖 ')+symbol+L('. Below you can view a different coin.','；下方仍可查看其他币种。');
      el('overlayAvailability').hidden=false;
    }
  } catch(e){
    setResultLinks('');comparison=null;el('curve').replaceChildren();el('rows').replaceChildren();el('replayNote').textContent=symbol+' · '+L('No comparable data','没有可比数据');el('download').disabled=true;
    el('error').textContent=L('Backtest not available: ','回测不可用：')+e.message;
  }
  setLanguageLink();
}
function loadBacktest(csv, synthetic, feed, initial='BTC'){
  activeCSV=csv;activeSynthetic=synthetic;activeFeed=feed;replaySection.hidden=false;
  const names=QSX.symbolsCSV(csv);
  options('asset',names,names.includes(initial)?initial:'BTC');
  updateBacktest();
}
el('asset').addEventListener('change',updateBacktest);
el('fixedPct').addEventListener('change',()=>{if(activeCSV)updateBacktest();});
const overlayMap=new Map(overlayPublic.assets.map(x=>[x.asset,x]));
const preferred=['BTC','ETH','SOL','BNB','XRP','DOGE','ADA','TRX','ZEC'];
if(el('overlayAsset'))options('overlayAsset',[...preferred.filter(x=>overlayMap.has(x)), ...[...overlayMap.keys()].filter(x=>!preferred.includes(x)).sort()],'BTC');
const overlayNames=[[L('Overlay','Overlay 仓位风控'),'#74e6c2',2,3],[L('Buy & hold','持有'),'#f6c987',0,1]];
function updateOverlay(){
  const a=overlayMap.get(el('overlayAsset')?.value);
  if(!a)return;
  const url=trackedLink('/tools','public_archive_panel',a.asset);url.hash='frozen-evidence';
  const latest=el('overlayLink'), archive=el('overlayArchive');
  latest.hidden=false; // The catalog includes validated Chinese tickers.
  latest.href=url.href;
  latest.textContent=L('See the latest public '+a.asset+' comparison on QuantScopeX →','到官网看 '+a.asset+' 的最新公开对照 →');
  const archiveURL=new URL('https://www.quantscopex.com/api/overlay/evidence/source');
  archiveURL.searchParams.set('asOf',overlayPublic.asOf);
  archive.href=archiveURL.href;
  el('overlayNote').textContent=a.asset+' · '+a.from+' → '+a.to+' · '+L('Public snapshot through ','公开数据截至 ')+overlayPublic.asOf;
  const svg=el('overlayCurve'), tb=el('overlayRows');svg.replaceChildren();tb.replaceChildren();
  const data=a.points.map(([d,hold,over])=>[Date.parse(d+'T00:00:00Z'),hold,over]);
  const min=Math.min(...data.flatMap(x=>x.slice(1))),max=Math.max(...data.flatMap(x=>x.slice(1)));
  const left=data[0][0], right=data.at(-1)[0];
  const base=185-170*(1-min)/Math.max(.0001,max-min);
  const guide=document.createElementNS('http://www.w3.org/2000/svg','line');
  for(const [key,value] of Object.entries({x1:10,x2:590,y1:base,y2:base,stroke:'#879ab0','stroke-dasharray':'6 5'}))guide.setAttribute(key,value);
  svg.append(guide);
  for(const [name,color,ri,di] of overlayNames){
    const line=document.createElementNS('http://www.w3.org/2000/svg','polyline'), ii=ri===2?2:1;
    line.setAttribute('points',data.map(x=>(10+580*(x[0]-left)/Math.max(1,right-left)).toFixed(2)+','+(185-170*(x[ii]-min)/Math.max(.0001,max-min)).toFixed(2)).join(' '));
    line.setAttribute('stroke',color);line.setAttribute('fill','none');line.setAttribute('stroke-width','2');svg.append(line);
    const tr=document.createElement('tr'),th=document.createElement('th');
    th.scope='row';th.style.color=color;th.textContent=name;tr.append(th);
    for(const v of [a.metrics[ri],Math.abs(a.metrics[di])]){const td=document.createElement('td');td.textContent=v.toFixed(2)+'%';tr.append(td);}
    tb.append(tr);
  }
  chartLabels(svg,min,max,a.points[0][0],a.points.at(-1)[0]);
}
el('overlayAsset')?.addEventListener('change',updateOverlay);
updateOverlay();
el('download').addEventListener('click',()=>{
  if(!comparison)return;
  const csv=['date,ma200_breadth,ma200_only,asset_hold',...comparison.series.map(r=>[r.date,r.breadth,r.ma,r.hold].join(','))].join('\n');
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv'})), a=document.createElement('a');
  a.href=url;a.download='qsx-crypto-risk-planner.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
function loadSample(params){
  inputRevision++;
  try{
    const csv=sampleCloses();
    show(QSX.evaluateCSV(csv),L('Synthetic historical snapshot, not live','合成历史示例，不是实时行情'));
    const fixed=params?.get('demoFixed');
    if(fixed && /^\d{1,3}(?:\.\d)?$/.test(fixed) && Number(fixed)<=100)el('fixedPct').value=fixed;
    loadBacktest(csv,true,undefined,params?.get('demoAsset'));
  }catch(e){failed(e);}
}
el('backDemo').addEventListener('click',()=>{needsInput(false);loadSample();});
function show(result, source) {
  view=result;
  el('status').textContent=source;
  el('exposure').textContent=result.exposure+'%';
  const {breadth,above,valid,eligible,trend,gapPct}=result;
  const b={broad:L('Breadth does not signal weakness.','市场宽度未显示偏弱。'),weak:L('Fewer than half of eligible coins are above their own averages.','不到半数候选币站上各自均线。'),ambiguous:L('Missing coins could change the breadth verdict. Bitcoin-only rule used.','缺失币可能改变结论，退回 BTC 单线规则。'),unavailable:L('Not enough breadth data. Bitcoin-only rule used.','宽度数据不足，退回 BTC 单线规则。')}[breadth];
  el('why').textContent=zh ? ('BTC '+(trend==='above'?'站上':'等于或低于')+' 200 日线（偏离 '+nfmt.format(gapPct)+'%）。'+(eligible?above+'/'+valid+' 个有效币站上均线，候选 '+eligible+' 个。':'')+b) : 'BTC '+(trend==='above'?'above':'at or below')+' its 200-day average ('+nfmt.format(gapPct)+'%). '+(eligible?above+'/'+valid+' valid coins above, '+eligible+' eligible. ':'')+b;
  el('error').textContent='';
  money();
}
function money() {
  try {
    if(!view){el('money').textContent=L('No calculation','暂无计算结果');return;}
    const {target,delta}=QSX.amounts(view.exposure,el('budget').value,el('holding').value);
    el('money').textContent=L('Target ','目标 ')+nfmt.format(target)+' · '+(Math.abs(delta)<.005?L('on target','等于目标'):L(nfmt.format(Math.abs(delta))+(delta>0?' below target':' above target'),(delta>0?'当前低于目标 ':'当前高于目标 ')+nfmt.format(Math.abs(delta))));
  } catch {el('money').textContent=L('Enter a valid non-negative budget and holding value.','请输入有效的非负预算和持仓金额。');}
}
function failed(error) {
  hideReplay();
  view=null;
  el('status').textContent=L('Not calculated','未计算');
  el('exposure').textContent='—';
  el('why').textContent='';
  el('error').textContent=error.message;
  money();
}
function demo() {
  inputRevision++;needsInput(true);
  hideReplay();
  const d={price:105,ma:100,above:9,valid:28,eligible:30};
  for(const x of Object.keys(d)) el(x).value=d[x];
  show(QSX.snapshot(d),L('Illustrative demo, not live market data','手填示例，不是实时行情'));
}
el('demo').addEventListener('click',demo);
el('budget').addEventListener('input',money);
el('holding').addEventListener('input',money);
el('apply').addEventListener('click',()=>{
  inputRevision++;needsInput(true);
  hideReplay();
  try {show(QSX.snapshot(Object.fromEntries(['price','ma','above','valid','eligible'].map(x=>[x,el(x).value]))),L('Manual snapshot, freshness not verified','手填快照，未核实数据时间'));}
  catch (e) {failed(e);}
});
el('csv').addEventListener('change',async()=>{
  const f=el('csv').files[0]; if(!f)return;
  const revision=++inputRevision;
  needsInput(true);
  hideReplay();
  try {
    if(f.size>2000000)throw Error(L('CSV must be 2 MB or smaller.','CSV 文件不能超过 2 MB。'));
    const csv=await f.text();
    if(revision!==inputRevision)return;
    const d=QSX.evaluateCSV(csv);
    show(d,(d.stale?L('Historical or delayed data','历史或延后数据'):L('Completed UTC day','已收盘 UTC 日线'))+' · '+d.asOf);
    try{loadBacktest(csv,false);}catch(e){
      el('error').textContent=L('Snapshot loaded. Backtest not available: ','仓位已算出；回测不可用：')+e.message;
    }
  } catch(e) {if(revision===inputRevision)failed(e);}
  finally {if(el('csv').files[0]===f)el('csv').value='';}
});
if(history.state?.plannerInput){
  failed(Error(L('Reimport your CSV or recalculate your manual inputs. No file was saved.',
    '请重新导入 CSV 或确认手填参数后再计算。本工具未保存导入文件。')));
}else{
  loadSample(new URLSearchParams(location.search));
}
// Browsers may restore form controls after deferred scripts and pageshow.
// A BFCache hit already retains the original data and the live UI.
addEventListener('pageshow',event=>{
  if(event.persisted){money();return;}
  setTimeout(()=>{
    money();
    if(activeCSV && (comparison?.symbol!==el('asset').value ||
        Number(el('fixedPct').value)!==renderedFixed || !el('fixedPct').value))updateBacktest();
    updateOverlay();
  },0);
});
function openDestination(){
  const hash=location.hash;
  if(!['#dailyAllocation','#replay','#calculator','#advancedTools','#importData'].includes(hash))return;
  if(['#calculator','#advancedTools','#importData'].includes(hash)&&el('advancedTools'))el('advancedTools').open=true;
  const destination=hash==='#calculator'&&replaySection.hidden ? el('advancedTools') : el(hash.slice(1));
  requestAnimationFrame(()=>destination?.scrollIntoView());
}
addEventListener('hashchange',openDestination);
openDestination();

// The public BTC/ETH comparison is a single frozen website study, not joined to user CSV data.
function showPublicStudy(data) {
  const svg=el('historyCurve'), ns='http://www.w3.org/2000/svg';
  const create=(tag,attrs,parent=svg)=>{
    const n=document.createElementNS(ns,tag);
    for(const [key,value] of Object.entries(attrs))n.setAttribute(key,value);
    parent.append(n);return n;
  };
  const methods=[
    ['hold',L('Buy & hold','直接持有'),'#f6c987','5 4'],
    ['free',L('Free Allocation','免费仓位'),'#92bcff',''],
    ['overlay','Overlay','#74e6c2','']
  ];
  const t=d=>Date.parse(d+'T00:00:00Z');
  const x=d=>43+539*(t(d)-t(data.start))/(t(data.end)-t(data.start));
  const values=Object.values(data.series).flatMap(a=>a.map(([,v])=>v));
  const step=50, lo=Math.floor(Math.min(...values)/step)*step, hi=Math.ceil(Math.max(...values)/step)*step;
  const y=v=>188-164*(v-lo)/(hi-lo);
  for(let tick=lo;tick<=hi;tick+=step){
    create('line',{x1:43,x2:582,y1:y(tick),y2:y(tick),stroke:tick===100?'#667a90':'#293c51','stroke-dasharray':tick===100?'4 4':''});
    create('text',{x:34,y:y(tick)+4,'text-anchor':'end',fill:'#adbed0','font-size':13}).textContent=String(tick);
  }
  for(const d of ['2024-01-01','2025-01-01','2026-01-01',data.end]){
    const last=d===data.end;
    create('text',{x:x(d),y:208,'text-anchor':last?'end':'start',fill:'#adbed0','font-size':14}).textContent=last?d.slice(0,7):d.slice(0,4);
  }
  const legend=el('historyLegend'), rows=el('historyRows');
  for(const [key,name,color,dash] of methods){
    const li=document.createElement('li');
    const swatch=document.createElement('span');swatch.className=dash?'dash':'solid';swatch.style.color=color;
    swatch.setAttribute('aria-hidden','true');
    li.append(swatch,document.createTextNode(name));legend.append(li);
    create('polyline',{points:data.series[key].map(([d,v])=>x(d).toFixed(2)+','+y(v).toFixed(2)).join(' '),stroke:color,'stroke-width':key==='overlay'?3:2.4,'stroke-dasharray':dash,fill:'none','stroke-linejoin':'round'});
    const tr=document.createElement('tr'), th=document.createElement('th');
    th.scope='row';th.style.color=color;tr.append(th);
    if(key==='overlay'){
      const link=document.createElement('a'), icon=document.createElement('span');
      const url=trackedLink('/tools','overlay_table','BTC');url.hash='historical-delivery';
      link.href=url.href;link.className='overlay-table-link';
      link.setAttribute('aria-label',L('Overlay: see the delivery sample','Overlay：查看官网交付样例'));
      icon.textContent='↗';icon.className='overlay-link-icon';icon.setAttribute('aria-hidden','true');
      const label=document.createElement('span');label.className='overlay-link-label';label.textContent=name;
      link.append(label,icon);th.append(link);
      if('IntersectionObserver' in window&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
        const observer=new IntersectionObserver(([entry])=>{
          if(!entry.isIntersecting)return;
          link.classList.add('show-hint');
          observer.disconnect();
        },{threshold:.7});
        observer.observe(link);
      }
    }else th.textContent=name;
    const {total,drawdown,calmar}=data.metrics[key];
    for(const value of [(total>=0?'+':'')+total.toFixed(2)+'%',Math.abs(drawdown).toFixed(2)+'%',calmar.toFixed(2)]){
      const td=document.createElement('td');td.textContent=value;tr.append(td);
    }
    rows.append(tr);
  }
  el('historyPeriod').textContent=L('2024-01-01 to ','2024-01-01 至 ')+data.end+L(' · BTC/ETH start at 50/50 · Starting value 100',' · BTC/ETH 起始各半 · 净值起点 100');

}
if(el('historyCurve') && typeof positionPublic!=='undefined')showPublicStudy(positionPublic);

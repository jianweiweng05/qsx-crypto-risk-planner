'use strict';
(() => {
const $=id=>document.getElementById(id), zh=document.documentElement.lang==='zh-CN', T=(en,cn)=>zh?cn:en;
const {CHOICES,prices,compare}=globalThis.QSXCombo,{policy,sample}=globalThis.QSXComboFixture;
const label=(tag,value)=>{const x=document.createElement(tag);x.textContent=value;return x;};
const svgTag=(tag,attrs)=>{const x=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))x.setAttribute(k,v);return x;};
const colors=['#f6c987','#92bcff'];
const fmt=(n,sign=false)=>n===null?'—':(sign&&n>0?'+':'')+n.toFixed(2)+'%';

const hosted=location.origin==='https://jianweiweng05.github.io'&&location.pathname.startsWith('/qsx-crypto-risk-planner/');
const via=new URLSearchParams(location.search).get('via');
if(['score','readme','arranged'].includes(via))for(const id of ['comboLanguage','plannerHome','comboEntry','allocationNext']){
 const url=new URL($(id).href);url.searchParams.set('via',via);$(id).href=url.href;
}
function delivery(id, path, slot, anchor){
 const url=new URL('https://www.quantscopex.com'+(zh?'/zh':'')+path);
 const prefix=['score','readme','arranged'].includes(via)?via+'_':'';
 if(hosted)url.search=new URLSearchParams({utm_source:'github',utm_medium:'referral',
   utm_campaign:'crypto_risk_planner',utm_content:prefix+slot});
 if(anchor)url.hash=anchor;
 $(id).href=url.href;
}
delivery('comboOverlay','/tools','combo_overlay','historical-delivery');
delivery('comboDual','/model-portfolios','combo_dual','delivery-sample');
delivery('comboScore','/score','combo_strategy_score');
$('dualMetrics').textContent=T(
 'Separate model history · 2024-01-01 to '+policy.end+' · Return '+fmt(sample.dual.return,true)+', max drawdown '+fmt(sample.dual.dd)+', Calmar '+sample.dual.calmar.toFixed(2)+'.',
 '独立模型历史 · 2024-01-01 至 '+policy.end+' · 累计收益 '+fmt(sample.dual.return,true)+'，最大回撤幅度 '+fmt(sample.dual.dd)+'，卡玛 '+sample.dual.calmar.toFixed(2)+'。');
const cache=new Map();
let rows=[],busy=false,example=false;
function fieldStatus(text,error=false){
 $('comboStatus').textContent=text;
 $('comboStatus').toggleAttribute('data-error',error);
}
function equalize(){
 const hundred=10000,left=hundred%rows.length, share=Math.floor(hundred/rows.length);
 rows.forEach((x,i)=>x.weight.value=((share+(i<left?1:0))/100).toFixed(2));
 changed();
}
function dirty(){
 example=false;
 $('comboOutput').hidden=true;
 $('comboExample').hidden=true;
 fieldStatus(T('Run the comparison for this mix.','请点「计算对照」查看当前组合的结果。'));
}
function changed(){
 const sum=rows.reduce((s,x)=>s+Number(x.weight.value),0);
 const ok=rows.every(x=>x.weight.value!==''&&Number(x.weight.value)>0)&&Math.abs(sum-100)<.000001;
 $('weightTotal').textContent=T('Total: ','合计：')+sum.toFixed(2)+'%'+(ok?'':T(' · positive weights must add up to 100%',' · 每个权重要大于 0，合计须为 100%'));
 $('runCombo').disabled=busy||!ok;
 $('addCoin').disabled=busy||rows.length>=5;
 $('equalCoins').disabled=busy;
 $('resetCoins').disabled=busy;
 const chosen=new Set(rows.map(x=>x.select.value));
 rows.forEach((r,i)=>{
  r.select.setAttribute('aria-label',T('Coin ','币种 ')+(i+1));r.weight.setAttribute('aria-label',T('Weight in percent for ','权重（%）：')+r.select.value);
  for(const option of r.select.options)option.disabled=option.value!==r.select.value&&chosen.has(option.value);
  r.remove.disabled=busy||rows.length===1;
  r.select.disabled=busy;r.weight.disabled=busy;
 });
}
function row(symbol,weight){
 const root=label('div','');root.className='combo-line';
 const select=label('select','');
 for(const s of CHOICES){const opt=label('option',s);opt.value=s;select.append(opt);}
 select.value=symbol;
 const input=label('input','');input.type='number';input.min='.01';input.max='100';input.step='.01';input.value=weight;input.required=true;
 const rm=label('button','×');rm.type='button';rm.setAttribute('aria-label',T('Remove this coin','移除这个币'));
 const record={root,select,weight:input,remove:rm};
 for(const e of [select,input])e.addEventListener('input',()=>{changed();dirty();});
 rm.addEventListener('click',()=>{rows=rows.filter(x=>x!==record);root.remove();equalize();dirty();rows.at(-1).select.focus();});
 root.append(select,input,rm);rows.push(record);$('comboRows').append(root);return record;
}
function draw(series,start,end){
 const svg=$('comboChart');svg.replaceChildren();
 const values=series.flatMap(s=>s.data.points.map(p=>p[1])), low=Math.min(100,...values),high=Math.max(101,...values);
 const y=n=>192-(n-low)/(high-low)*160;
 const t=d=>Date.parse(d+'T00:00:00Z'), a=t(start), b=t(end);
 const x=d=>46+((t(d)-a)/(b-a))*530;
 for(const v of [...new Set([low,100,high])]){
   const yp=y(v);svg.append(svgTag('line',{x1:46,x2:576,y1:yp,y2:yp,stroke:'#42516a','stroke-width':1}));
   const txt=svgTag('text',{x:5,y:yp+3,fill:'#bac8da','font-size':11});txt.textContent=v.toFixed(0);svg.append(txt);
 }
 for(const s of series){
   svg.append(svgTag('polyline',{points:s.data.points.map(([d,v])=>x(d).toFixed(2)+','+y(v).toFixed(2)).join(' '),stroke:s.color,'stroke-width':2.5,fill:'none','stroke-linecap':'round','stroke-linejoin':'round'}));
 }
 for(const [d,at,anchor] of [[start,46,'start'],[end,576,'end']]){
   const txt=svgTag('text',{x:at,y:220,fill:'#bac8da','font-size':13,'text-anchor':anchor});txt.textContent=d;svg.append(txt);
 }
}
function render(r,isExample,mix){
 example=isExample;
 $('comboOutput').hidden=false;
 $('comboExample').hidden=!isExample;
 $('dualReference').hidden=!rows.every(r=>['BTC','ETH'].includes(r.select.value));
 $('dualDetails').open=false;
 const source=isExample?T('Saved spot example','现货存档示例'):T('Binance spot','币安现货');
 const begin=new Date(Date.parse(r.start+'T00:00:00Z')+86400000).toISOString().slice(0,10);
 fieldStatus(source+' · '+T(mix+' · '+begin+' to '+r.end+' · history, not live. ',mix+' · '+begin+' 至 '+r.end+' · 历史回测，非实盘。')+(r.start!==policy.anchor?T('Start adjusted to shared price coverage.','已按共同有数据的日期缩短区间。'):''));
 const series=[{name:T('Direct holding','直接持有'),data:r.hold,color:colors[0]},{name:T('With free risk rule','加免费仓位风控'),data:r.free,color:colors[1]}];
 draw(series,r.start,r.end);
 const legend=$('comboLegend'), table=$('comboMetrics');legend.replaceChildren();table.replaceChildren();
 for(const s of series){
  const key=label('span','● '+s.name);key.style.color=s.color;legend.append(key);
  const tr=label('tr',''),name=label('th',s.name);name.setAttribute('scope','row');name.style.color=s.color;
  tr.append(name,label('td',fmt(s.data.return,true)),label('td',fmt(s.data.dd)),label('td',s.data.calmar===null?'—':s.data.calmar.toFixed(2)));table.append(tr);
 }

}
function reset(){
 $('comboRows').replaceChildren();rows=[];
 row('BTC',50);row('ETH',50);changed();
 render({start:policy.anchor,end:policy.end,hold:sample.btc,free:sample.free},true,'BTC 50% / ETH 50%');
}
$('addCoin').addEventListener('click',()=>{if(rows.length>=5)return;const pick=CHOICES.find(s=>!rows.some(x=>x.select.value===s));row(pick,0).select.focus();equalize();dirty();});
$('equalCoins').addEventListener('click',()=>{equalize();dirty();});
function showResult(){
  $('comboResults').focus({preventScroll:true});
  $('comboResults').scrollIntoView({block:'start'});
}
$('resetCoins').addEventListener('click',()=>{reset();showResult();});
$('comboForm').addEventListener('submit',async e=>{
 e.preventDefault();if(busy||$('runCombo').disabled)return;
 const ticks=rows.map(r=>r.select.value), weights=rows.map(r=>Number(r.weight.value)/100);
 example=false;
 $('comboExample').hidden=true;
 busy=true;changed();$('comboOutput').hidden=true;
 fieldStatus(T('Reading historical daily closes…','正在读取历史日线…'));
 try{
  const sets=await Promise.all(ticks.map(async s=>{
    if(!cache.has(s))cache.set(s,await prices(s,policy.anchor,policy.end));
    return cache.get(s);
  }));
  const r=compare(sets,weights,policy);
  render(r,false,ticks.map((s,i)=>s+' '+(weights[i]*100).toFixed(2)+'%').join(' / '));
  showResult();
 }catch(e){
  const miss=e.message==='coverage'||e.message==='data';
  fieldStatus(miss?T('The selected assets lack enough uninterrupted daily history. Try a different mix.','这些币缺少足够的连续日线，请换一组再试。'):T('Binance spot history could not be loaded. Retry when connected, or use the BTC/ETH example.','未能读取币安现货历史。请联网重试，或先看 BTC/ETH 示例。'),true);
 }finally{busy=false;changed();}
});
// Hand off only the selected rows to the other language in this tab.
// No weights in links, requests or persistent storage. Consume once, then recompute on demand.
const handoff='qsx-combo-language-v1';
$('comboLanguage').addEventListener('click',e=>{
 if(example||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 try{
  sessionStorage.setItem(handoff,JSON.stringify({zh:!zh,at:Date.now(),
    mix:rows.map(r=>[r.select.value,r.weight.value])}));
 }catch{
  if(!confirm(T('This browser cannot carry your inputs over. Switch language and reset the form?',
    '浏览器无法临时保留配比。切换语言并重置输入吗？')))e.preventDefault();
 }
});
function restoreMix(){
 let value;
 try{
  value=JSON.parse(sessionStorage.getItem(handoff));
  sessionStorage.removeItem(handoff);
 }catch{return false;}
 if(!value||value.zh!==zh||!Number.isFinite(value.at)||Math.abs(Date.now()-value.at)>60000)return false;
 const mix=value.mix;
 if(!Array.isArray(mix)||mix.length<1||mix.length>5||
    !mix.every(r=>Array.isArray(r)&&CHOICES.includes(r[0])&&typeof r[1]==='string'&&r[1].length<=40)||
    new Set(mix.map(r=>r[0])).size!==mix.length)return false;
 for(const [symbol,weight] of mix)row(symbol,weight);
 changed();dirty();
 return true;
}
if(!restoreMix())reset();
})();

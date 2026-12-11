'use strict';
// Synthetic fixture: no exchange candles and no current signal.
function sampleCloses() {
  const names='ETH SOL BNB XRP DOGE ADA TRX AVAX LINK XLM SUI HBAR TON LTC BCH DOT UNI NEAR APT ATOM ETC FIL ALGO OP ARB INJ AAVE RENDER ZEC XMR CRV COMP MKR LDO FET WIF PEPE STX TIA SEI'.split(' ');
  const data=['date,symbol,close'], start=Date.UTC(2024,0,1), DAY=86400000;
  for(let i=0;i<410;i++){
    const date=new Date(start+i*DAY).toISOString().slice(0,10);
    const base=95 + Math.max(0,i-160)*.29 - Math.max(0,i-270)*.88 + Math.max(0,i-353)*1.1 + 3*Math.sin(i/8);
    data.push(date+',BTC,'+base.toFixed(4));
    for(let j=0;j<names.length;j++){
      const p=85+j+(j<12?.23:.04)*(i-150) - Math.max(0,i-225)*(j<12?.26:.45) + Math.max(0,i-332)*(.46+j*.009)+5*Math.sin(i/13+j/3);
      data.push(date+','+names[j]+','+p.toFixed(4));
    }
  }
  return data.join('\n');
}
if(typeof module==='object')module.exports=sampleCloses;
